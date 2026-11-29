<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$adminFile = KA_DATA_DIR . '/admin.json';
$hasAdminAccount = file_exists($adminFile);
$authError = '';
$authSuccess = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['auth_action'])) {
    $csrf = (string)($_POST['csrf'] ?? '');
    if (!ka_verify_csrf($csrf)) {
        $authError = 'Security session expired. Please refresh and try again.';
    } else {
        $act = (string)$_POST['auth_action'];
        if ($act === 'setup_admin' && !$hasAdminAccount) {
            $email = strtolower(trim((string)($_POST['email'] ?? '')));
            $password = (string)($_POST['password'] ?? '');
            $confirm = (string)($_POST['confirm_password'] ?? '');
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $authError = 'Please enter a valid admin email address.';
            } elseif (strlen($password) < 8) {
                $authError = 'Password must be at least 8 characters.';
            } elseif ($password !== $confirm) {
                $authError = 'Passwords do not match.';
            } else {
                ka_write_json('admin.json', [
                    'email' => $email,
                    'passwordHash' => password_hash($password, PASSWORD_BCRYPT),
                    'createdAt' => gmdate('Y-m-d\TH:i:s\Z'),
                ]);
                session_regenerate_id(true);
                $_SESSION['ka_admin_logged_in'] = true;
                $_SESSION['ka_admin_email'] = $email;
                header('Location: admin.php');
                exit;
            }
        } elseif ($act === 'login' && $hasAdminAccount) {
            $email = strtolower(trim((string)($_POST['email'] ?? '')));
            $password = (string)($_POST['password'] ?? '');
            $adminData = ka_read_json('admin.json', []);
            $storedEmail = strtolower((string)($adminData['email'] ?? ''));
            $storedHash = (string)($adminData['passwordHash'] ?? '');
            if ($storedEmail !== '' && hash_equals($storedEmail, $email) && password_verify($password, $storedHash)) {
                session_regenerate_id(true);
                $_SESSION['ka_admin_logged_in'] = true;
                $_SESSION['ka_admin_email'] = $storedEmail;
                header('Location: admin.php');
                exit;
            }
            $authError = 'Invalid admin email or password.';
        } elseif ($act === 'logout') {
            $_SESSION = [];
            session_destroy();
            header('Location: admin.php');
            exit;
        }
    }
}

$csrfToken = ka_csrf_token();
$loggedIn = ka_is_admin_logged_in();
$settings = ka_read_json('settings.json', []);
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin Panel · <?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?></title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --deep: #07242C;
      --teal: #0D3B49;
      --teal-hover: #155464;
      --bg: #F6F9FB;
      --border: #D2DEE6;
      --gold: #E6AA3A;
      --crimson: #A8253A;
      --text: #0F1F28;
      --muted: #3E5360;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    h1, h2, h3, .font-display { font-family: 'Cormorant Garamond', Georgia, serif; }
    .auth-wrap {
      min-height: 100vh;
      background: var(--deep);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .auth-card {
      width: 100%;
      max-width: 440px;
      background: #fff;
      border-radius: 16px;
      padding: 32px;
      border: 1px solid var(--border);
      box-shadow: 0 24px 48px rgba(0, 0, 0, 0.28);
    }
    .shell { display: flex; min-height: 100vh; }
    .sidebar {
      width: 250px;
      background: var(--deep);
      color: #F6F9FB;
      padding: 24px 16px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      shrink: 0;
    }
    .nav-btn {
      width: 100%;
      text-align: left;
      padding: 10px 14px;
      border-radius: 8px;
      border: none;
      background: transparent;
      color: rgba(246, 249, 251, 0.78);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      margin-bottom: 4px;
    }
    .nav-btn.active { background: var(--teal); color: var(--gold); }
    .main { flex: 1; padding: 28px; overflow-y: auto; }
    .card {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 14px;
      margin-bottom: 20px;
    }
    .kpi {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px;
    }
    .kpi span { font-size: 12px; color: var(--muted); font-weight: 600; }
    .kpi strong { display: block; font-size: 26px; color: var(--teal); margin-top: 4px; }
    .input, select, textarea {
      width: 100%;
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--bg);
      font-family: inherit;
      font-size: 13px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      border: 1px solid transparent;
      cursor: pointer;
      text-decoration: none;
      white-space: nowrap;
    }
    .btn-primary { background: var(--teal); color: #fff; }
    .btn-outline { background: #fff; border-color: var(--border); color: var(--teal); }
    .btn-danger { background: #fff4f5; border-color: #f0c0c8; color: var(--crimson); }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th {
      text-align: left;
      padding: 10px 12px;
      background: #EBF1F5;
      color: var(--teal);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    td { padding: 10px 12px; border-bottom: 1px solid #EBF1F5; vertical-align: middle; }
    .toast {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: var(--deep);
      color: #fff;
      border: 1px solid var(--gold);
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 13px;
      display: none;
      z-index: 90;
    }
    .toast.show { display: block; }
    @media (max-width: 860px) {
      .shell { flex-direction: column; }
      .sidebar { width: 100%; }
    }
  </style>
</head>
<body>
  <?php if (!$loggedIn): ?>
    <div class="auth-wrap">
      <div class="auth-card">
        <div style="text-align:center;margin-bottom:20px;">
          <img src="assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg" alt="Kashmir Ayurveda" style="height:48px;margin:0 auto 10px;border-radius:8px;" />
          <h1 style="font-size:30px;margin:0;color:var(--teal);">
            <?= $hasAdminAccount ? 'Store Admin Login' : 'First-Time Admin Setup' ?>
          </h1>
          <p style="font-size:12.5px;color:var(--muted);margin:6px 0 0;">
            <?= $hasAdminAccount ? 'Sign in to manage products, orders, GST invoices &amp; settings.' : 'Create your Store Owner password before launching live on Hostinger.' ?>
          </p>
        </div>

        <?php if ($authError !== ''): ?>
          <div style="background:#fff4f5;border:1px solid #f0c0c8;color:var(--crimson);padding:10px 12px;border-radius:8px;font-size:12.5px;margin-bottom:14px;">
            <?= ka_h($authError) ?>
          </div>
        <?php endif; ?>

        <form method="post" style="display:grid;gap:12px;">
          <input type="hidden" name="csrf" value="<?= ka_h($csrfToken) ?>" />
          <input type="hidden" name="auth_action" value="<?= $hasAdminAccount ? 'login' : 'setup_admin' ?>" />
          <div>
            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Admin Email</label>
            <input class="input" type="email" name="email" value="<?= $hasAdminAccount ? '' : 'kashmirveda@gmail.com' ?>" required />
          </div>
          <div>
            <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Password <?= $hasAdminAccount ? '' : '(min 8 chars)' ?></label>
            <input class="input" type="password" name="password" minlength="<?= $hasAdminAccount ? 1 : 8 ?>" required />
          </div>
          <?php if (!$hasAdminAccount): ?>
            <div>
              <label style="display:block;font-size:12px;font-weight:600;margin-bottom:4px;">Confirm Password</label>
              <input class="input" type="password" name="confirm_password" minlength="8" required />
            </div>
          <?php endif; ?>
          <button type="submit" class="btn btn-primary" style="width:100%;padding:12px;">
            <?= $hasAdminAccount ? 'Sign In to Admin Panel' : 'Save Admin Credentials &amp; Open Panel' ?>
          </button>
        </form>

        <div style="text-align:center;margin-top:16px;">
          <a href="index.php" style="font-size:12.5px;color:var(--muted);">← Back to Storefront</a>
        </div>
      </div>
    </div>
  <?php else: ?>
    <div class="shell">
      <aside class="sidebar">
        <div>
          <div style="margin-bottom:20px;padding:0 6px;">
            <strong class="font-display" style="font-size:24px;display:block;color:#fff;">Kashmir Ayurveda</strong>
            <span style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);">Hostinger PHP Admin</span>
          </div>
          <nav id="adminNav">
            <button type="button" class="nav-btn active" data-tab="overview">Dashboard Overview</button>
            <button type="button" class="nav-btn" data-tab="products">Products &amp; Images</button>
            <button type="button" class="nav-btn" data-tab="orders">Orders &amp; Invoices</button>
            <button type="button" class="nav-btn" data-tab="marketing">Coupons &amp; Enquiries</button>
            <button type="button" class="nav-btn" data-tab="settings">Store Settings &amp; Password</button>
          </nav>
        </div>
        <div style="padding-top:16px;border-top:1px solid var(--teal);display:grid;gap:8px;">
          <a href="index.php" class="btn btn-outline" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.25);">View Live Store</a>
          <form method="post" style="margin:0;">
            <input type="hidden" name="csrf" value="<?= ka_h($csrfToken) ?>" />
            <input type="hidden" name="auth_action" value="logout" />
            <button type="submit" class="btn btn-outline" style="width:100%;background:rgba(255,255,255,0.08);color:#fff;border-color:transparent;">Sign Out</button>
          </form>
        </div>
      </aside>

      <main class="main" id="adminMain">
        <div class="card">Loading store data...</div>
      </main>
    </div>

    <div id="toast" class="toast"></div>

    <script>
      (function () {
        const CSRF = <?= json_encode($csrfToken) ?>;
        const state = {
          tab: 'overview',
          data: null,
          editingProduct: null,
        };

        const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({
          '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[m]));
        const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

        function toast(msg) {
          const el = document.getElementById('toast');
          el.textContent = msg;
          el.classList.add('show');
          clearTimeout(el._t);
          el._t = setTimeout(() => el.classList.remove('show'), 3200);
        }

        async function apiPost(action, body) {
          const res = await fetch('api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': CSRF },
            body: JSON.stringify({ ...body, action, csrf: CSRF }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Action failed');
          return data;
        }

        async function loadState() {
          const res = await fetch('api.php?action=admin_state');
          state.data = await res.json();
          render();
        }

        document.getElementById('adminNav').onclick = (e) => {
          const btn = e.target.closest('[data-tab]');
          if (!btn) return;
          state.tab = btn.dataset.tab;
          state.editingProduct = null;
          document.querySelectorAll('#adminNav .nav-btn').forEach((b) => b.classList.toggle('active', b === btn));
          render();
        };

        function render() {
          if (!state.data) return;
          const main = document.getElementById('adminMain');
          const { kpis, products, categories, orders, coupons, enquiries, settings } = state.data;

          if (state.tab === 'overview') {
            main.innerHTML = `
              <h1 style="font-size:34px;margin:0 0 16px;color:var(--teal);">Store Overview</h1>
              <div class="kpi-grid">
                <div class="kpi"><span>Total Revenue</span><strong>${inr(kpis.totalSales)}</strong></div>
                <div class="kpi"><span>Total Orders</span><strong>${kpis.totalOrders}</strong></div>
                <div class="kpi"><span>Products Listed</span><strong>${kpis.totalProducts}</strong></div>
                <div class="kpi"><span>Customer Enquiries</span><strong>${kpis.totalEnquiries}</strong></div>
              </div>
              <div class="card">
                <h2 style="font-size:24px;margin:0 0 12px;color:var(--teal);">Recent Orders</h2>
                <div style="overflow-x:auto;">
                  <table>
                    <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Invoice</th></tr></thead>
                    <tbody>
                      ${orders.slice(0, 6).map((o) => `
                        <tr>
                          <td><strong>${esc(o.orderNumber)}</strong></td>
                          <td>${esc(o.customerName)}</td>
                          <td>${inr(o.totalAmount)}</td>
                          <td style="text-transform:capitalize;">${esc(o.orderStatus)}</td>
                          <td><a class="btn btn-outline" href="invoice.php?order=${encodeURIComponent(o.orderNumber)}" target="_blank">GST Invoice</a></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            `;
            return;
          }

          if (state.tab === 'products') {
            if (state.editingProduct !== null) {
              const p = state.editingProduct;
              main.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
                  <h1 style="font-size:32px;margin:0;color:var(--teal);">${p.id ? 'Edit Product' : 'Add New Product'}</h1>
                  <button type="button" id="cancelProdBtn" class="btn btn-outline">← Back to Products</button>
                </div>
                <form id="prodForm" class="card" style="display:grid;gap:14px;">
                  <input type="hidden" name="id" value="${esc(p.id || '')}" />
                  <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:12px;">
                    <div><label style="font-size:12px;font-weight:600;">Product Name *</label><input class="input" name="name" value="${esc(p.name || '')}" required /></div>
                    <div><label style="font-size:12px;font-weight:600;">Category</label>
                      <select name="categoryId">
                        ${categories.map((c) => `<option value="${esc(c.id)}" ${p.categoryId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
                      </select>
                    </div>
                    <div><label style="font-size:12px;font-weight:600;">Weight / Pack</label><input class="input" name="weight" value="${esc(p.weight || '100g Pack')}" /></div>
                  </div>
                  <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;">
                    <div><label style="font-size:12px;font-weight:600;">SKU</label><input class="input" name="sku" value="${esc(p.sku || 'KA-ITEM')}" /></div>
                    <div><label style="font-size:12px;font-weight:600;">MRP (₹)</label><input class="input" type="number" name="mrp" value="${Number(p.mrp || 999)}" required /></div>
                    <div><label style="font-size:12px;font-weight:600;">Selling Price (₹) *</label><input class="input" type="number" name="sellingPrice" value="${Number(p.sellingPrice || 799)}" required /></div>
                    <div><label style="font-size:12px;font-weight:600;">Stock Qty</label><input class="input" type="number" name="stock" value="${Number(p.stock ?? 25)}" required /></div>
                  </div>
                  <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:12px;align-items:end;">
                    <div><label style="font-size:12px;font-weight:600;">Product Image Path / URL</label><input id="prodImgInput" class="input" name="image" value="${esc(p.image || 'assets/images/cat_saffron_1795009090608.jpg')}" /></div>
                    <div>
                      <label style="font-size:12px;font-weight:600;">Or Upload Image (JPG/PNG/WebP)</label>
                      <input id="prodImgFile" class="input" type="file" accept=".jpg,.jpeg,.png,.webp" />
                    </div>
                  </div>
                  <div><label style="font-size:12px;font-weight:600;">Short Description</label><input class="input" name="shortDescription" value="${esc(p.shortDescription || '')}" /></div>
                  <div><label style="font-size:12px;font-weight:600;">Full Description</label><textarea name="description" rows="3">${esc(p.description || '')}</textarea></div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                    <div><label style="font-size:12px;font-weight:600;">Ingredients</label><input class="input" name="ingredients" value="${esc(p.ingredients || '')}" /></div>
                    <div><label style="font-size:12px;font-weight:600;">Usage Instructions</label><input class="input" name="usage" value="${esc(p.usage || '')}" /></div>
                  </div>
                  <div style="display:flex;gap:16px;">
                    <label style="font-size:13px;"><input type="checkbox" name="featured" ${p.featured ? 'checked' : ''} /> Featured</label>
                    <label style="font-size:13px;"><input type="checkbox" name="bestseller" ${p.bestseller ? 'checked' : ''} /> Bestseller</label>
                  </div>
                  <button type="submit" class="btn btn-primary" style="justify-self:start;">Save Product</button>
                </form>
              `;

              document.getElementById('cancelProdBtn').onclick = () => { state.editingProduct = null; render(); };
              document.getElementById('prodImgFile').onchange = async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const fd = new FormData();
                fd.append('action', 'upload_image');
                fd.append('csrf', CSRF);
                fd.append('image', file);
                const res = await fetch('api.php', { method: 'POST', body: fd });
                const up = await res.json();
                if (!res.ok) { toast(up.error || 'Upload failed'); return; }
                document.getElementById('prodImgInput').value = up.url;
                toast('Image uploaded to /uploads/');
              };
              document.getElementById('prodForm').onsubmit = async (e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const payload = Object.fromEntries(fd.entries());
                payload.featured = fd.get('featured') === 'on';
                payload.bestseller = fd.get('bestseller') === 'on';
                try {
                  await apiPost('save_product', payload);
                  toast('Product saved!');
                  state.editingProduct = null;
                  await loadState();
                } catch (err) { toast(err.message); }
              };
              return;
            }

            main.innerHTML = `
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px;">
                <h1 style="font-size:34px;margin:0;color:var(--teal);">Products Catalog</h1>
                <button type="button" id="addProdBtn" class="btn btn-primary">+ Add New Product</button>
              </div>
              <div class="card" style="overflow-x:auto;">
                <table>
                  <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
                  <tbody>
                    ${products.map((p) => `
                      <tr>
                        <td>
                          <div style="display:flex;align-items:center;gap:10px;">
                            <img src="${esc(p.image)}" alt="" style="width:44px;height:44px;border-radius:8px;object-fit:cover;" />
                            <div><strong>${esc(p.name)}</strong><div style="font-size:12px;color:var(--muted);">${esc(p.weight)} · ${esc(p.sku)}</div></div>
                          </div>
                        </td>
                        <td>${esc(p.categoryName)}</td>
                        <td><strong>${inr(p.sellingPrice)}</strong></td>
                        <td>${Number(p.stock)}</td>
                        <td style="white-space:nowrap;">
                          <button type="button" class="btn btn-outline" data-edit-prod="${esc(p.id)}">Edit</button>
                          <button type="button" class="btn btn-danger" data-del-prod="${esc(p.id)}">Delete</button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `;
            document.getElementById('addProdBtn').onclick = () => { state.editingProduct = {}; render(); };
            main.querySelectorAll('[data-edit-prod]').forEach((b) => {
              b.onclick = () => {
                state.editingProduct = products.find((x) => x.id === b.dataset.editProd) || {};
                render();
              };
            });
            main.querySelectorAll('[data-del-prod]').forEach((b) => {
              b.onclick = async () => {
                await apiPost('delete_product', { id: b.dataset.delProd });
                toast('Product removed');
                await loadState();
              };
            });
            return;
          }

          if (state.tab === 'orders') {
            main.innerHTML = `
              <h1 style="font-size:34px;margin:0 0 16px;color:var(--teal);">Orders &amp; GST Invoices</h1>
              <div class="card" style="overflow-x:auto;">
                <table>
                  <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Courier &amp; Tracking</th><th>Actions</th></tr></thead>
                  <tbody>
                    ${orders.map((o) => `
                      <tr>
                        <td><strong>${esc(o.orderNumber)}</strong><div style="font-size:11px;color:var(--muted);">${esc((o.createdAt || '').slice(0, 10))}</div></td>
                        <td>${esc(o.customerName)}<div style="font-size:12px;color:var(--muted);">${esc(o.customerPhone)}</div></td>
                        <td><strong>${inr(o.totalAmount)}</strong></td>
                        <td>
                          <select data-status="${esc(o.id)}" style="width:125px;">
                            ${['placed', 'packed', 'shipped', 'delivered', 'cancelled'].map((s) => `<option value="${s}" ${o.orderStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
                          </select>
                        </td>
                        <td>
                          <input class="input" data-partner="${esc(o.id)}" value="${esc(o.shippingPartner || '')}" placeholder="Courier" style="margin-bottom:4px;width:150px;" />
                          <input class="input" data-track="${esc(o.id)}" value="${esc(o.trackingNumber || '')}" placeholder="Tracking ID" style="width:150px;" />
                        </td>
                        <td style="white-space:nowrap;">
                          <button type="button" class="btn btn-primary" data-save-order="${esc(o.id)}">Update</button>
                          <a class="btn btn-outline" href="invoice.php?order=${encodeURIComponent(o.orderNumber)}" target="_blank">Invoice</a>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `;
            main.querySelectorAll('[data-save-order]').forEach((b) => {
              b.onclick = async () => {
                const id = b.dataset.saveOrder;
                await apiPost('update_order', {
                  id,
                  orderStatus: main.querySelector(`[data-status="${id}"]`).value,
                  shippingPartner: main.querySelector(`[data-partner="${id}"]`).value,
                  trackingNumber: main.querySelector(`[data-track="${id}"]`).value,
                });
                toast('Order dispatch updated!');
                await loadState();
              };
            });
            return;
          }

          if (state.tab === 'marketing') {
            main.innerHTML = `
              <h1 style="font-size:34px;margin:0 0 16px;color:var(--teal);">Coupons &amp; Customer Enquiries</h1>
              <div class="card">
                <h2 style="font-size:22px;margin:0 0 12px;color:var(--teal);">Add / Update Discount Coupon</h2>
                <form id="couponForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;align-items:end;">
                  <div><label style="font-size:12px;font-weight:600;">Code</label><input class="input" name="code" placeholder="WINTER15" required /></div>
                  <div><label style="font-size:12px;font-weight:600;">Type</label><select name="discountType"><option value="percent">Percent %</option><option value="flat">Flat ₹</option></select></div>
                  <div><label style="font-size:12px;font-weight:600;">Value</label><input class="input" type="number" name="discountValue" value="10" required /></div>
                  <div><label style="font-size:12px;font-weight:600;">Min Order ₹</label><input class="input" type="number" name="minOrderAmount" value="999" required /></div>
                  <div><label style="font-size:12px;font-weight:600;">Max Discount ₹</label><input class="input" type="number" name="maxDiscount" value="500" required /></div>
                  <button type="submit" class="btn btn-primary">Save Coupon</button>
                </form>
                <table style="margin-top:16px;">
                  <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Min Order</th><th>Action</th></tr></thead>
                  <tbody>
                    ${coupons.map((c) => `
                      <tr>
                        <td><strong>${esc(c.code)}</strong></td>
                        <td>${esc(c.discountType)}</td>
                        <td>${Number(c.discountValue)}</td>
                        <td>${inr(c.minOrderAmount)}</td>
                        <td><button type="button" class="btn btn-danger" data-del-cpn="${esc(c.id)}">Delete</button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

              <div class="card">
                <h2 style="font-size:22px;margin:0 0 12px;color:var(--teal);">Wholesale &amp; Contact Enquiries</h2>
                ${!enquiries.length ? '<p style="font-size:13px;color:var(--muted);">No enquiries received yet.</p>' : `
                  <table>
                    <thead><tr><th>Type</th><th>Sender</th><th>Message</th><th>Date</th></tr></thead>
                    <tbody>
                      ${enquiries.map((q) => `
                        <tr>
                          <td style="text-transform:uppercase;font-size:11px;font-weight:700;">${esc(q.type)}</td>
                          <td><strong>${esc(q.name)}</strong><div style="font-size:12px;color:var(--muted);">${esc(q.email)} · ${esc(q.phone)}</div></td>
                          <td>${esc(q.message)}</td>
                          <td>${esc((q.createdAt || '').slice(0, 10))}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                `}
              </div>
            `;
            document.getElementById('couponForm').onsubmit = async (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              const payload = Object.fromEntries(fd.entries());
              payload.isActive = true;
              await apiPost('save_coupon', payload);
              toast('Coupon saved!');
              await loadState();
            };
            main.querySelectorAll('[data-del-cpn]').forEach((b) => {
              b.onclick = async () => {
                await apiPost('delete_coupon', { id: b.dataset.delCpn });
                toast('Coupon deleted');
                await loadState();
              };
            });
            return;
          }

          if (state.tab === 'settings') {
            main.innerHTML = `
              <h1 style="font-size:34px;margin:0 0 16px;color:var(--teal);">Store Settings &amp; Admin Password</h1>
              <form id="settingsForm" class="card" style="display:grid;gap:12px;">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                  <div><label style="font-size:12px;font-weight:600;">Brand Name</label><input class="input" name="brandName" value="${esc(settings.brandName || '')}" /></div>
                  <div><label style="font-size:12px;font-weight:600;">Tagline</label><input class="input" name="tagline" value="${esc(settings.tagline || '')}" /></div>
                </div>
                <div><label style="font-size:12px;font-weight:600;">Announcement Banner</label><input class="input" name="announcementText" value="${esc(settings.announcementText || '')}" /></div>
                <div><label style="font-size:12px;font-weight:600;">Address</label><input class="input" name="address" value="${esc(settings.address || '')}" /></div>
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
                  <div><label style="font-size:12px;font-weight:600;">Phone</label><input class="input" name="phone" value="${esc(settings.phone || '')}" /></div>
                  <div><label style="font-size:12px;font-weight:600;">Support Email</label><input class="input" name="supportEmail" value="${esc(settings.supportEmail || '')}" /></div>
                  <div><label style="font-size:12px;font-weight:600;">GSTIN</label><input class="input" name="gstin" value="${esc(settings.gstin || '')}" /></div>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;">
                  <div><label style="font-size:12px;font-weight:600;">Shipping Charge (₹)</label><input class="input" type="number" name="shippingCharge" value="${Number(settings.shippingCharge ?? 79)}" /></div>
                  <div><label style="font-size:12px;font-weight:600;">Free Shipping Above (₹)</label><input class="input" type="number" name="freeShippingThreshold" value="${Number(settings.freeShippingThreshold ?? 1499)}" /></div>
                  <div><label style="font-size:12px;font-weight:600;">GST %</label><input class="input" type="number" name="gstRatePercent" value="${Number(settings.gstRatePercent ?? 12)}" /></div>
                  <div><label style="font-size:12px;font-weight:600;">Default Courier</label><input class="input" name="shippingPartner" value="${esc(settings.shippingPartner || 'Blue Dart Express')}" /></div>
                </div>
                <button type="submit" class="btn btn-primary" style="justify-self:start;">Save Store Settings</button>
              </form>

              <form id="passForm" class="card" style="display:grid;gap:12px;max-width:460px;">
                <h2 style="font-size:22px;margin:0;color:var(--teal);">Change Admin Password</h2>
                <div><label style="font-size:12px;font-weight:600;">Current Password</label><input class="input" type="password" name="currentPassword" required /></div>
                <div><label style="font-size:12px;font-weight:600;">New Password (min 8 chars)</label><input class="input" type="password" name="newPassword" minlength="8" required /></div>
                <button type="submit" class="btn btn-primary" style="justify-self:start;">Update Password</button>
              </form>
            `;
            document.getElementById('settingsForm').onsubmit = async (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              await apiPost('save_settings', Object.fromEntries(fd.entries()));
              toast('Store settings saved!');
              await loadState();
            };
            document.getElementById('passForm').onsubmit = async (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              try {
                await apiPost('change_password', Object.fromEntries(fd.entries()));
                e.target.reset();
                toast('Admin password updated!');
              } catch (err) { toast(err.message); }
            };
          }
        }

        loadState();
      })();
    </script>
  <?php endif; ?>
</body>
</html>
