<?php
declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
        || ((int)($_SERVER['SERVER_PORT'] ?? 80) === 443);

    session_set_cookie_params([
        'lifetime' => 86400 * 7,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

define('KA_ROOT', __DIR__);
define('KA_DATA_DIR', __DIR__ . '/data');
define('KA_UPLOAD_DIR', __DIR__ . '/uploads');

if (!is_dir(KA_DATA_DIR)) {
    mkdir(KA_DATA_DIR, 0755, true);
}
if (!is_dir(KA_UPLOAD_DIR)) {
    mkdir(KA_UPLOAD_DIR, 0755, true);
}

function ka_h(mixed $val): string
{
    return htmlspecialchars((string)$val, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function ka_safe_media_url(string $url, string $fallback = 'assets/images/cat_saffron_1795009090608.jpg'): string
{
    $trimmed = trim($url);
    if ($trimmed === '') {
        return $fallback;
    }
    if (preg_match('#^(assets/|uploads/)[a-zA-Z0-9._/\-]+$#', $trimmed)) {
        return $trimmed;
    }
    if (preg_match('#^https?://#i', $trimmed) && filter_var($trimmed, FILTER_VALIDATE_URL)) {
        return $trimmed;
    }
    return $fallback;
}

function ka_slugify(string $text): string
{
    $slug = strtolower(trim($text));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
    return trim($slug, '-') ?: ('item-' . bin2hex(random_bytes(3)));
}

function ka_csrf_token(): string
{
    if (empty($_SESSION['ka_csrf']) || !is_string($_SESSION['ka_csrf'])) {
        $_SESSION['ka_csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['ka_csrf'];
}

function ka_verify_csrf(?string $token): bool
{
    if (!is_string($token) || empty($_SESSION['ka_csrf'])) {
        return false;
    }
    return hash_equals((string)$_SESSION['ka_csrf'], $token);
}

function ka_is_admin_logged_in(): bool
{
    return !empty($_SESSION['ka_admin_logged_in']) && !empty($_SESSION['ka_admin_email']);
}

function ka_read_json(string $name, mixed $default = []): mixed
{
    $path = KA_DATA_DIR . '/' . basename($name);
    if (!file_exists($path)) {
        return $default;
    }
    $fp = fopen($path, 'rb');
    if (!$fp) {
        return $default;
    }
    flock($fp, LOCK_SH);
    $raw = stream_get_contents($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    if (!is_string($raw) || trim($raw) === '') {
        return $default;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $default;
}

function ka_write_json(string $name, mixed $data): bool
{
    $path = KA_DATA_DIR . '/' . basename($name);
    $fp = fopen($path, 'c+b');
    if (!$fp) {
        return false;
    }
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        return false;
    }
    ftruncate($fp, 0);
    rewind($fp);
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    fwrite($fp, $json !== false ? $json : '[]');
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return true;
}

function ka_seed_defaults(): void
{
    if (!file_exists(KA_DATA_DIR . '/settings.json')) {
        ka_write_json('settings.json', [
            'brandName' => 'Kashmir Ayurveda',
            'tagline' => 'Pure Himalayan Saffron, Shilajit & Wild Botanicals',
            'announcementText' => 'Complimentary Express Shipping above ₹1,499 · Use Code PAMPORE10 for 10% Off',
            'address' => 'Gundbal, Pampore, District Pulwama, Jammu & Kashmir 191103',
            'phone' => '+91 9055369177',
            'whatsapp' => '919055369177',
            'supportEmail' => 'kashmirveda@gmail.com',
            'gstin' => '01BWKPJ3264J1ZL',
            'shippingCharge' => 79,
            'freeShippingThreshold' => 1499,
            'gstRatePercent' => 12,
            'shippingPartner' => 'Blue Dart Express',
        ]);
    }

    if (!file_exists(KA_DATA_DIR . '/categories.json')) {
        ka_write_json('categories.json', [
            ['id' => 'cat_saffron', 'name' => 'Kashmiri Saffron', 'slug' => 'kashmiri-saffron', 'image' => 'assets/images/cat_saffron_1795009090608.jpg'],
            ['id' => 'cat_shilajit', 'name' => 'Himalayan Shilajit', 'slug' => 'himalayan-shilajit', 'image' => 'assets/images/cat_shilajit_1795009091144.jpg'],
            ['id' => 'cat_honey', 'name' => 'Natural Honey', 'slug' => 'natural-honey', 'image' => 'assets/images/cat_honey_1795009091555.jpg'],
            ['id' => 'cat_dryfruits', 'name' => 'Dry Fruits & Nuts', 'slug' => 'dry-fruits-nuts', 'image' => 'assets/images/cat_dryfruits_1795009092003.jpg'],
            ['id' => 'cat_seabuckthorn', 'name' => 'Sea Buckthorn', 'slug' => 'sea-buckthorn', 'image' => 'assets/images/real_ladakh_seabuckthorn_1795109970332.jpg'],
            ['id' => 'cat_kahwa', 'name' => 'Kashmiri Kahwa', 'slug' => 'kashmiri-kahwa', 'image' => 'assets/images/cat_kahwa_1795009092269.jpg'],
            ['id' => 'cat_herbs', 'name' => 'Herbs & Botanicals', 'slug' => 'herbs-botanicals', 'image' => 'assets/images/cat_herbs_1795009092952.jpg'],
            ['id' => 'cat_oils', 'name' => 'Natural Oils', 'slug' => 'natural-oils', 'image' => 'assets/images/cat_oils_1795009092912.jpg'],
        ]);
    }

    if (!file_exists(KA_DATA_DIR . '/products.json')) {
        ka_write_json('products.json', [
            [
                'id' => 'prod_mongra_saffron',
                'name' => 'Pampore Grade-A1 Mongra Saffron',
                'slug' => 'pampore-grade-a1-mongra-saffron',
                'categoryId' => 'cat_saffron',
                'categoryName' => 'Kashmiri Saffron',
                'weight' => '2g Apothecary Jar',
                'sku' => 'KA-SAF-2G',
                'mrp' => 1650,
                'sellingPrice' => 1390,
                'stock' => 64,
                'shortDescription' => 'GI-tagged pure crimson saffron stigmas harvested at dawn in Gundbal, Pampore.',
                'description' => 'Cultivated on the mineral-rich karewa alluvial terraces of Pampore, our Grade-A1 Mongra Saffron contains exclusively deep crimson stigma tips without yellow style fillers. ISO-3632 certified for exceptional crocin (>240) & aroma.',
                'ingredients' => '100% Pure Crocus sativus L. (Grade-A1 Kashmiri Mongra Stigmas)',
                'usage' => 'Steep 3–4 strands in warm milk, water, or Kahwa for 10 minutes before consuming.',
                'image' => 'assets/images/cat_saffron_1795009090608.jpg',
                'featured' => true,
                'bestseller' => true,
            ],
            [
                'id' => 'prod_himalayan_shilajit',
                'name' => 'Pure Himalayan Gold-Grade Shilajit Resin',
                'slug' => 'pure-himalayan-gold-grade-shilajit-resin',
                'categoryId' => 'cat_shilajit',
                'categoryName' => 'Himalayan Shilajit',
                'weight' => '20g Jar + Brass Spoon',
                'sku' => 'KA-SHL-20G',
                'mrp' => 1990,
                'sellingPrice' => 1490,
                'stock' => 48,
                'shortDescription' => 'Triphala-decocted high-altitude mineral resin (>72% fulvic acid) with brass spoon.',
                'description' => 'Sourced above 16,000 feet in the Greater Himalayas and purified via traditional Ayurvedic Shodhana with Triphala kwath and spring water. Lab-tested for heavy metals and >72% fulvic acid.',
                'ingredients' => '100% Purified Asphaltum punjabianum (Himalayan Shilajit Resin)',
                'usage' => 'Dissolve a pea-sized portion (250mg) in lukewarm water or milk once daily.',
                'image' => 'assets/images/cat_shilajit_1795009091144.jpg',
                'featured' => true,
                'bestseller' => true,
            ],
            [
                'id' => 'prod_white_sulai_honey',
                'name' => 'Kashmiri White Sulai Raw Forest Honey',
                'slug' => 'kashmiri-white-sulai-raw-forest-honey',
                'categoryId' => 'cat_honey',
                'categoryName' => 'Natural Honey',
                'weight' => '450g Glass Jar',
                'sku' => 'KA-HNY-450',
                'mrp' => 950,
                'sellingPrice' => 780,
                'stock' => 52,
                'shortDescription' => 'Rare single-flora raw honey harvested from wild Plectranthus blossoms in Kashmir.',
                'description' => 'Harvested once a year during late autumn when wild Sulai shrubs bloom across Himalayan foothills. Unheated, unfiltered, and rich in live pollen enzymes.',
                'ingredients' => '100% Unfiltered Raw Kashmiri White Sulai Honey',
                'usage' => 'Take 1 teaspoon every morning on an empty stomach or stir into warm Kahwa.',
                'image' => 'assets/images/cat_honey_1795009091555.jpg',
                'featured' => true,
                'bestseller' => true,
            ],
            [
                'id' => 'prod_mamra_almonds',
                'name' => 'Kashmiri Heritage Mamra Almonds',
                'slug' => 'kashmiri-heritage-mamra-almonds',
                'categoryId' => 'cat_dryfruits',
                'categoryName' => 'Dry Fruits & Nuts',
                'weight' => '500g Kraft Tin',
                'sku' => 'KA-DRY-500',
                'mrp' => 1290,
                'sellingPrice' => 1090,
                'stock' => 41,
                'shortDescription' => 'Unpolished, high-oil heirloom Mamra almonds from Pulwama orchards.',
                'description' => 'Indigenous Kashmiri Mamra almonds naturally contain ~50% almond oil, delivering rich crunch, natural sweetness, and brain-nourishing nutrients.',
                'ingredients' => '100% Heirloom Kashmiri Mamra Almond Kernels',
                'usage' => 'Soak 5–7 kernels overnight in water, peel in the morning, and enjoy.',
                'image' => 'assets/images/cat_dryfruits_1795009092003.jpg',
                'featured' => false,
                'bestseller' => true,
            ],
            [
                'id' => 'prod_royal_kahwa',
                'name' => 'Royal Pampore Saffron Kashmiri Kahwa',
                'slug' => 'royal-pampore-saffron-kashmiri-kahwa',
                'categoryId' => 'cat_kahwa',
                'categoryName' => 'Kashmiri Kahwa',
                'weight' => '100g Loose Leaf Tin',
                'sku' => 'KA-KHW-100',
                'mrp' => 680,
                'sellingPrice' => 560,
                'stock' => 85,
                'shortDescription' => 'Artisanal green tea blended with Mongra saffron, cardamom, cinnamon & rose petals.',
                'description' => 'Signature Kashmiri samovar wellness infusion crafted with hand-rolled Himalayan green tea, Pampore saffron threads, Malabar cardamom, cinnamon bark, and almonds.',
                'ingredients' => 'Himalayan Green Tea, Mongra Saffron, Green Cardamom, Cinnamon, Rose Petals, Almonds',
                'usage' => 'Simmer 1 teaspoon per cup for 3 minutes, strain, and sweeten with White Sulai Honey.',
                'benefits' => [
                    'Aids smooth digestion and relieves post-meal bloating with green cardamom and cinnamon.',
                    'Boosts seasonal immunity and metabolism with antioxidant-rich green tea & Pampore saffron.',
                    'Calms stress and refreshes mental clarity without heavy coffee jitters.',
                ],
                'image' => 'assets/images/cat_kahwa_1795009092269.jpg',
                'featured' => true,
                'bestseller' => true,
            ],
            [
                'id' => 'prod_kashmiri_kehwa_sugarfree',
                'name' => 'Kashmir Ayurveda Kashmiri Kehwa Tea — Sugar Free (100g Tin)',
                'slug' => 'kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g',
                'categoryId' => 'cat_kahwa',
                'categoryName' => 'Kashmiri Kahwa',
                'weight' => '100g Collector Tin',
                'sku' => 'KA-KHW-SF100',
                'mrp' => 750,
                'sellingPrice' => 599,
                'stock' => 75,
                'shortDescription' => 'Sugar-free authentic Kashmiri Kehwa Tea in an airtight 100g collector tin with saffron, cardamom & cinnamon.',
                'description' => 'Crafted in the samovar tradition of Srinagar and Pampore, Kashmir Ayurveda Kashmiri Kehwa Tea (Sugar Free · Net Wt. 100g) blends Himalayan green tea leaves with GI-tagged Pampore Mongra saffron, green cardamom, Ceylon cinnamon, almonds, and rose petals — with zero added sugar.',
                'ingredients' => 'Himalayan Green Tea, Pampore Mongra Saffron, Green Cardamom, Ceylon Cinnamon, Cloves, Almonds & Rose Petals (100% Sugar Free)',
                'usage' => 'Add 1 tsp (2g) into 150ml hot water (85–90°C), steep 2–3 minutes, strain, and enjoy warm.',
                'benefits' => [
                    '100% Sugar-Free & Diabetic-Friendly: Zero refined sugar or artificial sweeteners.',
                    'Boosts Metabolism & Detox: Green tea catechins, cinnamon, and saffron support fat metabolism.',
                    'Soothes Digestion & Bloating: Cardamom and cloves relieve post-meal heaviness.',
                    'Strengthens Immunity & Warmth: Warming Kashmiri spices protect against seasonal colds.',
                    'Calms Stress & Supports Skin Glow: L-theanine and saffron antioxidants promote clarity & radiance.',
                ],
                'image' => 'assets/images/kehwa_sugarfree_studio_front_1795979796809.jpg',
                'featured' => true,
                'bestseller' => true,
            ],
            [
                'id' => 'prod_kashmiri_kehwa_immunity_duo',
                'name' => 'Kashmiri Kehwa Tea (Sugar Free) & Raw Sulai Honey Combo',
                'slug' => 'kashmiri-kehwa-sugar-free-sulai-honey-combo',
                'categoryId' => 'cat_kahwa',
                'categoryName' => 'Kashmiri Kahwa',
                'weight' => '100g Tin + 250g Honey Jar',
                'sku' => 'KA-KHW-COMBO',
                'mrp' => 1330,
                'sellingPrice' => 1049,
                'stock' => 38,
                'shortDescription' => '100g Sugar-Free Kashmiri Kehwa collector tin paired with 250g raw Kashmiri White Sulai forest honey.',
                'description' => 'Pair our 100g Sugar-Free Kashmiri Kehwa Tea collector tin with raw unheated Kashmiri White Sulai Forest Honey (250g) for custom sweetness and soothing respiratory wellness.',
                'ingredients' => 'Sugar-Free Kashmiri Kehwa Tea + 100% Raw Unfiltered Kashmiri White Sulai Honey',
                'usage' => 'Brew 1 tsp Kehwa in 150ml hot water for 3 minutes, cool slightly, and add ½ tsp Sulai honey if desired.',
                'benefits' => [
                    'Natural Sweetness Control: Brew Sugar-Free or add raw unheated Sulai honey to taste.',
                    'Throat & Respiratory Comfort: Warm saffron spices + raw floral honey soothe seasonal throat irritation.',
                    'Gut & Immunity Balance: Live pollen enzymes and green tea antioxidants nourish daily wellness.',
                ],
                'image' => 'assets/images/kehwa_sugarfree_lid_lifestyle_1795979796209.jpg',
                'featured' => true,
                'bestseller' => false,
            ],
            [
                'id' => 'prod_sea_buckthorn_juice',
                'name' => 'Kashmir Ayurveda Sea Buckthorn Juice (500 ML)',
                'slug' => 'kashmir-ayurveda-sea-buckthorn-juice-500ml',
                'categoryId' => 'cat_seabuckthorn',
                'categoryName' => 'Sea Buckthorn',
                'weight' => '500ml Bottle & Canister',
                'sku' => 'KA-SBJ-500',
                'mrp' => 1190,
                'sellingPrice' => 960,
                'stock' => 48,
                'shortDescription' => '100% pure cold-extracted wild Ladakh Sea Buckthorn juice — no added sugar or color.',
                'description' => 'Cold-extracted from wild-harvested Leh-Ladakh Sea Buckthorn berries, delivering plant Omega 3, 6, 7 & 9 alongside natural Vitamin C and antioxidants.',
                'ingredients' => '100% Pure Cold-Extracted Wild Ladakh Sea Buckthorn Berries',
                'usage' => 'Mix 20–30ml with a glass of water every morning on an empty stomach.',
                'image' => 'assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.26_PM_8829d52b.jpeg',
                'featured' => true,
                'bestseller' => true,
            ],
            [
                'id' => 'prod_ladakh_dried_seabuckthorn',
                'name' => 'Ladakh Sun-Dried Wild Sea Buckthorn Berries',
                'slug' => 'ladakh-sun-dried-wild-sea-buckthorn-berries',
                'categoryId' => 'cat_seabuckthorn',
                'categoryName' => 'Sea Buckthorn',
                'weight' => '200g Amber Glass Jar',
                'sku' => 'KA-SBD-200',
                'mrp' => 790,
                'sellingPrice' => 640,
                'stock' => 44,
                'shortDescription' => 'Whole solar-dried golden Leh-Ladakh sea buckthorn berries rich in Vitamin C & Omega-7.',
                'description' => 'Wildcrafted from Nubra & Indus river valleys at 11,500+ ft and sun-dried to preserve Vitamin C and carotenoids.',
                'ingredients' => '100% Whole Sun-Dried Ladakh Sea Buckthorn Berries',
                'usage' => 'Steep 1 tablespoon in hot water for 5–7 minutes as an herbal tea.',
                'image' => 'assets/images/real_ladakh_seabuckthorn_1795109970332.jpg',
                'featured' => true,
                'bestseller' => false,
            ],
            [
                'id' => 'prod_snow_walnuts',
                'name' => 'Snow-White Kashmiri Kagzi Walnut Kernels',
                'slug' => 'snow-white-kashmiri-kagzi-walnut-kernels',
                'categoryId' => 'cat_dryfruits',
                'categoryName' => 'Dry Fruits & Nuts',
                'weight' => '500g Vacuum Pouch',
                'sku' => 'KA-WLN-500',
                'mrp' => 980,
                'sellingPrice' => 820,
                'stock' => 34,
                'shortDescription' => 'Hand-cracked extra-light butterfly walnut halves rich in plant Omega-3.',
                'description' => 'Harvested from heirloom Kagzi walnut orchards in Anantnag and Pulwama, hand-shelled to preserve snow-white halves.',
                'ingredients' => '100% Natural Kashmiri Walnut Kernels (Juglans regia)',
                'usage' => 'Enjoy 4–5 halves daily as a brain-nourishing morning snack.',
                'image' => 'assets/aistudio/IMG20260610183908_280cbbcb.jpg',
                'featured' => false,
                'bestseller' => false,
            ],
            [
                'id' => 'prod_almond_saffron_oil',
                'name' => 'Kashmiri Sweet Almond & Saffron Facial Oil',
                'slug' => 'kashmiri-sweet-almond-saffron-facial-oil',
                'categoryId' => 'cat_oils',
                'categoryName' => 'Natural Oils',
                'weight' => '50ml Forest Dropper',
                'sku' => 'KA-OIL-50',
                'mrp' => 1450,
                'sellingPrice' => 1180,
                'stock' => 29,
                'shortDescription' => 'Wood-pressed Badam Rogan infused slowly with 40 strands of Pampore Mongra saffron.',
                'description' => 'Cold wood-pressed Kashmiri sweet almond oil macerated with saffron stigmas, vetiver, and sandalwood for 21 days.',
                'ingredients' => 'Cold-Pressed Kashmiri Sweet Almond Oil, Mongra Saffron, Sandalwood, Vetiver',
                'usage' => 'Warm 3–4 drops between palms and press onto damp skin every night.',
                'image' => 'assets/images/cat_oils_1795009092912.jpg',
                'featured' => true,
                'bestseller' => false,
            ],
            [
                'id' => 'prod_ashwagandha_root',
                'name' => 'Wild Himalayan Ashwagandha & Chamomile Calm',
                'slug' => 'wild-himalayan-ashwagandha-chamomile-calm',
                'categoryId' => 'cat_herbs',
                'categoryName' => 'Herbs & Botanicals',
                'weight' => '150g Ceramic Refill',
                'sku' => 'KA-HRB-150',
                'mrp' => 720,
                'sellingPrice' => 590,
                'stock' => 26,
                'shortDescription' => 'Whole sun-dried mountain Ashwagandha roots & wild chamomile botanical blend.',
                'description' => 'Formulated for evening relaxation and restorative sleep using mountain Withania somnifera roots & alpine chamomile.',
                'ingredients' => '70% Himalayan Ashwagandha Root, 30% Whole Chamomile Blossoms',
                'usage' => 'Steep 1 teaspoon in simmering milk or water for 5 minutes before bedtime.',
                'image' => 'assets/images/cat_herbs_1795009092952.jpg',
                'featured' => false,
                'bestseller' => false,
            ],
            [
                'id' => 'prod_saffron_ritual_box',
                'name' => 'The Pampore Harvest Ritual Gift Box',
                'slug' => 'pampore-harvest-ritual-gift-box',
                'categoryId' => 'cat_saffron',
                'categoryName' => 'Kashmiri Saffron',
                'weight' => 'Curated 3-Piece Gift Set',
                'sku' => 'KA-GFT-01',
                'mrp' => 2920,
                'sellingPrice' => 2390,
                'stock' => 22,
                'shortDescription' => 'Curated set of 2g Mongra Saffron, 100g Royal Kahwa, and 250g White Sulai Honey.',
                'description' => 'An heirloom wellness gift box celebrating the autumn harvest of Pampore in rigid artisanal presentation packaging.',
                'ingredients' => 'Mongra Saffron (2g), Royal Saffron Kahwa (100g), White Sulai Honey (250g)',
                'usage' => 'Brew Royal Kahwa, steep 2 saffron strands, and finish with raw Sulai honey.',
                'image' => 'assets/images/hero_kashmir_saffron_1795009089993.jpg',
                'featured' => true,
                'bestseller' => false,
            ],
        ]);
    }

    if (!file_exists(KA_DATA_DIR . '/coupons.json')) {
        ka_write_json('coupons.json', [
            [
                'id' => 'cpn_1',
                'code' => 'PAMPORE10',
                'discountType' => 'percent',
                'discountValue' => 10,
                'minOrderAmount' => 999,
                'maxDiscount' => 500,
                'isActive' => true,
            ],
            [
                'id' => 'cpn_2',
                'code' => 'WELCOME200',
                'discountType' => 'flat',
                'discountValue' => 200,
                'minOrderAmount' => 1500,
                'maxDiscount' => 200,
                'isActive' => true,
            ],
        ]);
    }

    if (!file_exists(KA_DATA_DIR . '/orders.json')) {
        ka_write_json('orders.json', [
            [
                'id' => 'ord_1001',
                'orderNumber' => 'KA-2026-1001',
                'invoiceNumber' => 'INV-KA-2026-1001',
                'invoiceGeneratedAt' => '2026-11-15T10:15:00Z',
                'customerName' => 'Meera Kapoor',
                'customerEmail' => 'meera@example.com',
                'customerPhone' => '+91 98101 44556',
                'shippingAddress' => [
                    'line1' => '42 Golf Links Avenue',
                    'city' => 'New Delhi',
                    'state' => 'Delhi',
                    'pincode' => '110003',
                ],
                'items' => [
                    [
                        'productId' => 'prod_mongra_saffron',
                        'name' => 'Pampore Grade-A1 Mongra Saffron',
                        'sku' => 'KA-SAF-2G',
                        'variantLabel' => '2g Apothecary Jar',
                        'price' => 1390,
                        'quantity' => 1,
                    ],
                    [
                        'productId' => 'prod_royal_kahwa',
                        'name' => 'Royal Pampore Saffron Kashmiri Kahwa',
                        'sku' => 'KA-KHW-100',
                        'variantLabel' => '100g Loose Leaf Tin',
                        'price' => 560,
                        'quantity' => 1,
                    ],
                ],
                'subtotal' => 1950,
                'discountAmount' => 195,
                'couponCode' => 'PAMPORE10',
                'shippingCharge' => 0,
                'gstAmount' => 188,
                'totalAmount' => 1755,
                'paymentMethod' => 'cod',
                'orderStatus' => 'delivered',
                'shippingPartner' => 'Blue Dart Express',
                'trackingNumber' => 'BD-KASH-882410',
                'createdAt' => '2026-11-15T10:15:00Z',
            ],
            [
                'id' => 'ord_1002',
                'orderNumber' => 'KA-2026-1002',
                'invoiceNumber' => 'INV-KA-2026-1002',
                'invoiceGeneratedAt' => '2026-11-18T11:30:00Z',
                'customerName' => 'Rohan Sharma',
                'customerEmail' => 'rohan@example.com',
                'customerPhone' => '+91 98200 77889',
                'shippingAddress' => [
                    'line1' => '14 Pali Hill, Bandra West',
                    'city' => 'Mumbai',
                    'state' => 'Maharashtra',
                    'pincode' => '400050',
                ],
                'items' => [
                    [
                        'productId' => 'prod_himalayan_shilajit',
                        'name' => 'Pure Himalayan Gold-Grade Shilajit Resin',
                        'sku' => 'KA-SHL-20G',
                        'variantLabel' => '20g Jar + Brass Spoon',
                        'price' => 1490,
                        'quantity' => 1,
                    ],
                ],
                'subtotal' => 1490,
                'discountAmount' => 0,
                'couponCode' => null,
                'shippingCharge' => 0,
                'gstAmount' => 160,
                'totalAmount' => 1490,
                'paymentMethod' => 'cod',
                'orderStatus' => 'shipped',
                'shippingPartner' => 'Delhivery Surface',
                'trackingNumber' => 'DLV-9910432',
                'createdAt' => '2026-11-18T11:30:00Z',
            ],
        ]);
    }

    if (!file_exists(KA_DATA_DIR . '/enquiries.json')) {
        ka_write_json('enquiries.json', []);
    }
}

ka_seed_defaults();
