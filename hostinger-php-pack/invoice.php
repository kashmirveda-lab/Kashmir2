<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$settings = ka_read_json('settings.json', []);
$orders = ka_read_json('orders.json', []);
$queryOrder = strtoupper(trim((string)($_GET['order'] ?? '')));

$order = null;
foreach ($orders as $item) {
    if (strtoupper((string)($item['orderNumber'] ?? '')) === $queryOrder) {
        $order = $item;
        break;
    }
}

function ka_hsn_for_sku(string $sku): string
{
    $u = strtoupper($sku);
    if (str_contains($u, 'SAF')) return '09102010';
    if (str_contains($u, 'HNY')) return '04090000';
    if (str_contains($u, 'DRY') || str_contains($u, 'WLN')) return '0802';
    if (str_contains($u, 'KHW')) return '0902';
    if (str_contains($u, 'OIL')) return '33049990';
    return '21069099';
}
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tax Invoice <?= $order ? ka_h((string)$order['invoiceNumber']) : 'Not Found' ?> · <?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?></title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --teal: #0D3B49;
      --navy: #102B38;
      --bg: #F6F9FB;
      --border: #D2DEE6;
      --gold: #E6AA3A;
      --text: #0F1F28;
      --muted: #3E5360;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      background: var(--bg);
      color: var(--text);
      padding: 24px 16px;
    }
    .toolbar {
      max-width: 860px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid var(--border);
      background: #fff;
      color: var(--teal);
    }
    .btn-primary {
      background: var(--teal);
      color: #fff;
      border-color: var(--teal);
    }
    .sheet {
      max-width: 860px;
      margin: 0 auto;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 12px 32px rgba(13, 59, 73, 0.08);
    }
    .sheet-head {
      background: var(--navy);
      color: #F6F9FB;
      padding: 28px 32px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      flex-wrap: wrap;
      border-bottom: 3px solid var(--gold);
    }
    .brand-box { display: flex; align-items: center; gap: 14px; }
    .brand-box img {
      height: 50px;
      width: auto;
      background: #fff;
      padding: 4px 8px;
      border-radius: 8px;
    }
    .brand-title {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 28px;
      font-weight: 700;
      margin: 0;
    }
    .meta-right { text-align: right; font-size: 13px; }
    .meta-right h2 {
      margin: 0 0 6px;
      font-size: 12px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--gold);
    }
    .body-pad { padding: 28px 32px; }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--border);
    }
    .label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--muted);
      font-weight: 700;
      margin-bottom: 6px;
    }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
    th {
      background: #EBF1F5;
      color: var(--teal);
      text-align: left;
      padding: 11px 12px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      border-bottom: 1px solid var(--border);
    }
    td { padding: 12px; border-bottom: 1px solid #EBF1F5; vertical-align: top; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .totals {
      max-width: 340px;
      margin-left: auto;
      margin-top: 20px;
      font-size: 13px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      color: var(--muted);
    }
    .totals-grand {
      display: flex;
      justify-content: space-between;
      padding: 12px 0 4px;
      margin-top: 8px;
      border-top: 2px solid var(--teal);
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
    }
    .foot-note {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 1px dashed var(--border);
      font-size: 12px;
      color: var(--muted);
      display: flex;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none; }
      .sheet { border: none; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <a class="btn" href="index.php">← Back to Store</a>
    <?php if ($order): ?>
      <button class="btn btn-primary" type="button" onclick="window.print()">Print / Save GST Invoice (PDF)</button>
    <?php endif; ?>
  </div>

  <?php if (!$order): ?>
    <div class="sheet body-pad" style="text-align:center;padding:56px 24px;">
      <h1 style="font-family:'Cormorant Garamond',serif;color:var(--teal);margin-top:0;">Invoice Not Found</h1>
      <p style="color:var(--muted);font-size:14px;">Please verify your Order Number (example: KA-2026-1001) and try again.</p>
      <a class="btn btn-primary" href="index.php#track-order">Track an Order</a>
    </div>
  <?php else:
    $addr = $order['shippingAddress'] ?? [];
    $custState = strtolower((string)($addr['state'] ?? ''));
    $isIntraState = str_contains($custState, 'jammu') || str_contains($custState, 'kashmir');
    $gstRate = max(0, (float)($settings['gstRatePercent'] ?? 12));
    $gstAmount = (int)($order['gstAmount'] ?? 0);
    $afterDiscount = max(0, (int)$order['subtotal'] - (int)($order['discountAmount'] ?? 0));
    $taxableValue = max(0, $afterDiscount - $gstAmount);
    $halfGst = (int)round($gstAmount / 2);
  ?>
    <div class="sheet">
      <div class="sheet-head">
        <div class="brand-box">
          <img src="assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg" alt="Kashmir Ayurveda" />
          <div>
            <h1 class="brand-title"><?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?></h1>
            <div style="font-size:12px;opacity:.85;"><?= ka_h((string)($settings['address'] ?? '')) ?></div>
            <div style="font-size:12px;opacity:.85;">GSTIN: <?= ka_h((string)($settings['gstin'] ?? '01BWKPJ3264J1ZL')) ?> · <?= ka_h((string)($settings['supportEmail'] ?? '')) ?></div>
          </div>
        </div>
        <div class="meta-right">
          <h2>Tax Invoice</h2>
          <div><strong>Invoice No:</strong> <?= ka_h((string)($order['invoiceNumber'] ?? ('INV-' . $order['orderNumber']))) ?></div>
          <div><strong>Order No:</strong> <?= ka_h((string)$order['orderNumber']) ?></div>
          <div><strong>Date:</strong> <?= ka_h(substr((string)($order['createdAt'] ?? ''), 0, 10)) ?></div>
          <div><strong>Payment:</strong> <?= strtoupper(ka_h((string)($order['paymentMethod'] ?? 'COD'))) ?></div>
        </div>
      </div>

      <div class="body-pad">
        <div class="grid-2">
          <div>
            <div class="label">Billed &amp; Shipped To</div>
            <div style="font-weight:700;font-size:15px;margin-bottom:4px;"><?= ka_h((string)$order['customerName']) ?></div>
            <div style="font-size:13px;color:var(--muted);line-height:1.6;">
              <?= ka_h((string)($addr['line1'] ?? '')) ?><br />
              <?= ka_h((string)($addr['city'] ?? '')) ?>, <?= ka_h((string)($addr['state'] ?? '')) ?> — <?= ka_h((string)($addr['pincode'] ?? '')) ?><br />
              Phone: <?= ka_h((string)$order['customerPhone']) ?> · <?= ka_h((string)$order['customerEmail']) ?>
            </div>
          </div>
          <div>
            <div class="label">Dispatch &amp; Tax Jurisdiction</div>
            <div style="font-size:13px;color:var(--muted);line-height:1.6;">
              <strong>Origin:</strong> Gundbal, Pampore, Jammu &amp; Kashmir (Code: 01)<br />
              <strong>Courier:</strong> <?= ka_h((string)($order['shippingPartner'] ?? 'Blue Dart Express')) ?><br />
              <strong>Tracking ID:</strong> <?= ka_h((string)($order['trackingNumber'] ?? 'Pending')) ?><br />
              <strong>Tax Supply Type:</strong> <?= $isIntraState ? 'Intra-State (CGST + SGST)' : 'Inter-State (IGST)' ?>
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Item Description</th>
              <th>HSN</th>
              <th class="num">Qty</th>
              <th class="num">Unit Rate (₹)</th>
              <th class="num">Line Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach (($order['items'] ?? []) as $idx => $item):
              $lineTotal = (int)$item['price'] * (int)$item['quantity'];
            ?>
              <tr>
                <td><?= (int)$idx + 1 ?></td>
                <td>
                  <strong><?= ka_h((string)$item['name']) ?></strong><br />
                  <span style="font-size:12px;color:var(--muted);"><?= ka_h((string)($item['variantLabel'] ?? '')) ?> · SKU: <?= ka_h((string)($item['sku'] ?? '')) ?></span>
                </td>
                <td><?= ka_h(ka_hsn_for_sku((string)($item['sku'] ?? ''))) ?></td>
                <td class="num"><?= (int)$item['quantity'] ?></td>
                <td class="num">₹<?= number_format((int)$item['price']) ?></td>
                <td class="num">₹<?= number_format($lineTotal) ?></td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>

        <div class="totals">
          <div class="totals-row"><span>Items Subtotal (Incl. Tax)</span><span>₹<?= number_format((int)$order['subtotal']) ?></span></div>
          <?php if ((int)($order['discountAmount'] ?? 0) > 0): ?>
            <div class="totals-row" style="color:#A8253A;"><span>Discount <?= !empty($order['couponCode']) ? '(' . ka_h((string)$order['couponCode']) . ')' : '' ?></span><span>-₹<?= number_format((int)$order['discountAmount']) ?></span></div>
          <?php endif; ?>
          <div class="totals-row"><span>Taxable Value</span><span>₹<?= number_format($taxableValue) ?></span></div>
          <?php if ($isIntraState): ?>
            <div class="totals-row"><span>CGST (<?= ka_h((string)($gstRate / 2)) ?>%)</span><span>₹<?= number_format($halfGst) ?></span></div>
            <div class="totals-row"><span>SGST (<?= ka_h((string)($gstRate / 2)) ?>%)</span><span>₹<?= number_format($gstAmount - $halfGst) ?></span></div>
          <?php else: ?>
            <div class="totals-row"><span>IGST (<?= ka_h((string)$gstRate) ?>%)</span><span>₹<?= number_format($gstAmount) ?></span></div>
          <?php endif; ?>
          <div class="totals-row"><span>Shipping Charge</span><span><?= (int)($order['shippingCharge'] ?? 0) === 0 ? 'FREE' : ('₹' . number_format((int)$order['shippingCharge'])) ?></span></div>
          <div class="totals-grand"><span>Grand Total</span><span>₹<?= number_format((int)$order['totalAmount']) ?></span></div>
        </div>

        <div class="foot-note">
          <div>
            <strong>Declaration:</strong> Authentic Himalayan Botanicals harvested &amp; packed by <?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?>. Prices are inclusive of applicable GST.
          </div>
          <div style="text-align:right;">
            <strong>Authorized Signatory</strong><br />
            <span>For <?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?> (Computer Generated)</span>
          </div>
        </div>
      </div>
    </div>
  <?php endif; ?>
</body>
</html>
