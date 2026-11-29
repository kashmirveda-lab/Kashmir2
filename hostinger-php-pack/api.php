<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function ka_json_out(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function ka_read_body(): array
{
    $contentType = (string)($_SERVER['CONTENT_TYPE'] ?? '');
    if (stripos($contentType, 'application/json') !== false) {
        $raw = file_get_contents('php://input');
        if (is_string($raw) && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }
    }
    return $_POST;
}

function ka_require_admin_and_csrf(?string $csrfToken): void
{
    if (!ka_is_admin_logged_in()) {
        ka_json_out(['error' => 'Admin authentication required.'], 401);
    }
    $headerToken = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    $candidate = ($csrfToken !== null && $csrfToken !== '') ? $csrfToken : $headerToken;
    if (!ka_verify_csrf($candidate)) {
        ka_json_out(['error' => 'Invalid security token. Please refresh the page.'], 403);
    }
}

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$body = $method === 'POST' ? ka_read_body() : [];
$action = (string)($_GET['action'] ?? $body['action'] ?? '');

if ($action === 'storefront' && $method === 'GET') {
    $settings = ka_read_json('settings.json', []);
    $categories = ka_read_json('categories.json', []);
    $products = ka_read_json('products.json', []);
    $coupons = array_values(array_filter(
        ka_read_json('coupons.json', []),
        static fn(array $c): bool => !empty($c['isActive'])
    ));
    ka_json_out([
        'settings' => $settings,
        'categories' => $categories,
        'products' => $products,
        'coupons' => $coupons,
    ]);
}

if ($action === 'track_order' && $method === 'GET') {
    $query = strtoupper(trim((string)($_GET['orderNumber'] ?? '')));
    if ($query === '') {
        ka_json_out(['error' => 'Please enter an Order Number (e.g., KA-2026-1001).'], 400);
    }
    $orders = ka_read_json('orders.json', []);
    $found = null;
    foreach ($orders as $ord) {
        if (strtoupper((string)($ord['orderNumber'] ?? '')) === $query) {
            $found = $ord;
            break;
        }
    }
    if (!$found) {
        ka_json_out(['error' => 'No order found matching "' . $query . '".'], 404);
    }

    $status = strtolower((string)($found['orderStatus'] ?? 'placed'));
    $stages = ['placed', 'packed', 'shipped', 'delivered'];
    $idx = array_search($status, $stages, true);
    if ($idx === false) {
        $idx = 0;
    }

    $checkpoints = [
        [
            'label' => 'Order Confirmed & Batch Verified',
            'location' => 'Gundbal, Pampore',
            'completed' => true,
        ],
        [
            'label' => 'Dispatched from Pampore Apothecary',
            'location' => 'Pulwama Hub, J&K',
            'completed' => $idx >= 1,
        ],
        [
            'label' => 'In Transit via ' . ((string)($found['shippingPartner'] ?? 'Express Courier')),
            'location' => 'Destination Transit Hub',
            'completed' => $idx >= 2,
        ],
        [
            'label' => 'Delivered to Customer',
            'location' => (string)($found['shippingAddress']['city'] ?? 'Customer Address'),
            'completed' => $idx >= 3,
        ],
    ];

    ka_json_out([
        'order' => [
            'orderNumber' => $found['orderNumber'],
            'invoiceNumber' => $found['invoiceNumber'] ?? ('INV-' . $found['orderNumber']),
            'customerName' => $found['customerName'],
            'city' => $found['shippingAddress']['city'] ?? '',
            'state' => $found['shippingAddress']['state'] ?? '',
            'orderStatus' => $found['orderStatus'],
            'shippingPartner' => $found['shippingPartner'] ?? 'Blue Dart Express',
            'trackingNumber' => $found['trackingNumber'] ?? '',
            'totalAmount' => $found['totalAmount'],
            'createdAt' => $found['createdAt'],
            'items' => $found['items'] ?? [],
        ],
        'checkpoints' => $checkpoints,
    ]);
}

if ($action === 'validate_coupon' && $method === 'POST') {
    $code = strtoupper(trim((string)($body['code'] ?? '')));
    $subtotal = (float)($body['subtotal'] ?? 0);
    if ($code === '') {
        ka_json_out(['error' => 'Enter a coupon code.'], 400);
    }
    $coupons = ka_read_json('coupons.json', []);
    foreach ($coupons as $c) {
        if (!empty($c['isActive']) && strtoupper((string)($c['code'] ?? '')) === $code) {
            $minOrder = (float)($c['minOrderAmount'] ?? 0);
            if ($subtotal < $minOrder) {
                ka_json_out(['error' => 'Minimum order of ₹' . (int)$minOrder . ' required for ' . $code], 400);
            }
            $type = (string)($c['discountType'] ?? 'flat');
            $val = (float)($c['discountValue'] ?? 0);
            $maxDisc = (float)($c['maxDiscount'] ?? $val);
            $discount = $type === 'percent'
                ? min(round($subtotal * ($val / 100)), $maxDisc > 0 ? $maxDisc : $subtotal)
                : min($val, $subtotal);
            ka_json_out([
                'valid' => true,
                'code' => $c['code'],
                'discountAmount' => (int)$discount,
            ]);
        }
    }
    ka_json_out(['error' => 'Invalid or expired coupon code.'], 404);
}

if ($action === 'create_order' && $method === 'POST') {
    $customerName = trim((string)($body['customerName'] ?? ''));
    $customerEmail = trim((string)($body['customerEmail'] ?? ''));
    $customerPhone = trim((string)($body['customerPhone'] ?? ''));
    $line1 = trim((string)($body['line1'] ?? ''));
    $city = trim((string)($body['city'] ?? ''));
    $state = trim((string)($body['state'] ?? ''));
    $pincode = trim((string)($body['pincode'] ?? ''));
    $couponCode = strtoupper(trim((string)($body['couponCode'] ?? '')));
    $rawItems = is_array($body['items'] ?? null) ? $body['items'] : [];

    if ($customerName === '' || $customerPhone === '' || $line1 === '' || $city === '' || $state === '' || $pincode === '') {
        ka_json_out(['error' => 'Please complete all required delivery details.'], 400);
    }
    if (empty($rawItems)) {
        ka_json_out(['error' => 'Your cart is empty.'], 400);
    }

    $products = ka_read_json('products.json', []);
    $settings = ka_read_json('settings.json', []);
    $coupons = ka_read_json('coupons.json', []);

    $productIndex = [];
    foreach ($products as $idx => $p) {
        $productIndex[(string)$p['id']] = $idx;
    }

    $orderItems = [];
    $subtotal = 0;
    foreach ($rawItems as $item) {
        $pid = (string)($item['productId'] ?? '');
        $qty = max(1, min(50, (int)($item['quantity'] ?? 1)));
        if (!isset($productIndex[$pid])) {
            ka_json_out(['error' => 'One of the cart items is no longer available.'], 400);
        }
        $pIdx = $productIndex[$pid];
        $prod = $products[$pIdx];
        $price = (int)round((float)($prod['sellingPrice'] ?? 0));
        $available = (int)($prod['stock'] ?? 0);
        if ($available < $qty) {
            ka_json_out(['error' => 'Insufficient stock for ' . (string)$prod['name']], 400);
        }
        $products[$pIdx]['stock'] = $available - $qty;
        $subtotal += $price * $qty;
        $orderItems[] = [
            'productId' => $prod['id'],
            'name' => $prod['name'],
            'sku' => $prod['sku'] ?? 'KA-ITEM',
            'variantLabel' => $prod['weight'] ?? 'Standard Pack',
            'price' => $price,
            'quantity' => $qty,
        ];
    }

    $discountAmount = 0;
    $appliedCoupon = null;
    if ($couponCode !== '') {
        foreach ($coupons as $c) {
            if (!empty($c['isActive']) && strtoupper((string)($c['code'] ?? '')) === $couponCode) {
                if ($subtotal >= (float)($c['minOrderAmount'] ?? 0)) {
                    $type = (string)($c['discountType'] ?? 'flat');
                    $val = (float)($c['discountValue'] ?? 0);
                    $maxDisc = (float)($c['maxDiscount'] ?? $val);
                    $discountAmount = (int)($type === 'percent'
                        ? min(round($subtotal * ($val / 100)), $maxDisc > 0 ? $maxDisc : $subtotal)
                        : min($val, $subtotal));
                    $appliedCoupon = (string)$c['code'];
                }
                break;
            }
        }
    }

    $freeThreshold = (int)($settings['freeShippingThreshold'] ?? 1499);
    $baseShipping = (int)($settings['shippingCharge'] ?? 79);
    $afterDiscount = max(0, $subtotal - $discountAmount);
    $shippingCharge = $afterDiscount >= $freeThreshold ? 0 : $baseShipping;
    $gstRate = max(0, (float)($settings['gstRatePercent'] ?? 12));
    $gstAmount = (int)round(($afterDiscount * $gstRate) / (100 + $gstRate));
    $totalAmount = $afterDiscount + $shippingCharge;

    $orders = ka_read_json('orders.json', []);
    $nextSeq = 1001 + count($orders);
    $orderNumber = 'KA-' . date('Y') . '-' . $nextSeq;
    $invoiceNumber = 'INV-' . $orderNumber;
    $nowIso = gmdate('Y-m-d\TH:i:s\Z');

    $newOrder = [
        'id' => 'ord_' . bin2hex(random_bytes(5)),
        'orderNumber' => $orderNumber,
        'invoiceNumber' => $invoiceNumber,
        'invoiceGeneratedAt' => $nowIso,
        'customerName' => $customerName,
        'customerEmail' => $customerEmail !== '' ? $customerEmail : 'guest@kashmirayurveda.in',
        'customerPhone' => $customerPhone,
        'shippingAddress' => [
            'line1' => $line1,
            'city' => $city,
            'state' => $state,
            'pincode' => $pincode,
        ],
        'items' => $orderItems,
        'subtotal' => $subtotal,
        'discountAmount' => $discountAmount,
        'couponCode' => $appliedCoupon,
        'shippingCharge' => $shippingCharge,
        'gstAmount' => $gstAmount,
        'totalAmount' => $totalAmount,
        'paymentMethod' => 'cod',
        'orderStatus' => 'placed',
        'shippingPartner' => (string)($settings['shippingPartner'] ?? 'Blue Dart Express'),
        'trackingNumber' => 'KA-TRK-' . random_int(100000, 999999),
        'createdAt' => $nowIso,
    ];

    array_unshift($orders, $newOrder);
    ka_write_json('products.json', $products);
    ka_write_json('orders.json', $orders);

    ka_json_out(['order' => $newOrder], 201);
}

if ($action === 'submit_enquiry' && $method === 'POST') {
    $name = trim((string)($body['name'] ?? ''));
    $email = trim((string)($body['email'] ?? ''));
    $phone = trim((string)($body['phone'] ?? ''));
    $type = trim((string)($body['type'] ?? 'contact'));
    $message = trim((string)($body['message'] ?? ''));

    if ($name === '' || $email === '' || $message === '') {
        ka_json_out(['error' => 'Please enter your name, email, and message.'], 400);
    }

    $enquiries = ka_read_json('enquiries.json', []);
    $entry = [
        'id' => 'enq_' . bin2hex(random_bytes(4)),
        'type' => in_array($type, ['contact', 'wholesale'], true) ? $type : 'contact',
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'message' => $message,
        'createdAt' => gmdate('Y-m-d\TH:i:s\Z'),
    ];
    array_unshift($enquiries, $entry);
    ka_write_json('enquiries.json', $enquiries);
    ka_json_out(['ok' => true, 'enquiry' => $entry], 201);
}

// ==================== ADMIN ENDPOINTS ====================

if ($action === 'admin_state' && $method === 'GET') {
    if (!ka_is_admin_logged_in()) {
        ka_json_out(['error' => 'Admin authentication required.'], 401);
    }
    $products = ka_read_json('products.json', []);
    $categories = ka_read_json('categories.json', []);
    $orders = ka_read_json('orders.json', []);
    $coupons = ka_read_json('coupons.json', []);
    $enquiries = ka_read_json('enquiries.json', []);
    $settings = ka_read_json('settings.json', []);

    $totalSales = 0;
    foreach ($orders as $o) {
        if (($o['orderStatus'] ?? '') !== 'cancelled') {
            $totalSales += (int)($o['totalAmount'] ?? 0);
        }
    }

    ka_json_out([
        'kpis' => [
            'totalSales' => $totalSales,
            'totalOrders' => count($orders),
            'totalProducts' => count($products),
            'totalEnquiries' => count($enquiries),
        ],
        'products' => $products,
        'categories' => $categories,
        'orders' => $orders,
        'coupons' => $coupons,
        'enquiries' => $enquiries,
        'settings' => $settings,
        'adminEmail' => $_SESSION['ka_admin_email'] ?? '',
    ]);
}

if ($action === 'upload_image' && $method === 'POST') {
    ka_require_admin_and_csrf((string)($body['csrf'] ?? $_POST['csrf'] ?? ''));

    if (empty($_FILES['image']) || !is_array($_FILES['image'])) {
        ka_json_out(['error' => 'No image file provided.'], 400);
    }
    $file = $_FILES['image'];
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        ka_json_out(['error' => 'Upload failed with error code ' . (int)($file['error'] ?? 0)], 400);
    }
    if ((int)($file['size'] ?? 0) > 5 * 1024 * 1024) {
        ka_json_out(['error' => 'Image file size must be under 5 MB.'], 400);
    }

    $ext = strtolower(pathinfo((string)($file['name'] ?? ''), PATHINFO_EXTENSION));
    $allowedExt = ['jpg', 'jpeg', 'png', 'webp'];
    if (!in_array($ext, $allowedExt, true)) {
        ka_json_out(['error' => 'Only JPG, PNG, and WebP images are allowed.'], 400);
    }

    $tmpPath = (string)($file['tmp_name'] ?? '');
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = $finfo ? finfo_file($finfo, $tmpPath) : '';
    if ($finfo) {
        finfo_close($finfo);
    }
    $allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!in_array((string)$mime, $allowedMimes, true)) {
        ka_json_out(['error' => 'Invalid image content detected.'], 400);
    }

    $filename = 'prod_' . bin2hex(random_bytes(8)) . '.' . $ext;
    $dest = KA_UPLOAD_DIR . '/' . $filename;
    if (!move_uploaded_file($tmpPath, $dest)) {
        ka_json_out(['error' => 'Failed to save uploaded image on server.'], 500);
    }

    ka_json_out(['url' => 'uploads/' . $filename]);
}

if ($action === 'save_product' && $method === 'POST') {
    ka_require_admin_and_csrf((string)($body['csrf'] ?? ''));

    $id = trim((string)($body['id'] ?? ''));
    $name = trim((string)($body['name'] ?? ''));
    $categoryId = trim((string)($body['categoryId'] ?? 'cat_saffron'));
    $weight = trim((string)($body['weight'] ?? '100g Pack'));
    $sku = trim((string)($body['sku'] ?? 'KA-NEW'));
    $mrp = max(1, (int)($body['mrp'] ?? 0));
    $sellingPrice = max(1, (int)($body['sellingPrice'] ?? 0));
    $stock = max(0, (int)($body['stock'] ?? 0));
    $shortDescription = trim((string)($body['shortDescription'] ?? ''));
    $description = trim((string)($body['description'] ?? ''));
    $ingredients = trim((string)($body['ingredients'] ?? ''));
    $usage = trim((string)($body['usage'] ?? ''));
    $image = ka_safe_media_url((string)($body['image'] ?? ''));
    $featured = !empty($body['featured']);
    $bestseller = !empty($body['bestseller']);

    if ($name === '' || $sellingPrice <= 0) {
        ka_json_out(['error' => 'Product name and valid selling price are required.'], 400);
    }

    $categories = ka_read_json('categories.json', []);
    $categoryName = 'Kashmiri Wellness';
    foreach ($categories as $c) {
        if ((string)($c['id'] ?? '') === $categoryId) {
            $categoryName = (string)$c['name'];
            break;
        }
    }

    $products = ka_read_json('products.json', []);
    $record = [
        'id' => $id !== '' ? $id : ('prod_' . bin2hex(random_bytes(5))),
        'name' => $name,
        'slug' => ka_slugify($name),
        'categoryId' => $categoryId,
        'categoryName' => $categoryName,
        'weight' => $weight,
        'sku' => $sku,
        'mrp' => max($mrp, $sellingPrice),
        'sellingPrice' => $sellingPrice,
        'stock' => $stock,
        'shortDescription' => $shortDescription !== '' ? $shortDescription : $name,
        'description' => $description !== '' ? $description : $shortDescription,
        'ingredients' => $ingredients !== '' ? $ingredients : '100% Pure Himalayan Botanicals',
        'usage' => $usage !== '' ? $usage : 'Follow label instructions for daily wellness.',
        'image' => $image,
        'featured' => $featured,
        'bestseller' => $bestseller,
    ];

    $updated = false;
    foreach ($products as $idx => $p) {
        if ((string)$p['id'] === $record['id']) {
            $products[$idx] = $record;
            $updated = true;
            break;
        }
    }
    if (!$updated) {
        array_unshift($products, $record);
    }

    ka_write_json('products.json', $products);
    ka_json_out(['product' => $record, 'products' => $products]);
}

if ($action === 'delete_product' && $method === 'POST') {
    ka_require_admin_and_csrf((string)($body['csrf'] ?? ''));
    $id = trim((string)($body['id'] ?? ''));
    $products = array_values(array_filter(
        ka_read_json('products.json', []),
        static fn(array $p): bool => (string)($p['id'] ?? '') !== $id
    ));
    ka_write_json('products.json', $products);
    ka_json_out(['ok' => true, 'products' => $products]);
}

if ($action === 'update_order' && $method === 'POST') {
    ka_require_admin_and_csrf((string)($body['csrf'] ?? ''));
    $id = trim((string)($body['id'] ?? ''));
    $orderStatus = trim((string)($body['orderStatus'] ?? 'placed'));
    $trackingNumber = trim((string)($body['trackingNumber'] ?? ''));
    $shippingPartner = trim((string)($body['shippingPartner'] ?? ''));

    $allowedStatuses = ['placed', 'packed', 'shipped', 'delivered', 'cancelled'];
    if (!in_array($orderStatus, $allowedStatuses, true)) {
        ka_json_out(['error' => 'Invalid order status.'], 400);
    }

    $orders = ka_read_json('orders.json', []);
    $found = false;
    foreach ($orders as $idx => $o) {
        if ((string)($o['id'] ?? '') === $id || (string)($o['orderNumber'] ?? '') === $id) {
            $orders[$idx]['orderStatus'] = $orderStatus;
            if ($trackingNumber !== '') {
                $orders[$idx]['trackingNumber'] = $trackingNumber;
            }
            if ($shippingPartner !== '') {
                $orders[$idx]['shippingPartner'] = $shippingPartner;
            }
            $found = true;
            break;
        }
    }
    if (!$found) {
        ka_json_out(['error' => 'Order not found.'], 404);
    }
    ka_write_json('orders.json', $orders);
    ka_json_out(['ok' => true, 'orders' => $orders]);
}

if ($action === 'save_coupon' && $method === 'POST') {
    ka_require_admin_and_csrf((string)($body['csrf'] ?? ''));
    $code = strtoupper(trim((string)($body['code'] ?? '')));
    $discountType = ($body['discountType'] ?? 'percent') === 'flat' ? 'flat' : 'percent';
    $discountValue = max(1, (int)($body['discountValue'] ?? 10));
    $minOrderAmount = max(0, (int)($body['minOrderAmount'] ?? 0));
    $maxDiscount = max(1, (int)($body['maxDiscount'] ?? 500));
    $isActive = !empty($body['isActive']);

    if ($code === '') {
        ka_json_out(['error' => 'Coupon code is required.'], 400);
    }

    $coupons = ka_read_json('coupons.json', []);
    $newCoupon = [
        'id' => 'cpn_' . bin2hex(random_bytes(4)),
        'code' => $code,
        'discountType' => $discountType,
        'discountValue' => $discountValue,
        'minOrderAmount' => $minOrderAmount,
        'maxDiscount' => $maxDiscount,
        'isActive' => $isActive,
    ];

    $replaced = false;
    foreach ($coupons as $idx => $c) {
        if (strtoupper((string)($c['code'] ?? '')) === $code) {
            $newCoupon['id'] = $c['id'];
            $coupons[$idx] = $newCoupon;
            $replaced = true;
            break;
        }
    }
    if (!$replaced) {
        array_unshift($coupons, $newCoupon);
    }
    ka_write_json('coupons.json', $coupons);
    ka_json_out(['ok' => true, 'coupons' => $coupons]);
}

if ($action === 'delete_coupon' && $method === 'POST') {
    ka_require_admin_and_csrf((string)($body['csrf'] ?? ''));
    $id = trim((string)($body['id'] ?? ''));
    $coupons = array_values(array_filter(
        ka_read_json('coupons.json', []),
        static fn(array $c): bool => (string)($c['id'] ?? '') !== $id
    ));
    ka_write_json('coupons.json', $coupons);
    ka_json_out(['ok' => true, 'coupons' => $coupons]);
}

if ($action === 'save_settings' && $method === 'POST') {
    ka_require_admin_and_csrf((string)($body['csrf'] ?? ''));
    $existing = ka_read_json('settings.json', []);
    $updated = [
        'brandName' => trim((string)($body['brandName'] ?? ($existing['brandName'] ?? 'Kashmir Ayurveda'))),
        'tagline' => trim((string)($body['tagline'] ?? ($existing['tagline'] ?? ''))),
        'announcementText' => trim((string)($body['announcementText'] ?? ($existing['announcementText'] ?? ''))),
        'address' => trim((string)($body['address'] ?? ($existing['address'] ?? ''))),
        'phone' => trim((string)($body['phone'] ?? ($existing['phone'] ?? ''))),
        'whatsapp' => preg_replace('/[^0-9]/', '', (string)($body['whatsapp'] ?? ($existing['whatsapp'] ?? '919055369177'))) ?: '919055369177',
        'supportEmail' => trim((string)($body['supportEmail'] ?? ($existing['supportEmail'] ?? 'kashmirveda@gmail.com'))),
        'gstin' => strtoupper(trim((string)($body['gstin'] ?? ($existing['gstin'] ?? '01BWKPJ3264J1ZL')))),
        'shippingCharge' => max(0, (int)($body['shippingCharge'] ?? ($existing['shippingCharge'] ?? 79))),
        'freeShippingThreshold' => max(0, (int)($body['freeShippingThreshold'] ?? ($existing['freeShippingThreshold'] ?? 1499))),
        'gstRatePercent' => max(0, min(28, (int)($body['gstRatePercent'] ?? ($existing['gstRatePercent'] ?? 12)))),
        'shippingPartner' => trim((string)($body['shippingPartner'] ?? ($existing['shippingPartner'] ?? 'Blue Dart Express'))),
    ];
    ka_write_json('settings.json', $updated);
    ka_json_out(['ok' => true, 'settings' => $updated]);
}

if ($action === 'change_password' && $method === 'POST') {
    ka_require_admin_and_csrf((string)($body['csrf'] ?? ''));
    $current = (string)($body['currentPassword'] ?? '');
    $next = (string)($body['newPassword'] ?? '');
    if (strlen($next) < 8) {
        ka_json_out(['error' => 'New password must be at least 8 characters long.'], 400);
    }
    $admin = ka_read_json('admin.json', []);
    if (empty($admin['passwordHash']) || !password_verify($current, (string)$admin['passwordHash'])) {
        ka_json_out(['error' => 'Current password is incorrect.'], 403);
    }
    $admin['passwordHash'] = password_hash($next, PASSWORD_BCRYPT);
    $admin['updatedAt'] = gmdate('Y-m-d\TH:i:s\Z');
    ka_write_json('admin.json', $admin);
    ka_json_out(['ok' => true]);
}

ka_json_out(['error' => 'Unknown API action.'], 404);
