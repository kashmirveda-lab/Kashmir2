<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$settings = ka_read_json('settings.json', []);
$categories = ka_read_json('categories.json', []);
$products = ka_read_json('products.json', []);

$slides = [
    [
        'badge' => 'Pampore Harvest · GI Tagged',
        'title' => 'Grade-A1 Kashmiri Mongra Saffron',
        'subtitle' => 'Hand-picked crimson stigmas from Gundbal karewa terraces — rich in natural crocin and golden aroma.',
        'image' => 'assets/images/cat_saffron_1795009090608.jpg',
        'cat' => 'cat_saffron',
        'cta' => 'Explore Saffron',
    ],
    [
        'badge' => 'Pulwama Heirloom Orchards',
        'title' => 'Snow-White Kagzi Walnuts & Mamra Almonds',
        'subtitle' => 'Unpolished, cold-harvested kernels packed with plant Omega-3 and natural orchard sweetness.',
        'image' => 'assets/aistudio/IMG20260610183908_280cbbcb.jpg',
        'cat' => 'cat_dryfruits',
        'cta' => 'Shop Dry Fruits',
    ],
    [
        'badge' => 'Leh-Ladakh High Altitude',
        'title' => 'Wild Ladakh Sea Buckthorn Juice & Berries',
        'subtitle' => 'Rare plant Omega-7 & Vitamin C superfruit wildcrafted across Nubra & Indus valleys.',
        'image' => 'assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.26_PM_8829d52b.jpeg',
        'cat' => 'cat_seabuckthorn',
        'cta' => 'Explore Sea Buckthorn',
    ],
    [
        'badge' => 'Sugar Free · 100g Collector Tin',
        'title' => 'Kashmir Ayurveda Kashmiri Kehwa Tea',
        'subtitle' => 'Whole-leaf Himalayan green tea blended with Mongra saffron, cardamom, cinnamon & almonds — zero added sugar.',
        'image' => 'assets/images/kehwa_sugarfree_studio_front_1795979796809.jpg',
        'cat' => 'cat_kahwa',
        'cta' => 'Shop Kehwa Tea',
    ],
    [
        'badge' => 'Wood-Pressed Apothecary',
        'title' => 'Sweet Almond & Saffron Facial Oils',
        'subtitle' => 'Slow-macerated Kashmiri Badam Rogan and mountain Shilajit resin for daily vitality.',
        'image' => 'assets/images/cat_oils_1795009092912.jpg',
        'cat' => 'cat_oils',
        'cta' => 'Explore Oils',
    ],
    [
        'badge' => '16,000+ Ft Alpine Mineral Resin',
        'title' => 'Gold-Grade Himalayan Shilajit & Forest Honey',
        'subtitle' => 'Triphala-purified Shilajit (>72% fulvic acid) and raw Kashmiri White Sulai forest honey.',
        'image' => 'assets/images/cat_shilajit_1795009091144.jpg',
        'cat' => 'cat_shilajit',
        'cta' => 'Shop Shilajit',
    ],
];

$initialPayload = json_encode([
    'settings' => $settings,
    'categories' => $categories,
    'products' => $products,
    'slides' => $slides,
], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?> — Pure Himalayan Saffron, Shilajit &amp; Wild Botanicals</title>
  <meta name="description" content="Direct from Gundbal, Pampore (Kashmir). Shop GI-tagged Mongra Saffron, Gold-Grade Himalayan Shilajit, Kashmiri Kahwa, Sea Buckthorn, Kagzi Walnuts &amp; Raw Sulai Honey." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --teal: #0D3B49;
      --teal-hover: #155464;
      --navy: #102B38;
      --deep: #07242C;
      --bg: #F6F9FB;
      --surface: #FFFFFF;
      --surface-alt: #EBF1F5;
      --border: #D2DEE6;
      --gold: #E6AA3A;
      --amber: #C97A16;
      --crimson: #A8253A;
      --text: #0F1F28;
      --muted: #3E5360;
      --subtle: #647987;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    h1, h2, h3, .font-display {
      font-family: 'Cormorant Garamond', Georgia, serif;
      letter-spacing: -0.01em;
    }
    a { color: inherit; text-decoration: none; }
    button { font-family: inherit; }
    img { display: block; max-width: 100%; }

    .container { max-width: 1240px; margin: 0 auto; padding: 0 20px; }

    /* Announcement */
    .announce {
      background: var(--deep);
      color: #F6F9FB;
      font-size: 12px;
      padding: 8px 16px;
      text-align: center;
      border-bottom: 1px solid rgba(230, 170, 58, 0.35);
    }
    .announce strong { color: var(--gold); }

    /* Sticky Header */
    .site-header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
    }
    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 84px;
      padding: 8px 0;
    }
    .brand-link { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
    .brand-logo {
      height: 62px;
      max-width: 210px;
      width: auto;
      border-radius: 10px;
      background: #fff;
      padding: 4px 6px;
      border: 1px solid var(--border);
      object-fit: contain;
    }
    .brand-text strong {
      display: block;
      font-family: 'Cormorant Garamond', serif;
      font-size: 24px;
      line-height: 1;
      color: var(--teal);
    }
    .brand-text span {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: var(--amber);
      font-weight: 700;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 18px;
      font-size: 13px;
      font-weight: 600;
      color: var(--muted);
    }
    .nav-links a { white-space: nowrap; transition: color .15s; }
    .nav-links a:hover { color: var(--teal); }
    .header-actions { display: flex; align-items: center; gap: 10px; }
    .search-box {
      padding: 9px 14px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg);
      font-size: 13px;
      width: 220px;
      color: var(--text);
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      border: 1px solid transparent;
      cursor: pointer;
      white-space: nowrap;
      transition: all .18s ease;
    }
    .btn-primary { background: var(--teal); color: #fff; }
    .btn-primary:hover { background: var(--teal-hover); }
    .btn-gold { background: var(--gold); color: var(--deep); font-weight: 700; }
    .btn-gold:hover { background: #edb952; }
    .btn-outline { background: #fff; border-color: var(--border); color: var(--teal); }
    .btn-outline:hover { border-color: var(--teal); background: var(--bg); }
    .cart-badge {
      background: var(--gold);
      color: var(--deep);
      font-size: 11px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 99px;
    }

    /* Hero */
    .hero {
      background: linear-gradient(135deg, var(--deep) 0%, var(--teal) 100%);
      color: #F6F9FB;
      padding: 56px 0;
      border-bottom: 3px solid var(--gold);
    }
    .hero-grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 36px;
      align-items: center;
    }
    .hero-kicker {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      color: var(--gold);
      margin-bottom: 12px;
    }
    .hero h1 {
      font-size: clamp(36px, 4.6vw, 56px);
      line-height: 1.06;
      margin: 0 0 16px;
      font-weight: 700;
    }
    .hero p {
      font-size: 15px;
      color: rgba(246, 249, 251, 0.86);
      max-width: 560px;
      margin: 0 0 24px;
    }
    .hero-cta { display: flex; flex-wrap: wrap; gap: 12px; }
    .hero-card {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(230, 170, 58, 0.35);
      border-radius: 16px;
      padding: 12px;
      box-shadow: 0 24px 48px rgba(0, 0, 0, 0.25);
    }
    .hero-card img {
      width: 100%;
      aspect-ratio: 4/3;
      object-fit: cover;
      border-radius: 12px;
    }

    /* Trust Bar */
    .trust-bar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 18px 0;
    }
    .trust-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
    }
    .trust-item {
      padding: 8px 12px;
      border-left: 2px solid var(--gold);
    }
    .trust-item strong { display: block; font-size: 13px; color: var(--teal); }
    .trust-item span { font-size: 12px; color: var(--muted); }

    /* Standalone Lower Botanicals Slideshow Banner */
    .slideshow-wrap { padding: 42px 0 12px; }
    .slideshow-card {
      position: relative;
      background: var(--navy);
      color: #F6F9FB;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid var(--border);
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      min-height: 290px;
      box-shadow: 0 14px 36px rgba(13, 59, 73, 0.14);
    }
    .slide-copy {
      padding: 36px 40px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 12px;
    }
    .slide-badge {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.16em;
      color: var(--gold);
    }
    .slide-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(26px, 3vw, 38px);
      line-height: 1.12;
      margin: 0;
      color: #fff;
    }
    .slide-sub {
      font-size: 14px;
      color: rgba(246, 249, 251, 0.82);
      margin: 0;
      max-width: 480px;
    }
    .slide-controls {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 8px;
    }
    .slide-media { position: relative; min-height: 240px; }
    .slide-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      max-height: 330px;
    }
    .slide-dots { display: flex; gap: 6px; margin-left: auto; }
    .slide-dot {
      width: 10px;
      height: 10px;
      border-radius: 99px;
      border: none;
      background: rgba(255, 255, 255, 0.35);
      cursor: pointer;
      padding: 0;
    }
    .slide-dot.active { width: 26px; background: var(--gold); }

    /* Catalog */
    .section { padding: 48px 0; }
    .section-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      margin-bottom: 24px;
    }
    .section-head h2 {
      font-size: clamp(28px, 3.2vw, 40px);
      margin: 0;
      color: var(--teal);
    }
    .section-head p { margin: 4px 0 0; font-size: 14px; color: var(--muted); }
    .cat-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 24px;
    }
    .cat-btn {
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: #fff;
      color: var(--muted);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .cat-btn.active {
      background: var(--teal);
      color: #fff;
      border-color: var(--teal);
    }
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
      gap: 20px;
    }
    .product-card {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform .18s ease, box-shadow .18s ease;
    }
    .product-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 14px 30px rgba(13, 59, 73, 0.1);
    }
    .prod-img-wrap {
      position: relative;
      aspect-ratio: 4/3;
      background: var(--surface-alt);
      overflow: hidden;
      cursor: pointer;
    }
    .prod-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
    .prod-tag {
      position: absolute;
      top: 10px;
      left: 10px;
      background: var(--deep);
      color: var(--gold);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 4px 8px;
      border-radius: 6px;
    }
    .prod-body {
      padding: 16px;
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 8px;
    }
    .prod-cat {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--amber);
    }
    .prod-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: 21px;
      font-weight: 700;
      line-height: 1.2;
      margin: 0;
      color: var(--text);
      cursor: pointer;
    }
    .prod-desc {
      font-size: 12.5px;
      color: var(--muted);
      margin: 0;
      flex: 1;
    }
    .prod-price-row {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-top: 4px;
    }
    .price-now { font-size: 18px; font-weight: 800; color: var(--teal); font-variant-numeric: tabular-nums; }
    .price-mrp { font-size: 12.5px; text-decoration: line-through; color: var(--subtle); }
    .prod-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 6px;
    }

    /* Panels (Track & Contact) */
    .split-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }
    .panel {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 28px;
    }
    .panel h3 { font-size: 28px; margin: 0 0 8px; color: var(--teal); }
    .form-grid { display: grid; gap: 12px; }
    .input, textarea, select {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--bg);
      font-family: inherit;
      font-size: 13.5px;
      color: var(--text);
    }
    .checkpoint {
      padding: 10px 12px;
      border-left: 3px solid var(--border);
      background: var(--bg);
      border-radius: 0 8px 8px 0;
      font-size: 13px;
    }
    .checkpoint.done { border-left-color: var(--teal); background: #EBF1F5; }

    /* Footer */
    .site-footer {
      background: var(--deep);
      color: #F6F9FB;
      padding: 48px 0 28px;
      margin-top: 40px;
      border-top: 3px solid var(--gold);
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 1.4fr 1fr 1fr;
      gap: 28px;
    }
    .footer-grid h4 {
      color: var(--gold);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      margin: 0 0 12px;
    }
    .footer-grid a, .footer-grid p {
      font-size: 13px;
      color: rgba(246, 249, 251, 0.8);
      margin: 0 0 8px;
      display: block;
    }

    /* Drawer & Modal */
    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(7, 36, 44, 0.62);
      z-index: 60;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .backdrop.open { display: flex; }
    .drawer-backdrop { justify-content: flex-end; padding: 0; }
    .drawer {
      width: 100%;
      max-width: 450px;
      height: 100%;
      background: #fff;
      display: flex;
      flex-direction: column;
      box-shadow: -12px 0 36px rgba(0, 0, 0, 0.25);
    }
    .drawer-head {
      padding: 18px 20px;
      background: var(--teal);
      color: #fff;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .drawer-body { padding: 18px 20px; overflow-y: auto; flex: 1; }
    .modal-card {
      background: #fff;
      border-radius: 16px;
      max-width: 760px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      display: grid;
      grid-template-columns: 1fr 1.1fr;
      border: 1px solid var(--border);
    }
    .cart-item {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--surface-alt);
      font-size: 13px;
    }
    .qty-ctrl { display: inline-flex; align-items: center; gap: 6px; margin-top: 6px; }
    .qty-btn {
      width: 26px;
      height: 26px;
      border: 1px solid var(--border);
      background: var(--bg);
      border-radius: 6px;
      cursor: pointer;
      font-weight: 700;
    }
    .toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--deep);
      color: #fff;
      border: 1px solid var(--gold);
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      z-index: 90;
      display: none;
    }
    .toast.show { display: block; }

    @media (max-width: 920px) {
      .hero-grid, .slideshow-card, .split-grid, .footer-grid, .modal-card { grid-template-columns: 1fr; }
      .trust-grid { grid-template-columns: 1fr 1fr; }
      .nav-links { display: none; }
      .header-inner { flex-wrap: wrap; }
      .header-actions { width: 100%; justify-content: space-between; }
      .search-box { flex: 1; width: auto; }
      .brand-logo { height: 54px; }
    }
  </style>
</head>
<body>
  <div class="announce">
    <strong><?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?></strong> · <?= ka_h((string)($settings['announcementText'] ?? 'Direct from Gundbal, Pampore')) ?>
  </div>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-link" href="#top">
        <img class="brand-logo" src="assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg" alt="Kashmir Ayurveda Logo" />
        <div class="brand-text">
          <strong><?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?></strong>
          <span>Gundbal · Pampore</span>
        </div>
      </a>

      <nav class="nav-links">
        <a href="#featured-banner">Botanicals</a>
        <a href="#catalog">Shop Catalog</a>
        <a href="#track-order">Track Order</a>
        <a href="#contact">Wholesale &amp; Support</a>
        <a href="admin.php" style="color:var(--crimson);">Admin Panel</a>
      </nav>

      <div class="header-actions">
        <input id="searchInput" class="search-box" type="search" placeholder="Search saffron, shilajit..." aria-label="Search products" />
        <button id="openCartBtn" type="button" class="btn btn-primary">
          Cart <span id="cartCount" class="cart-badge">0</span>
        </button>
      </div>
    </div>
  </header>

  <main id="top">
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <span class="hero-kicker">Direct from Himalayan Harvest · Est. Pampore</span>
          <h1>Pure Kashmiri Saffron, Shilajit &amp; Wild Botanicals</h1>
          <p>Traceable harvests direct from Pampore karewa orchards, Leh-Ladakh alpine valleys, and Kashmiri forest apiaries — delivered pan-India with automatic GST invoices.</p>
          <div class="hero-cta">
            <a class="btn btn-gold" href="#catalog">Shop Pure Collection</a>
            <a class="btn btn-outline" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.4);" href="#track-order">Track Order &amp; Invoice</a>
          </div>
        </div>
        <div class="hero-card">
          <img src="assets/images/hero_kashmir_saffron_1795009089993.jpg" alt="Kashmiri Mongra Saffron Harvest" />
        </div>
      </div>
    </section>

    <section class="trust-bar">
      <div class="container trust-grid">
        <div class="trust-item"><strong>100% Pure &amp; Lab-Tested</strong><span>Zero fillers, zero synthetic dye</span></div>
        <div class="trust-item"><strong>GI-Tagged Pampore Origin</strong><span>Direct from grower households</span></div>
        <div class="trust-item"><strong>Instant GST Tax Invoice</strong><span>Auto-generated on every order</span></div>
        <div class="trust-item"><strong>Pan-India Express</strong><span>Free shipping above ₹<?= (int)($settings['freeShippingThreshold'] ?? 1499) ?></span></div>
      </div>
    </section>

    <!-- Dedicated Lower Featured Botanicals Slideshow Banner -->
    <section id="featured-banner" class="slideshow-wrap">
      <div class="container">
        <div class="slideshow-card">
          <div class="slide-copy">
            <span id="slideBadge" class="slide-badge"></span>
            <h2 id="slideTitle" class="slide-title"></h2>
            <p id="slideSub" class="slide-sub"></p>
            <div class="slide-controls">
              <button id="slideActionBtn" type="button" class="btn btn-gold">Explore Collection</button>
              <button id="slidePrev" type="button" class="btn btn-outline" aria-label="Previous Slide">←</button>
              <button id="slideNext" type="button" class="btn btn-outline" aria-label="Next Slide">→</button>
              <div id="slideDots" class="slide-dots"></div>
            </div>
          </div>
          <div class="slide-media">
            <img id="slideImage" src="assets/images/cat_saffron_1795009090608.jpg" alt="Featured Kashmiri Botanical" />
          </div>
        </div>
      </div>
    </section>

    <!-- Shop Catalog -->
    <section id="catalog" class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Himalayan Wellness Apothecary</h2>
            <p>Select a harvest category or click any botanical to view ingredients &amp; dosage.</p>
          </div>
          <div id="catalogSummary" style="font-size:13px;font-weight:600;color:var(--muted);"></div>
        </div>

        <div id="categoryBar" class="cat-pills"></div>
        <div id="productsGrid" class="products-grid"></div>
      </div>
    </section>

    <!-- Track Order & Wholesale/Contact -->
    <section class="section" style="padding-top:12px;">
      <div class="container split-grid">
        <div id="track-order" class="panel">
          <h3>Track Order &amp; Download Invoice</h3>
          <p style="font-size:13px;color:var(--muted);margin:0 0 16px;">Enter your Order ID (sample: <strong>KA-2026-1001</strong> or <strong>KA-2026-1002</strong>) to inspect live dispatch checkpoints and print your GST tax invoice.</p>
          <form id="trackForm" style="display:flex;gap:8px;margin-bottom:16px;">
            <input id="trackOrderInput" class="input" type="text" placeholder="e.g. KA-2026-1001" required />
            <button type="submit" class="btn btn-primary">Track</button>
          </form>
          <div id="trackResult" style="display:grid;gap:10px;"></div>
        </div>

        <div id="contact" class="panel">
          <h3>Wholesale &amp; Customer Support</h3>
          <p style="font-size:13px;color:var(--muted);margin:0 0 16px;">Bulk saffron, hotel gifting, or wellness consultations directly with our Pampore desk.</p>
          <form id="enquiryForm" class="form-grid">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <input name="name" class="input" type="text" placeholder="Full Name *" required />
              <input name="phone" class="input" type="tel" placeholder="Phone / WhatsApp" />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <input name="email" class="input" type="email" placeholder="Email Address *" required />
              <select name="type">
                <option value="contact">Customer Support</option>
                <option value="wholesale">Bulk / Wholesale Enquiry</option>
              </select>
            </div>
            <textarea name="message" rows="3" placeholder="Tell us your requirement..." required></textarea>
            <button type="submit" class="btn btn-primary">Send Enquiry</button>
          </form>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <h4><?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?></h4>
        <p><?= ka_h((string)($settings['address'] ?? 'Gundbal, Pampore, Jammu & Kashmir 191103')) ?></p>
        <p>Phone: <?= ka_h((string)($settings['phone'] ?? '+91 9055369177')) ?> · Email: <?= ka_h((string)($settings['supportEmail'] ?? 'kashmirveda@gmail.com')) ?></p>
        <p>GSTIN: <?= ka_h((string)($settings['gstin'] ?? '01BWKPJ3264J1ZL')) ?></p>
      </div>
      <div>
        <h4>Quick Links</h4>
        <a href="#featured-banner">Featured Botanicals</a>
        <a href="#catalog">Shop All Products</a>
        <a href="#track-order">Track Order &amp; GST Invoice</a>
        <a href="#contact">Wholesale &amp; Bulk Orders</a>
      </div>
      <div>
        <h4>Store Management</h4>
        <a href="admin.php" style="color:var(--gold);font-weight:700;">Open Admin Panel (admin.php)</a>
        <a href="invoice.php?order=KA-2026-1001" target="_blank">Sample GST Invoice (KA-2026-1001)</a>
        <p style="margin-top:12px;font-size:12px;opacity:.65;">© <?= date('Y') ?> <?= ka_h((string)($settings['brandName'] ?? 'Kashmir Ayurveda')) ?>. All rights reserved.</p>
      </div>
    </div>
  </footer>

  <!-- Product Detail Modal -->
  <div id="productModal" class="backdrop" role="dialog" aria-modal="true">
    <div class="modal-card">
      <div style="background:var(--surface-alt);">
        <img id="modalImg" src="" alt="" style="width:100%;height:100%;object-fit:cover;min-height:280px;" />
      </div>
      <div style="padding:26px;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
          <div>
            <span id="modalCat" class="prod-cat"></span>
            <h3 id="modalTitle" style="font-size:28px;margin:4px 0 0;"></h3>
          </div>
          <button id="closeProductModal" type="button" class="btn btn-outline" style="padding:6px 11px;">✕</button>
        </div>
        <div id="modalWeight" style="font-size:12px;color:var(--subtle);font-weight:600;"></div>
        <div id="modalPrice" class="prod-price-row"></div>
        <p id="modalDesc" style="font-size:13.5px;color:var(--muted);margin:0;"></p>
        <div style="background:var(--bg);padding:12px;border-radius:10px;border:1px solid var(--border);font-size:12.5px;">
          <div><strong>Ingredients:</strong> <span id="modalIngredients"></span></div>
          <div style="margin-top:6px;"><strong>Usage Ritual:</strong> <span id="modalUsage"></span></div>
          <div id="modalBenefitsWrap" style="margin-top:8px;display:none;">
            <strong>Wellness Benefits:</strong>
            <ul id="modalBenefits" style="margin:6px 0 0;padding-left:18px;display:grid;gap:4px;"></ul>
          </div>
        </div>
        <button id="modalAddBtn" type="button" class="btn btn-primary" style="margin-top:auto;">Add to Cart</button>
      </div>
    </div>
  </div>

  <!-- Cart & Checkout Drawer -->
  <div id="cartDrawer" class="backdrop drawer-backdrop" role="dialog" aria-modal="true">
    <div class="drawer">
      <div class="drawer-head">
        <strong style="font-family:'Cormorant Garamond',serif;font-size:24px;">Your Wellness Cart</strong>
        <button id="closeCartBtn" type="button" class="btn btn-outline" style="padding:5px 10px;">✕</button>
      </div>
      <div id="cartBody" class="drawer-body"></div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script type="application/json" id="ka-initial-data"><?= $initialPayload ?></script>
  <script>
    (function () {
      const init = JSON.parse(document.getElementById('ka-initial-data').textContent || '{}');
      const state = {
        settings: init.settings || {},
        categories: init.categories || [],
        products: init.products || [],
        slides: init.slides || [],
        activeCategory: 'all',
        search: '',
        slideIdx: 0,
        cart: JSON.parse(localStorage.getItem('ka_php_cart') || '[]'),
        coupon: null,
        lastOrder: null,
      };

      const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[m]));
      const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

      function showToast(msg) {
        const el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(el._t);
        el._t = setTimeout(() => el.classList.remove('show'), 3200);
      }

      function saveCart() {
        localStorage.setItem('ka_php_cart', JSON.stringify(state.cart));
        const totalQty = state.cart.reduce((s, i) => s + i.quantity, 0);
        document.getElementById('cartCount').textContent = String(totalQty);
      }

      // Slideshow
      function renderSlide() {
        const s = state.slides[state.slideIdx];
        if (!s) return;
        document.getElementById('slideBadge').textContent = s.badge;
        document.getElementById('slideTitle').textContent = s.title;
        document.getElementById('slideSub').textContent = s.subtitle;
        document.getElementById('slideImage').src = s.image;
        document.getElementById('slideActionBtn').textContent = s.cta;
        document.getElementById('slideActionBtn').onclick = () => {
          state.activeCategory = s.cat;
          renderCategories();
          renderProducts();
          document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
        };
        document.getElementById('slideDots').innerHTML = state.slides.map((_, i) =>
          `<button type="button" class="slide-dot ${i === state.slideIdx ? 'active' : ''}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`
        ).join('');
      }
      document.getElementById('slidePrev').onclick = () => {
        state.slideIdx = (state.slideIdx - 1 + state.slides.length) % state.slides.length;
        renderSlide();
      };
      document.getElementById('slideNext').onclick = () => {
        state.slideIdx = (state.slideIdx + 1) % state.slides.length;
        renderSlide();
      };
      document.getElementById('slideDots').onclick = (e) => {
        const btn = e.target.closest('[data-slide]');
        if (btn) { state.slideIdx = Number(btn.dataset.slide); renderSlide(); }
      };
      setInterval(() => {
        state.slideIdx = (state.slideIdx + 1) % state.slides.length;
        renderSlide();
      }, 5500);

      // Categories & Products
      function renderCategories() {
        const bar = document.getElementById('categoryBar');
        const allBtn = `<button type="button" class="cat-btn ${state.activeCategory === 'all' ? 'active' : ''}" data-cat="all">All Botanicals</button>`;
        const catBtns = state.categories.map((c) =>
          `<button type="button" class="cat-btn ${state.activeCategory === c.id ? 'active' : ''}" data-cat="${esc(c.id)}">${esc(c.name)}</button>`
        ).join('');
        bar.innerHTML = allBtn + catBtns;
      }

      document.getElementById('categoryBar').onclick = (e) => {
        const btn = e.target.closest('[data-cat]');
        if (!btn) return;
        state.activeCategory = btn.dataset.cat;
        renderCategories();
        renderProducts();
      };

      document.getElementById('searchInput').oninput = (e) => {
        state.search = e.target.value.trim().toLowerCase();
        renderProducts();
      };
      document.getElementById('searchInput').onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
        }
      };

      function renderProducts() {
        const filtered = state.products.filter((p) => {
          const matchCat = state.activeCategory === 'all' || p.categoryId === state.activeCategory;
          const q = state.search;
          const matchSearch = !q ||
            (p.name || '').toLowerCase().includes(q) ||
            (p.categoryName || '').toLowerCase().includes(q) ||
            (p.shortDescription || '').toLowerCase().includes(q);
          return matchCat && matchSearch;
        });

        document.getElementById('catalogSummary').textContent = `${filtered.length} product${filtered.length === 1 ? '' : 's'} shown`;
        const grid = document.getElementById('productsGrid');
        if (!filtered.length) {
          grid.innerHTML = `<div style="grid-column:1/-1;background:#fff;padding:32px;border-radius:12px;border:1px solid var(--border);text-align:center;color:var(--muted);">No products match your filter.</div>`;
          return;
        }
        grid.innerHTML = filtered.map((p) => `
          <article class="product-card">
            <div class="prod-img-wrap" data-view="${esc(p.id)}">
              <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" />
              ${p.bestseller ? '<span class="prod-tag">Bestseller</span>' : ''}
            </div>
            <div class="prod-body">
              <span class="prod-cat">${esc(p.categoryName)} · ${esc(p.weight)}</span>
              <h3 class="prod-title" data-view="${esc(p.id)}">${esc(p.name)}</h3>
              <p class="prod-desc">${esc(p.shortDescription)}</p>
              <div class="prod-price-row">
                <span class="price-now">${inr(p.sellingPrice)}</span>
                ${p.mrp > p.sellingPrice ? `<span class="price-mrp">${inr(p.mrp)}</span>` : ''}
              </div>
              <div class="prod-actions">
                <button type="button" class="btn btn-outline" data-view="${esc(p.id)}">Details</button>
                <button type="button" class="btn btn-primary" data-add="${esc(p.id)}" ${p.stock <= 0 ? 'disabled' : ''}>
                  ${p.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </article>
        `).join('');
      }

      document.getElementById('productsGrid').onclick = (e) => {
        const addBtn = e.target.closest('[data-add]');
        if (addBtn) {
          addToCart(addBtn.dataset.add);
          return;
        }
        const viewEl = e.target.closest('[data-view]');
        if (viewEl) {
          openProductModal(viewEl.dataset.view);
        }
      };

      function openProductModal(id) {
        const p = state.products.find((x) => x.id === id);
        if (!p) return;
        document.getElementById('modalImg').src = p.image;
        document.getElementById('modalCat').textContent = p.categoryName;
        document.getElementById('modalTitle').textContent = p.name;
        document.getElementById('modalWeight').textContent = `${p.weight} · SKU: ${p.sku} · In Stock: ${p.stock}`;
        document.getElementById('modalPrice').innerHTML = `<span class="price-now">${inr(p.sellingPrice)}</span>` +
          (p.mrp > p.sellingPrice ? `<span class="price-mrp">${inr(p.mrp)}</span>` : '');
        document.getElementById('modalDesc').textContent = p.description;
        document.getElementById('modalIngredients').textContent = p.ingredients;
        document.getElementById('modalUsage').textContent = p.usage;
        const benWrap = document.getElementById('modalBenefitsWrap');
        const benList = document.getElementById('modalBenefits');
        if (Array.isArray(p.benefits) && p.benefits.length > 0) {
          benList.innerHTML = p.benefits.map((b) => `<li>${esc(b)}</li>`).join('');
          benWrap.style.display = 'block';
        } else {
          benList.innerHTML = '';
          benWrap.style.display = 'none';
        }
        document.getElementById('modalAddBtn').onclick = () => {
          addToCart(p.id);
          document.getElementById('productModal').classList.remove('open');
        };
        document.getElementById('productModal').classList.add('open');
      }

      document.getElementById('closeProductModal').onclick = () => {
        document.getElementById('productModal').classList.remove('open');
      };

      function addToCart(productId) {
        const p = state.products.find((x) => x.id === productId);
        if (!p || p.stock <= 0) return;
        const existing = state.cart.find((i) => i.productId === productId);
        if (existing) {
          existing.quantity = Math.min(p.stock, existing.quantity + 1);
        } else {
          state.cart.push({
            productId: p.id,
            name: p.name,
            weight: p.weight,
            price: Number(p.sellingPrice),
            image: p.image,
            quantity: 1,
          });
        }
        state.lastOrder = null;
        saveCart();
        showToast(`${p.name} added to cart`);
      }

      function renderCartDrawer() {
        const body = document.getElementById('cartBody');
        if (state.lastOrder) {
          const o = state.lastOrder;
          body.innerHTML = `
            <div style="background:#EBF1F5;border:1px solid var(--border);border-radius:12px;padding:20px;text-align:center;">
              <div style="font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--teal);">Order Confirmed</div>
              <h3 style="font-family:'Cormorant Garamond',serif;font-size:30px;margin:6px 0;color:var(--teal);">${esc(o.orderNumber)}</h3>
              <p style="font-size:13px;color:var(--muted);margin:0 0 16px;">Invoice <strong>${esc(o.invoiceNumber)}</strong> is ready. Total payable (COD): <strong>${inr(o.totalAmount)}</strong></p>
              <a class="btn btn-primary" style="width:100%;margin-bottom:10px;" href="invoice.php?order=${encodeURIComponent(o.orderNumber)}" target="_blank">Open &amp; Print GST Invoice</a>
              <button type="button" id="continueShopBtn" class="btn btn-outline" style="width:100%;">Continue Shopping</button>
            </div>
          `;
          document.getElementById('continueShopBtn').onclick = () => {
            state.lastOrder = null;
            document.getElementById('cartDrawer').classList.remove('open');
          };
          return;
        }

        if (!state.cart.length) {
          body.innerHTML = `<div style="text-align:center;padding:48px 16px;color:var(--muted);font-size:14px;">Your cart is currently empty. Add Kashmiri saffron, honey, or botanicals to begin checkout.</div>`;
          return;
        }

        const subtotal = state.cart.reduce((s, i) => s + i.price * i.quantity, 0);
        const discount = state.coupon ? Number(state.coupon.discountAmount || 0) : 0;
        const afterDiscount = Math.max(0, subtotal - discount);
        const freeThreshold = Number(state.settings.freeShippingThreshold || 1499);
        const shipping = afterDiscount >= freeThreshold ? 0 : Number(state.settings.shippingCharge || 79);
        const grandTotal = afterDiscount + shipping;

        body.innerHTML = `
          <div>
            ${state.cart.map((item) => `
              <div class="cart-item">
                <div>
                  <strong>${esc(item.name)}</strong>
                  <div style="font-size:12px;color:var(--subtle);">${esc(item.weight)} · ${inr(item.price)}</div>
                  <div class="qty-ctrl">
                    <button type="button" class="qty-btn" data-qty-dec="${esc(item.productId)}">-</button>
                    <span>${item.quantity}</span>
                    <button type="button" class="qty-btn" data-qty-inc="${esc(item.productId)}">+</button>
                    <button type="button" class="qty-btn" style="margin-left:8px;width:auto;padding:0 8px;color:var(--crimson);" data-qty-del="${esc(item.productId)}">Remove</button>
                  </div>
                </div>
                <strong style="white-space:nowrap;">${inr(item.price * item.quantity)}</strong>
              </div>
            `).join('')}
          </div>

          <div style="margin:14px 0;padding:12px;background:var(--bg);border-radius:10px;border:1px solid var(--border);">
            <div style="display:flex;gap:8px;">
              <input id="couponInput" class="input" type="text" placeholder="Coupon (PAMPORE10 / WELCOME200)" value="${esc(state.coupon ? state.coupon.code : '')}" />
              <button type="button" id="applyCouponBtn" class="btn btn-outline">Apply</button>
            </div>
            <div style="margin-top:10px;font-size:13px;display:grid;gap:4px;color:var(--muted);">
              <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${inr(subtotal)}</span></div>
              ${discount > 0 ? `<div style="display:flex;justify-content:space-between;color:var(--crimson);"><span>Coupon Discount</span><span>-${inr(discount)}</span></div>` : ''}
              <div style="display:flex;justify-content:space-between;"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : inr(shipping)}</span></div>
              <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:800;color:var(--teal);padding-top:6px;border-top:1px solid var(--border);"><span>Total Payable (COD)</span><span>${inr(grandTotal)}</span></div>
            </div>
          </div>

          <form id="checkoutForm" class="form-grid">
            <strong style="font-size:13px;color:var(--teal);">Delivery Address (Cash on Delivery)</strong>
            <input name="customerName" class="input" type="text" placeholder="Full Name *" required />
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <input name="customerPhone" class="input" type="tel" placeholder="Mobile Number *" required />
              <input name="customerEmail" class="input" type="email" placeholder="Email (for invoice)" />
            </div>
            <input name="line1" class="input" type="text" placeholder="House / Street / Locality *" required />
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <input name="city" class="input" type="text" placeholder="City *" required />
              <input name="state" class="input" type="text" placeholder="State *" required />
              <input name="pincode" class="input" type="text" placeholder="PIN *" required />
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Place Order &amp; Generate Invoice</button>
          </form>
        `;

        body.querySelectorAll('[data-qty-dec]').forEach((b) => {
          b.onclick = () => {
            const it = state.cart.find((x) => x.productId === b.dataset.qtyDec);
            if (it) { it.quantity = Math.max(1, it.quantity - 1); state.coupon = null; saveCart(); renderCartDrawer(); }
          };
        });
        body.querySelectorAll('[data-qty-inc]').forEach((b) => {
          b.onclick = () => {
            const it = state.cart.find((x) => x.productId === b.dataset.qtyInc);
            if (it) { it.quantity += 1; state.coupon = null; saveCart(); renderCartDrawer(); }
          };
        });
        body.querySelectorAll('[data-qty-del]').forEach((b) => {
          b.onclick = () => {
            state.cart = state.cart.filter((x) => x.productId !== b.dataset.qtyDel);
            state.coupon = null;
            saveCart();
            renderCartDrawer();
          };
        });

        document.getElementById('applyCouponBtn').onclick = async () => {
          const code = document.getElementById('couponInput').value.trim();
          const res = await fetch('api.php?action=validate_coupon', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, subtotal }),
          });
          const data = await res.json();
          if (!res.ok) { showToast(data.error || 'Coupon invalid'); return; }
          state.coupon = { code: data.code, discountAmount: data.discountAmount };
          showToast(`Coupon ${data.code} applied (-${inr(data.discountAmount)})`);
          renderCartDrawer();
        };

        document.getElementById('checkoutForm').onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const payload = Object.fromEntries(fd.entries());
          payload.items = state.cart.map((i) => ({ productId: i.productId, quantity: i.quantity }));
          payload.couponCode = state.coupon ? state.coupon.code : '';
          const res = await fetch('api.php?action=create_order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (!res.ok) { showToast(data.error || 'Order failed'); return; }
          state.lastOrder = data.order;
          state.cart = [];
          state.coupon = null;
          saveCart();
          renderCartDrawer();
          showToast(`Order ${data.order.orderNumber} placed!`);
        };
      }

      document.getElementById('openCartBtn').onclick = () => {
        renderCartDrawer();
        document.getElementById('cartDrawer').classList.add('open');
      };
      document.getElementById('closeCartBtn').onclick = () => {
        document.getElementById('cartDrawer').classList.remove('open');
      };

      // Order Tracking
      document.getElementById('trackForm').onsubmit = async (e) => {
        e.preventDefault();
        const num = document.getElementById('trackOrderInput').value.trim();
        const out = document.getElementById('trackResult');
        out.innerHTML = `<span style="font-size:13px;color:var(--muted);">Checking Pampore dispatch registry...</span>`;
        const res = await fetch('api.php?action=track_order&orderNumber=' + encodeURIComponent(num));
        const data = await res.json();
        if (!res.ok) {
          out.innerHTML = `<div style="padding:12px;background:#fff4f5;border:1px solid #f2c0c7;border-radius:8px;color:var(--crimson);font-size:13px;">${esc(data.error || 'Order not found')}</div>`;
          return;
        }
        const o = data.order;
        out.innerHTML = `
          <div style="padding:14px;background:var(--bg);border:1px solid var(--border);border-radius:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
              <div>
                <strong>${esc(o.orderNumber)}</strong> · <span style="text-transform:uppercase;color:var(--teal);font-weight:700;">${esc(o.orderStatus)}</span>
                <div style="font-size:12px;color:var(--muted);">${esc(o.customerName)} · ${esc(o.city)}, ${esc(o.state)} · Tracking: ${esc(o.trackingNumber)}</div>
              </div>
              <a class="btn btn-primary" href="invoice.php?order=${encodeURIComponent(o.orderNumber)}" target="_blank">View GST Invoice</a>
            </div>
            <div style="display:grid;gap:6px;">
              ${(data.checkpoints || []).map((c) => `
                <div class="checkpoint ${c.completed ? 'done' : ''}">
                  <strong>${c.completed ? '✓ ' : '○ '}${esc(c.label)}</strong>
                  <span style="display:block;font-size:12px;color:var(--muted);">${esc(c.location)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      };

      // Enquiry Form
      document.getElementById('enquiryForm').onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const res = await fetch('api.php?action=submit_enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(fd.entries())),
        });
        const data = await res.json();
        if (!res.ok) { showToast(data.error || 'Could not submit enquiry'); return; }
        e.target.reset();
        showToast('Enquiry sent to our Pampore desk!');
      };

      renderSlide();
      renderCategories();
      renderProducts();
      saveCart();
    })();
  </script>
</body>
</html>
