var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from './auth.js';
const DATA_DIR = path.resolve(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_PATH = path.join(DATA_DIR, "kashmir_ayurveda.db");
const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");
function uid(prefix = "") {
  return `${prefix}${crypto.randomBytes(8).toString("hex")}`;
}
__name(uid, "uid");
function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      referral_code TEXT NOT NULL UNIQUE,
      referred_by TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      label TEXT NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      line1 TEXT NOT NULL,
      line2 TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      mrp REAL NOT NULL,
      selling_price REAL NOT NULL,
      discount_percent REAL NOT NULL DEFAULT 0,
      sku TEXT NOT NULL UNIQUE,
      stock_quantity INTEGER NOT NULL DEFAULT 0,
      low_stock_threshold INTEGER NOT NULL DEFAULT 10,
      category_id TEXT NOT NULL,
      weight TEXT NOT NULL DEFAULT '',
      variants_json TEXT NOT NULL DEFAULT '[]',
      images_json TEXT NOT NULL DEFAULT '[]',
      videos_json TEXT NOT NULL DEFAULT '[]',
      ingredients TEXT NOT NULL DEFAULT '',
      usage_instructions TEXT NOT NULL DEFAULT '',
      benefits_json TEXT NOT NULL DEFAULT '[]',
      specifications_json TEXT NOT NULL DEFAULT '[]',
      rating_avg REAL NOT NULL DEFAULT 5.0,
      review_count INTEGER NOT NULL DEFAULT 0,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      related_ids_json TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      is_new_arrival INTEGER NOT NULL DEFAULT 0,
      is_special_offer INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      user_id TEXT,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address_json TEXT NOT NULL,
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL,
      discount_amount REAL NOT NULL DEFAULT 0,
      coupon_code TEXT,
      shipping_charge REAL NOT NULL DEFAULT 0,
      gst_amount REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      order_status TEXT NOT NULL DEFAULT 'placed',
      tracking_number TEXT,
      shipping_partner TEXT,
      return_reason TEXT,
      invoice_number TEXT,
      invoice_generated_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      user_id TEXT,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      title TEXT NOT NULL,
      comment TEXT NOT NULL,
      is_approved INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      discount_type TEXT NOT NULL,
      discount_value REAL NOT NULL,
      min_order_amount REAL NOT NULL DEFAULT 0,
      max_discount REAL NOT NULL DEFAULT 0,
      usage_limit INTEGER NOT NULL DEFAULT 100,
      used_count INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS banners (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      cta_text TEXT NOT NULL,
      cta_link TEXT NOT NULL,
      image_url TEXT NOT NULL,
      video_url TEXT NOT NULL DEFAULT '',
      placement TEXT NOT NULL DEFAULT 'hero',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS storefront_videos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      region TEXT NOT NULL DEFAULT 'Pampore, Kashmir',
      caption TEXT NOT NULL DEFAULT '',
      video_url TEXT NOT NULL,
      poster_url TEXT NOT NULL DEFAULT '',
      placement TEXT NOT NULL DEFAULT 'gallery',
      product_label TEXT NOT NULL DEFAULT 'Shop Now',
      product_link TEXT NOT NULL DEFAULT '/shop',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wholesale_enquiries (
      id TEXT PRIMARY KEY,
      enquiry_type TEXT NOT NULL,
      business_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      required_products TEXT NOT NULL,
      required_quantity TEXT NOT NULL,
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_enquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS abandoned_carts (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL UNIQUE,
      customer_email TEXT NOT NULL DEFAULT '',
      customer_phone TEXT NOT NULL DEFAULT '',
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL DEFAULT 0,
      recovered INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pincode_rates (
      pincode_prefix TEXT PRIMARY KEY,
      region_name TEXT NOT NULL,
      serviceable INTEGER NOT NULL DEFAULT 1,
      cod_available INTEGER NOT NULL DEFAULT 1,
      estimated_days TEXT NOT NULL,
      shipping_charge REAL NOT NULL DEFAULT 79
    );

    CREATE TABLE IF NOT EXISTS wishlist (
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      image_url TEXT NOT NULL,
      author TEXT NOT NULL,
      published_at TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notification_logs (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      order_number TEXT NOT NULL,
      previous_status TEXT NOT NULL,
      new_status TEXT NOT NULL,
      channel TEXT NOT NULL,
      recipient TEXT NOT NULL,
      status TEXT NOT NULL,
      detail TEXT NOT NULL DEFAULT '',
      message_preview TEXT NOT NULL,
      action_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);
  const cols = db.prepare("PRAGMA table_info(products)").all();
  if (!cols.some((c) => c.name === "videos_json")) {
    db.exec("ALTER TABLE products ADD COLUMN videos_json TEXT NOT NULL DEFAULT '[]';");
  }
  if (!cols.some((c) => c.name === "benefits_json")) {
    db.exec("ALTER TABLE products ADD COLUMN benefits_json TEXT NOT NULL DEFAULT '[]';");
  }
  const orderCols = db.prepare("PRAGMA table_info(orders)").all();
  if (!orderCols.some((c) => c.name === "invoice_number")) {
    db.exec("ALTER TABLE orders ADD COLUMN invoice_number TEXT;");
  }
  if (!orderCols.some((c) => c.name === "invoice_generated_at")) {
    db.exec("ALTER TABLE orders ADD COLUMN invoice_generated_at TEXT;");
  }
  const bannerCols = db.prepare("PRAGMA table_info(banners)").all();
  if (!bannerCols.some((c) => c.name === "video_url")) {
    db.exec("ALTER TABLE banners ADD COLUMN video_url TEXT NOT NULL DEFAULT '';");
  }
  seedIfEmpty();
  ensureProductMediaEnriched();
  ensureDefaultStorefrontVideos();
}
__name(initDatabase, "initDatabase");
function ensureDefaultStorefrontVideos() {
  const existing = db.prepare("SELECT COUNT(*) as c FROM storefront_videos").get();
  if (existing && Number(existing.c) > 0) return;
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const stmt = db.prepare(`
    INSERT INTO storefront_videos (
      id, title, region, caption, video_url, poster_url, placement, product_label, product_link, is_active, sort_order, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);
  stmt.run(
    "vid_pampore_picking",
    "Dawn Saffron Flower Picking in Pampore",
    "Karewa Terraces, Pampore · Kashmir",
    "Real field harvest footage showing hand-picking fresh purple Crocus sativus blossoms into willow baskets before morning warmth opens the crimson threads.",
    "/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.23_PM_33078a3d.mp4",
    "/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg",
    "gallery",
    "Shop Grade-A1 Mongra Saffron",
    "/product/pampore-grade-a1-mongra-saffron",
    1,
    now
  );
  stmt.run(
    "vid_saffron_sieving",
    "Crimson Mongra Stigma Sieving & Grading",
    "Gundbal Processing Hub · Pampore",
    "Hygienic gloved grading and traditional fine-mesh sieving of shade-cured Grade-A1 crimson saffron stigmas for batch purity.",
    "/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.27_PM_dade7447.mp4",
    "/src/assets/images/cat_saffron_1795009092482.jpg",
    "gallery",
    "Shop Pure Saffron",
    "/product/pampore-grade-a1-mongra-saffron",
    2,
    now
  );
  stmt.run(
    "vid_almond_orchard",
    "Kashmiri Almonds Ripening on Orchard Trees",
    "Pulwama Orchard Belt · Kashmir",
    "Wild-grown heirloom Kashmiri almonds naturally splitting green outer hulls on rain-fed mountain orchard branches before autumn harvest.",
    "/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.24_PM_cec9bad9.mp4",
    "/assets/aistudio/IMG20250512161041_ed5842ee.jpg",
    "gallery",
    "Shop Mamra Almonds",
    "/product/kashmiri-heritage-mamra-almonds",
    3,
    now
  );
}
__name(ensureDefaultStorefrontVideos, "ensureDefaultStorefrontVideos");
function ensureProductMediaEnriched() {
  const removedWalnutVideo = "/assets/aistudio/.trashed-1784716233-VID20260610184557_a20e9965.mp4";
  const saffronPickingVideo = "/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.23_PM_33078a3d.mp4";
  const saffronSievingVideo = "/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.27_PM_dade7447.mp4";
  const almondTreeVideo = "/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.24_PM_cec9bad9.mp4";

  const almondPhoto = "/assets/aistudio/IMG20250512161041_ed5842ee.jpg";
  const shilajitBatchPhoto = "/assets/aistudio/IMG20260617091409_052fcc56.jpg";
  const walnutPhoto = "/assets/aistudio/IMG20260610183908_280cbbcb.jpg";
  const seaBuckthornJuicePhoto = "/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.26_PM_8829d52b.jpeg";
  const driedSeaBuckthornPhoto = "/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.53.10_PM_8a820621.jpeg";
  const lavenderOrchardPhoto = "/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.28_PM_1200b144.jpeg";

  const juiceExists = db.prepare("SELECT id FROM products WHERE id = ?").get("prod_sea_buckthorn_juice");
  if (!juiceExists) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const mrp = 1190;
    const price = 960;
    const discount = Math.round(((mrp - price) / mrp) * 100);
    db.prepare(`
      INSERT INTO products (
        id, name, slug, short_description, description, mrp, selling_price, discount_percent,
        sku, stock_quantity, low_stock_threshold, category_id, weight, variants_json, images_json, videos_json,
        ingredients, usage_instructions, specifications_json, rating_avg, review_count,
        seo_title, seo_description, related_ids_json,
        is_featured, is_best_seller, is_new_arrival, is_special_offer, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 1, 1, 1, ?)
    `).run(
      "prod_sea_buckthorn_juice",
      "Kashmir Ayurveda Sea Buckthorn Juice (500 ML)",
      "kashmir-ayurveda-sea-buckthorn-juice-500ml",
      "100% pure cold-extracted wild Ladakh Sea Buckthorn juice — no added sugar, color, or flavor.",
      "Cold-extracted exclusively from wild-harvested Leh-Ladakh Sea Buckthorn berries, Kashmir Ayurveda 100% Pure Sea Buckthorn Juice (500 ML) delivers plant-based Omega 3, 6, 7 & 9 alongside natural Vitamin C and antioxidants. Packed in a protective collector canister with zero added sugar, zero added color, and zero artificial flavor for your daily dose of vitality.",
      mrp,
      price,
      discount,
      "KA-SBJ-500",
      48,
      10,
      "cat_seabuckthorn",
      "500ml Bottle & Canister",
      JSON.stringify([
        { label: "500ml Bottle & Canister", weight: "500ml", mrp: 1190, sellingPrice: 960, sku: "KA-SBJ-500", stock: 48 },
        { label: "Twin Pack (2 x 500ml)", weight: "1000ml", mrp: 2290, sellingPrice: 1790, sku: "KA-SBJ-1000", stock: 22 }
      ]),
      JSON.stringify([
        seaBuckthornJuicePhoto,
        driedSeaBuckthornPhoto,
        "/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg"
      ]),
      JSON.stringify([]),
      "100% Pure Cold-Extracted Wild Ladakh Sea Buckthorn Berries (Hippophae rhamnoides) — No Added Sugar, Color, or Flavor",
      "Shake well before use. Mix 20–30ml with a glass of water every morning on an empty stomach. Refrigerate after opening and consume within 30 days.",
      JSON.stringify([
        { key: "Net Volume", value: "500 ML Bottle + Gift Canister" },
        { key: "Formulation", value: "100% Pure Cold-Extracted Wild Ladakh Juice" },
        { key: "Additives", value: "No Added Sugar · No Added Color · No Added Flavor" },
        { key: "Nutrients", value: "Natural Omega 3, 6, 7, 9 & Vitamin C" }
      ]),
      4.9,
      31,
      "Kashmir Ayurveda Sea Buckthorn Juice 500 ML | Wild Ladakh Cold-Extracted",
      "100% pure cold-extracted wild Ladakh Sea Buckthorn Juice (500 ML) with zero added sugar, color, or flavor.",
      JSON.stringify(["prod_ladakh_dried_seabuckthorn", "prod_sea_buckthorn_elixir", "prod_himalayan_shilajit"]),
      now
    );
  }

  const kehwaStudioFront = "/src/assets/images/kehwa_sugarfree_studio_front_1795979796809.jpg";
  const kehwaCleanPack = "/src/assets/images/kehwa_sugarfree_clean_packshot_1795979795423.jpg";
  const kehwaLidLifestyle = "/src/assets/images/kehwa_sugarfree_lid_lifestyle_1795979796209.jpg";
  const kehwaRealPhoto1 = "/assets/aistudio/IMG20261128143948_f0b80e12.jpg";
  const kehwaRealPhoto2 = "/assets/aistudio/IMG20261129100637_129cc53f.jpg";
  const kehwaRealPhoto3 = "/assets/aistudio/IMG20261129102123_7c8621a8.jpg";
  const kehwaRealPhoto4 = "/assets/aistudio/IMG20261129102148_b61cc66d.jpg";

  const sugarFreeKehwaExists = db.prepare("SELECT id FROM products WHERE id = ?").get("prod_kashmiri_kehwa_sugarfree");
  if (!sugarFreeKehwaExists) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const mrp = 750;
    const price = 599;
    const discount = Math.round(((mrp - price) / mrp) * 100);
    db.prepare(`
      INSERT INTO products (
        id, name, slug, short_description, description, mrp, selling_price, discount_percent,
        sku, stock_quantity, low_stock_threshold, category_id, weight, variants_json, images_json, videos_json,
        ingredients, usage_instructions, benefits_json, specifications_json, rating_avg, review_count,
        seo_title, seo_description, related_ids_json,
        is_featured, is_best_seller, is_new_arrival, is_special_offer, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 1, 1, 1, ?)
    `).run(
      "prod_kashmiri_kehwa_sugarfree",
      "Kashmir Ayurveda Kashmiri Kehwa Tea — Sugar Free (100g Tin)",
      "kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g",
      "Sugar-free authentic Kashmiri Kehwa Tea in an airtight 100g collector tin with saffron, cardamom, cinnamon & green tea.",
      "Crafted in the samovar tradition of Srinagar and Pampore, Kashmir Ayurveda Kashmiri Kehwa Tea (Sugar Free · Net Wt. 100g) blends hand-rolled Himalayan green tea leaves with GI-tagged Pampore Mongra saffron, Malabar green cardamom, Ceylon cinnamon bark, crushed almonds, cloves, and rose petals — with zero added sugar. Sealed inside an ornate Kashmiri collector tin to preserve aroma and freshness down to the last cup.",
      mrp,
      price,
      discount,
      "KA-KHW-SF100",
      75,
      10,
      "cat_kahwa",
      "100g Collector Tin",
      JSON.stringify([
        { label: "100g Sugar-Free Tin", weight: "100g", mrp: 750, sellingPrice: 599, sku: "KA-KHW-SF100", stock: 75 },
        { label: "Twin Tin Pack (2 x 100g)", weight: "200g", mrp: 1450, sellingPrice: 1120, sku: "KA-KHW-SF200", stock: 40 }
      ]),
      JSON.stringify([
        kehwaRealPhoto1,
        kehwaStudioFront,
        kehwaRealPhoto2,
        kehwaRealPhoto3,
        kehwaRealPhoto4,
        kehwaCleanPack,
        kehwaLidLifestyle
      ]),
      JSON.stringify([]),
      "Himalayan Green Tea Leaves, Pampore Grade-A1 Mongra Saffron, Green Cardamom (Elaichi), Ceylon Cinnamon, Cloves, Almond Bits & Dried Rose Petals (100% Sugar Free · Zero Refined Sugar)",
      "Add 1 level teaspoon (2g) of Kashmiri Kehwa Tea to 150ml hot water (85–90°C). Simmer or steep for 2–3 minutes, strain into a cup, and serve warm. Enjoy Sugar Free as-is or garnish with crushed almonds.",
      JSON.stringify([
        "100% Sugar-Free & Diabetic-Friendly: Enjoy traditional Kashmiri Kehwa richness with zero added sugar or artificial sweeteners.",
        "Boosts Metabolism & Gentle Detox: Natural green tea catechins paired with cinnamon and saffron aid fat metabolism and daily cleansing.",
        "Soothes Digestion & Post-Meal Heaviness: Green cardamom, ginger notes, and cloves calm bloating and support smooth gut comfort.",
        "Strengthens Seasonal Immunity & Warmth: Warming Kashmiri spices and antioxidants help shield against seasonal colds and fatigue.",
        "Calms Stress & Lifts Mood: L-theanine from whole green tea leaves and saffron crocin promote calm mental clarity without jitters.",
        "Supports Radiant Skin & Vitality: Polyphenol antioxidants help protect cells from oxidative stress for natural glow."
      ]),
      JSON.stringify([
        { key: "Net Weight", value: "100g Airtight Collector Metal Tin" },
        { key: "Formulation", value: "100% Sugar Free · Zero Added Sweeteners" },
        { key: "Servings", value: "45–50 Aromatic Cups per 100g Tin" },
        { key: "Origin", value: "Gundbal, Pampore, Jammu & Kashmir" },
        { key: "Shelf Life", value: "18 Months" }
      ]),
      4.9,
      38,
      "Kashmiri Kehwa Tea Sugar Free 100g Tin | Kashmir Ayurveda",
      "Buy authentic Sugar-Free Kashmiri Kehwa Tea (100g Collector Tin) infused with Pampore Mongra saffron, cardamom & cinnamon.",
      JSON.stringify(["prod_kashmiri_kehwa_immunity_duo", "prod_royal_kahwa", "prod_white_sulai_honey", "prod_mongra_saffron"]),
      now
    );
  }

  const kehwaComboExists = db.prepare("SELECT id FROM products WHERE id = ?").get("prod_kashmiri_kehwa_immunity_duo");
  if (!kehwaComboExists) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const mrp = 1330;
    const price = 1049;
    const discount = Math.round(((mrp - price) / mrp) * 100);
    db.prepare(`
      INSERT INTO products (
        id, name, slug, short_description, description, mrp, selling_price, discount_percent,
        sku, stock_quantity, low_stock_threshold, category_id, weight, variants_json, images_json, videos_json,
        ingredients, usage_instructions, benefits_json, specifications_json, rating_avg, review_count,
        seo_title, seo_description, related_ids_json,
        is_featured, is_best_seller, is_new_arrival, is_special_offer, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 1, 1, 1, ?)
    `).run(
      "prod_kashmiri_kehwa_immunity_duo",
      "Kashmiri Kehwa Tea (Sugar Free) & Raw Sulai Honey Combo",
      "kashmiri-kehwa-sugar-free-sulai-honey-combo",
      "100g Sugar-Free Kashmiri Kehwa collector tin paired with 250g raw Kashmiri White Sulai forest honey.",
      "The complete Himalayan morning and evening ritual. Pair our 100g Sugar-Free Kashmiri Kehwa Tea collector tin with raw, unheated Kashmiri White Sulai Forest Honey (250g) so every cup can be enjoyed completely unsweetened or naturally kissed with floral nectar.",
      mrp,
      price,
      discount,
      "KA-KHW-COMBO",
      38,
      10,
      "cat_kahwa",
      "100g Tin + 250g Honey Jar",
      JSON.stringify([
        { label: "100g Kehwa Tin + 250g Honey", weight: "350g", mrp: 1330, sellingPrice: 1049, sku: "KA-KHW-COMBO", stock: 38 },
        { label: "2 x 100g Kehwa + 450g Honey", weight: "650g", mrp: 2400, sellingPrice: 1890, sku: "KA-KHW-FAM", stock: 18 }
      ]),
      JSON.stringify([kehwaLidLifestyle, kehwaStudioFront, "/src/assets/images/cat_honey_1795009091555.jpg"]),
      JSON.stringify([]),
      "Sugar-Free Kashmiri Kehwa Tea (Green Tea, Mongra Saffron, Cardamom, Cinnamon, Rose Petals, Almonds) + 100% Raw Unfiltered Kashmiri White Sulai Honey",
      "Steep 1 tsp of Sugar-Free Kashmiri Kehwa in 150ml hot water for 3 minutes. Strain, let cool slightly below 50°C, and stir in half a teaspoon of raw Sulai honey if desired.",
      JSON.stringify([
        "Custom Sweetness Control: Brew Sugar-Free Kehwa plain or sweeten naturally with unheated raw Sulai honey.",
        "Throat & Respiratory Comfort: Warm saffron-cardamom infusion and raw floral honey soothe throat irritation.",
        "Digestive & Gut Harmony: Live pollen enzymes and warming spices ease acidity and post-meal heaviness.",
        "Sustained Clean Energy: Gentle caffeine lift paired with natural antioxidants without energy crashes.",
        "Ideal Wellness Gift Set: Collector tin + glass apothecary jar crafted for family & festive gifting."
      ]),
      JSON.stringify([
        { key: "Combo Contents", value: "100g Kehwa Tin + 250g Sulai Honey Jar" },
        { key: "Added Sugar", value: "Zero Refined Sugar" },
        { key: "Origin", value: "Pampore & Pulwama, Jammu & Kashmir" },
        { key: "Best For", value: "Daily Immunity, Digestion & Gifting" }
      ]),
      4.9,
      21,
      "Kashmiri Kehwa Sugar Free & Raw Sulai Honey Wellness Combo | Kashmir Ayurveda",
      "Shop the Sugar-Free Kashmiri Kehwa Tea 100g Tin paired with Raw White Sulai Honey for daily immunity and digestion.",
      JSON.stringify(["prod_kashmiri_kehwa_sugarfree", "prod_royal_kahwa", "prod_white_sulai_honey"]),
      now
    );
  }

  const wellnessCombo4in1Exists = db
    .prepare("SELECT id FROM products WHERE id = ? OR slug = ?")
    .get("prod_shilajit_4in1_wellness_combo", "himalayan-shilajit-4-in-1-wellness-combo");
  if (!wellnessCombo4in1Exists) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const mrp = 3999;
    const price = 2500;
    const discount = Math.round(((mrp - price) / mrp) * 100);
    db.prepare(`
      INSERT INTO products (
        id, name, slug, short_description, description, mrp, selling_price, discount_percent,
        sku, stock_quantity, low_stock_threshold, category_id, weight, variants_json, images_json, videos_json,
        ingredients, usage_instructions, benefits_json, specifications_json, rating_avg, review_count,
        seo_title, seo_description, related_ids_json,
        is_featured, is_best_seller, is_new_arrival, is_special_offer, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 1, 1, 1, ?)
    `).run(
      "prod_shilajit_4in1_wellness_combo",
      "Himalayan Wellness 4-in-1 Combo (Shilajit, Saffron, Dry Fruits & Sea Buckthorn)",
      "himalayan-shilajit-4-in-1-wellness-combo",
      "Complete 4-piece daily vitality bundle: Pure Shilajit Resin (20g), Pampore Mongra Saffron (2g), Kashmiri Mixed Dry Fruits (250g) & Sea Buckthorn Juice (500ml).",
      "Designed as a complete morning-to-evening Himalayan wellness ritual, this curated 4-in-1 bundle unites our flagship NABL lab-tested botanicals at a flat ₹2,500 combo price (₹1,499 savings off individual retail value). Includes sun-purified Ladakh Shilajit resin (>72% fulvic acid), GI-tagged Grade-A1 Pampore Mongra saffron strands, orchard-fresh Kashmiri mixed dry fruits (Mamra almonds, snow-white Kagzi walnuts, mountain figs & pistachios), and cold-extracted wild Ladakh Sea Buckthorn juice with zero added sugar.",
      mrp,
      price,
      discount,
      "KA-CMB-2500",
      42,
      8,
      "cat_shilajit",
      "4-Piece Curated Box (772g + 500ml)",
      JSON.stringify([
        {
          label: "Complete 4-in-1 Wellness Combo Box",
          weight: "Shilajit 20g + Saffron 2g + Dry Fruits 250g + Juice 500ml",
          mrp: 3999,
          sellingPrice: 2500,
          sku: "KA-CMB-2500",
          stock: 42
        }
      ]),
      JSON.stringify([
        "/src/assets/images/wellness_combo_box_hero_1796053809566.jpg",
        "/src/assets/images/shilajit_4product_combo_1796051069077.jpg",
        "/assets/aistudio/file_00000000c5588208b02cce5a84f9af0c_f13fb1c5.png",
        "/src/assets/images/cat_saffron_1795009090608.jpg",
        "/src/assets/images/wellness_mixed_dry_fruits_1796053809942.jpg",
        "/src/assets/images/wellness_seabuckthorn_juice_1796053809920.jpg"
      ]),
      JSON.stringify([]),
      "1) Pure Himalayan Shilajit Resin (20g, >72% Fulvic Acid) · 2) Pampore GI-Tagged Mongra Saffron (2g, ISO-3632 Grade-A1) · 3) Kashmiri Mixed Dry Fruits (250g: Mamra Almonds, Snow-White Walnuts, Figs & Pistachios) · 4) Wild Ladakh Sea Buckthorn Juice (500ml Cold-Pressed, Zero Added Sugar)",
      "Morning: Mix 25ml Sea Buckthorn Juice in water, or dissolve a pea-sized portion (250mg) of Shilajit resin in lukewarm water/milk alongside 5 soaked almonds & walnuts. Evening: Steep 2–3 Mongra saffron strands in warm milk before rest.",
      JSON.stringify([
        "Complete Vitality & Stamina: Sun-purified Himalayan Shilajit fuels mitochondrial ATP, physical endurance, and post-work recovery.",
        "Immunity & Vitamin C Shield: Cold-pressed Ladakh Sea Buckthorn Juice supplies plant Omega 3, 6, 7, 9 and natural bioflavonoids.",
        "Mood, Glow & Restorative Sleep: GI-tagged Mongra saffron delivers natural crocin and safranal antioxidants.",
        "Clean Brain & Heart Nutrition: Unbleached Kashmiri Mamra almonds, Kagzi walnuts, figs & pistachios provide clean plant fats and fiber.",
        "Flat ₹1,499 Bundle Savings: Priced at ₹2,500 inclusive of pan-India express insured shipping."
      ]),
      JSON.stringify([
        { key: "Bundle Items", value: "Shilajit 20g + Saffron 2g + Mixed Dry Fruits 250g + Sea Buckthorn Juice 500ml" },
        { key: "Retail Value vs Combo", value: "₹3,999 MRP · ₹2,500 Combo Price (Save ₹1,499)" },
        { key: "Lab Certification", value: "NABL Heavy-Metal Tested & ISO-3632 Saffron Certified" },
        { key: "Origin", value: "Ladakh (16,000 ft) & Pampore, Kashmir" }
      ]),
      4.9,
      54,
      "Himalayan 4-in-1 Wellness Combo (Shilajit, Saffron, Dry Fruits & Sea Buckthorn) | ₹2,500",
      "Shop Kashmir Ayurveda's curated 4-in-1 Wellness Combo of Shilajit, Mongra Saffron, Mixed Dry Fruits, and Sea Buckthorn Juice for ₹2,500.",
      JSON.stringify(["prod_himalayan_shilajit", "prod_mongra_saffron", "prod_sea_buckthorn_juice", "prod_mamra_almonds"]),
      now
    );
  }

  const updates = [
    {
      id: "prod_kashmiri_kehwa_sugarfree",
      prependImages: [kehwaRealPhoto1],
      addImages: [kehwaRealPhoto2, kehwaRealPhoto3, kehwaRealPhoto4, kehwaStudioFront, kehwaCleanPack, kehwaLidLifestyle],
      addVideos: [],
    },
    {
      id: "prod_kashmiri_kehwa_immunity_duo",
      prependImages: [],
      addImages: [kehwaRealPhoto1, kehwaRealPhoto2],
      addVideos: [],
    },
    {
      id: "prod_royal_kahwa",
      prependImages: [],
      addImages: [kehwaStudioFront, kehwaCleanPack],
      addVideos: [],
    },
    {
      id: "prod_mongra_saffron",
      prependImages: [],
      addImages: [],
      addVideos: [saffronPickingVideo, saffronSievingVideo],
    },
    {
      id: "prod_saffron_ritual_box",
      prependImages: [],
      addImages: [],
      addVideos: [saffronSievingVideo],
    },
    {
      id: "prod_himalayan_shilajit",
      replaceImages: [
        "/assets/aistudio/file_00000000c5588208b02cce5a84f9af0c_f13fb1c5.png",
        "/assets/aistudio/IMG-20261112-WA0031_f3577d2e.jpg",
        "/assets/aistudio/IMG-20260803-WA0032_c49b103d.jpg",
        shilajitBatchPhoto
      ],
      addVideos: [],
    },
    {
      id: "prod_badam_almond_oil",
      replaceImages: [
        "/src/assets/images/sweet_almond_oil_studio_1796992678636.jpg",
        "/assets/aistudio/file_000000009408820ba34386a1cb7e76f1_12e4b92e.png",
        almondPhoto
      ],
      addVideos: [],
    },
    {
      id: "prod_akhrot_walnut_oil",
      replaceImages: [
        "/assets/aistudio/file_000000005c68820790cd7c6f3ab42848_04615ed9.png",
        walnutPhoto
      ],
      addVideos: [],
    },
    {
      id: "prod_lavender_essential_oil",
      replaceImages: [
        "/src/assets/images/lavender_oil_studio_1796992677612.jpg",
        "/assets/aistudio/file_00000000a47482119c5b4f81615f6045_e6108853.png",
        lavenderOrchardPhoto
      ],
      addVideos: [],
    },
    {
      id: "prod_acacia_honey",
      replaceImages: [
        "/src/assets/images/acacia_honey_jar_studio_1796992678801.jpg",
        "/assets/aistudio/file_00000000242482119bb1adca83825f5d_5a409f81.png",
        "/assets/aistudio/file_00000000269c821197631d0deb3c386b_1d710ea2.png"
      ],
      addVideos: [],
    },
    {
      id: "prod_saffron_face_wash",
      replaceImages: [
        "/assets/aistudio/1793285620929_ce2a9222.png"
      ],
      addVideos: [],
    },
    {
      id: "prod_kashmiri_rose_water",
      replaceImages: [
        "/src/assets/images/rose_water_bottle_studio_1796992679078.jpg",
        "/src/assets/images/rose_water_box_studio_1796992678654.jpg",
        "/assets/aistudio/file_00000000285c8210ae2426bc7d16ddb6_95c0df9f.png",
        "/assets/aistudio/file_0000000073648210a43548950e4ffba6_d1873a23.png"
      ],
      addVideos: [],
    },
    {
      id: "prod_pure_cow_ghee",
      replaceImages: [
        "/assets/aistudio/file_00000000b56482119e3c4a9a2f453a7f_a6a105da.png",
        "/assets/aistudio/file_00000000898c821186c6c2e6f2b6014a_12b40562.png"
      ],
      addVideos: [],
    },
    {
      id: "prod_kashmiri_apple_chips",
      replaceImages: [
        "/assets/aistudio/file_000000009f2881fa8e39a8e132f9c001_850649f1.png",
        "/src/assets/images/apple_chips_tin_studio_1796992681139.jpg",
        "/assets/aistudio/file_00000000587c820b9f816bf659bf1168_1d3c173f.png"
      ],
      addVideos: [],
    },
    {
      id: "prod_mamra_almonds",
      prependImages: [],
      addImages: [almondPhoto, lavenderOrchardPhoto],
      addVideos: [almondTreeVideo],
    },
    {
      id: "prod_almond_saffron_oil",
      prependImages: [],
      addImages: [almondPhoto],
      addVideos: [],
    },
    {
      id: "prod_ashwagandha_root",
      prependImages: [],
      addImages: [lavenderOrchardPhoto],
      addVideos: [],
    },
    {
      id: "prod_snow_walnuts",
      prependImages: [],
      addImages: [walnutPhoto],
      addVideos: [],
    },
    {
      id: "prod_ladakh_dried_seabuckthorn",
      prependImages: [driedSeaBuckthornPhoto],
      addImages: [seaBuckthornJuicePhoto],
      addVideos: [],
    },
    {
      id: "prod_sea_buckthorn_elixir",
      prependImages: [],
      addImages: [seaBuckthornJuicePhoto, driedSeaBuckthornPhoto],
      addVideos: [],
    },
  ];

  const selectStmt = db.prepare("SELECT images_json, videos_json FROM products WHERE id = ?");
  const updateStmt = db.prepare("UPDATE products SET images_json = ?, videos_json = ? WHERE id = ?");

  for (const u of updates) {
    const row = selectStmt.get(u.id);
    if (!row) continue;
    let imgs = [];
    let vids = [];
    try {
      imgs = JSON.parse(row.images_json || "[]");
    } catch {
      imgs = [];
    }
    try {
      vids = JSON.parse(row.videos_json || "[]");
    } catch {
      vids = [];
    }
    let changed = false;
    if (Array.isArray(u.replaceImages) && u.replaceImages.length > 0) {
      if (JSON.stringify(imgs) !== JSON.stringify(u.replaceImages)) {
        imgs = [...u.replaceImages];
        changed = true;
      }
    } else {
      for (const img of [...(u.prependImages || [])].reverse()) {
        if (imgs[0] !== img) {
          imgs = imgs.filter((x) => x !== img);
          imgs.unshift(img);
          changed = true;
        }
      }
      for (const img of u.addImages || []) {
        if (!imgs.includes(img)) {
          imgs.push(img);
          changed = true;
        }
      }
    }
    for (const vid of u.addVideos || []) {
      if (!vids.includes(vid)) {
        vids.push(vid);
        changed = true;
      }
    }
    if (vids.includes(removedWalnutVideo)) {
      vids = vids.filter((v) => v !== removedWalnutVideo);
      changed = true;
    }
    if (changed) {
      updateStmt.run(JSON.stringify(imgs), JSON.stringify(vids), u.id);
    }
  }
  db.prepare("UPDATE products SET is_featured = 1, is_best_seller = 1, is_new_arrival = 1 WHERE id = ?").run("prod_acacia_honey");

  const benefitsCatalog = {
    prod_royal_kahwa: [
      "Aids Smooth Digestion: Green cardamom, cinnamon, and cloves relieve bloating after rich meals.",
      "Boosts Metabolism & Immunity: Whole-leaf green tea catechins and Pampore saffron support natural defense.",
      "Warming Winter Comfort: Traditional Kashmiri samovar blend gently warms the body and clears sinuses.",
      "Stress Relief & Focus: Natural L-theanine paired with saffron crocin calms fatigue and lifts mood.",
      "Antioxidant Protection: Rich in natural polyphenols that fight oxidative stress and support healthy skin."
    ],
    prod_mongra_saffron: [
      "Mood & Emotional Balance: Rich in natural crocin and safranal known to lift mood and reduce stress.",
      "Radiant Skin & Glow: Potent antioxidants support clear, luminous complexion from within.",
      "Supports Memory & Eye Health: Crocin carotenoids help protect cellular vitality and focus.",
      "Restorative Sleep & Vitality: A warm saffron-milk nightcap promotes calm restfulness."
    ],
    prod_himalayan_shilajit: [
      "Stamina & Physical Endurance: >72% fulvic acid enhances cellular ATP energy production.",
      "Muscle Recovery & Strength: 84+ ionic trace minerals support post-workout recovery and vitality.",
      "Cognitive Clarity & Focus: Traditional Rasayana rejuvenator for sharper daily concentration.",
      "Pure Triphala Shodhana: NABL heavy-metal tested resin purified safely in spring water."
    ],
    prod_white_sulai_honey: [
      "Natural Throat & Cough Soother: Unheated wild Sulai honey calms seasonal throat irritation.",
      "Live Enzymes & Prebiotics: Raw, unfiltered nectar supports gut flora and gentle digestion.",
      "Clean Energy Alternative: Replaces refined white sugar in Kehwa, warm water, and daily meals."
    ],
    prod_sea_buckthorn_juice: [
      "Rare Plant Omega-7 & 3-6-9: Supports cellular skin hydration, gut lining, and cardiovascular wellness.",
      "High Natural Vitamin C: Wild Ladakh berries bolster seasonal immunity and antioxidant defense.",
      "Zero Added Sugar or Color: 100% pure cold-extracted berry juice suitable for clean daily nutrition."
    ],
    prod_sea_buckthorn_elixir: [
      "Rich in Omega 3, 6, 7 & 9: Nourishes skin elasticity, mucosal membranes, and heart health.",
      "Immunity & Antioxidant Boost: Wild-harvested Leh-Ladakh pulp packed with natural carotenoids."
    ],
    prod_ladakh_dried_seabuckthorn: [
      "Whole Solar-Dried Nutrition: Retains natural Vitamin C, fiber, and plant Omega-7 fatty acids.",
      "Versatile Wellness Infusion: Steep as a tangy immunity tea or blend into daily smoothies."
    ],
    prod_mamra_almonds: [
      "Brain & Nerve Nourishment: ~50% natural almond oil content supports memory and cognitive health.",
      "Heart-Healthy Monounsaturated Fats: Unbleached heirloom Pulwama kernels rich in Vitamin E."
    ],
    prod_snow_walnuts: [
      "Plant-Based Omega-3 Powerhouse: Supports brain function, memory, and cardiovascular health.",
      "Fresh Hand-Cracked Kernels: Zero chemical bleaching for clean crunch and natural sweetness."
    ],
    prod_almond_saffron_oil: [
      "Deep Overnight Glow: Pampore Mongra saffron and wood-pressed Badam Rogan brighten dull skin.",
      "Non-Comedogenic Hydration: Cold-pressed below 35°C to lock in natural Vitamin E and fatty acids."
    ],
    prod_ashwagandha_root: [
      "Stress & Cortisol Balance: Whole-root Himalayan Withania somnifera supports calm resilience.",
      "Restorative Evening Sleep: Paired with alpine chamomile flowers for deeper night rest."
    ],
    prod_acacia_honey: [
      "Low-Glycemic Floral Sweetness: Light, crystal-clear nectar stays fluid and gentle on digestion.",
      "Pairs Effortlessly with Tea: Delicate blossom profile complements Sugar-Free Kashmiri Kehwa."
    ],
    prod_kumkumadi_oil: [
      "Vata-Pacifying Daily Abhyanga: Deeply warms joints and hydrates dry winter skin.",
      "Earthy Himalayan Aroma: Deodar cedarwood, ashwagandha, and saffron ground the senses."
    ],
    prod_saffron_ritual_box: [
      "Complete 3-Step Kashmiri Wellness Ritual: Pairs GI-tagged Saffron, Royal Kahwa, and Raw Sulai Honey.",
      "Antioxidant Immunity & Digestion Trio: Ideal festive or corporate gift celebrating Pampore harvests."
    ]
  };

  const selectBenStmt = db.prepare("SELECT benefits_json FROM products WHERE id = ?");
  const updateBenStmt = db.prepare("UPDATE products SET benefits_json = ? WHERE id = ?");
  for (const [pid, benList] of Object.entries(benefitsCatalog)) {
    const row = selectBenStmt.get(pid);
    if (!row) continue;
    let existing = [];
    try {
      existing = JSON.parse(row.benefits_json || "[]");
    } catch {
      existing = [];
    }
    if (!Array.isArray(existing) || existing.length === 0) {
      updateBenStmt.run(JSON.stringify(benList), pid);
    }
  }

  const seedReviewsByProduct = {
    prod_mongra_saffron: [
      {
        id: "rev_01",
        name: "Meera Kapoor · New Delhi",
        rating: 5,
        title: "Unmistakable Pampore aroma within seconds",
        comment: "Just three strands turned warm milk deep golden-amber within ten minutes. No broken yellow tips at all—clearly genuine Grade-A1 Mongra.",
        daysAgo: 3
      },
      {
        id: "rev_mongra_02",
        name: "Siddharth Rao · Bengaluru",
        rating: 5,
        title: "Dense crimson stigmas and verified ISO potency",
        comment: "Used it both in evening saffron milk and festive biryani. The floral honey-like aroma fills the kitchen immediately.",
        daysAgo: 8
      },
      {
        id: "rev_mongra_03",
        name: "Priya Nambiar · Kochi",
        rating: 4,
        title: "Glass apothecary jar preserves freshness well",
        comment: "Packed neatly in thick tinted glass with batch harvest details. A small pinch goes a very long way.",
        daysAgo: 15
      }
    ],
    prod_himalayan_shilajit: [
      {
        id: "rev_02",
        name: "Dr. Vikramjit Singh · Chandigarh",
        rating: 5,
        title: "Clean lab profile and authentic resin consistency",
        comment: "Dissolves cleanly in lukewarm water with zero grit or synthetic smell. The Triphala purification makes a noticeable difference in daily energy.",
        daysAgo: 2
      },
      {
        id: "rev_shilajit_02",
        name: "Karanveer Mehta · Mumbai",
        rating: 5,
        title: "Steady morning focus without caffeine crash",
        comment: "Taking a pea-sized drop in warm water before my morning walk has improved my stamina and afternoon focus considerably.",
        daysAgo: 9
      },
      {
        id: "rev_shilajit_03",
        name: "Anirudh Joshi · Pune",
        rating: 4,
        title: "Genuine resin texture with copper spoon included",
        comment: "Thick, glossy resin that softens nicely with warmth and dissolves completely without residue.",
        daysAgo: 16
      }
    ],
    prod_white_sulai_honey: [
      {
        id: "rev_03",
        name: "Ananya Deshmukh · Pune",
        rating: 5,
        title: "Creamy floral texture unlike store honey",
        comment: "We replaced refined sugar in our morning Kahwa with White Sulai honey. Delicate herbal notes and gently crystallized exactly like raw honey should.",
        daysAgo: 4
      },
      {
        id: "rev_sulai_02",
        name: "Nikhil Sharma · Jaipur",
        rating: 5,
        title: "Smooth, naturally thick & great for throat care",
        comment: "Mild floral sweetness with zero overpowering syrup taste. My whole family takes a spoonful with warm water every winter morning.",
        daysAgo: 11
      }
    ],
    prod_mamra_almonds: [
      {
        id: "rev_mamra_01",
        name: "Dr. Aditi Kulkarni · Mumbai",
        rating: 5,
        title: "Rich natural oil when soaked overnight",
        comment: "These genuine Kashmiri Mamra kernels are noticeably sweeter and higher in natural oil than standard California almonds. Easy to peel after soaking.",
        daysAgo: 5
      },
      {
        id: "rev_mamra_02",
        name: "Harshvardhan Patel · Ahmedabad",
        rating: 5,
        title: "Crisp, fresh harvest with zero bitter nuts",
        comment: "Every single kernel in the 500g jar tasted fresh and crunchy. Great daily brain and energy snack for children and elders alike.",
        daysAgo: 10
      }
    ],
    prod_kashmiri_kehwa_sugarfree: [
      {
        id: "rev_kehwa_sf_01",
        name: "Dr. Farhana Qureshi · Srinagar",
        rating: 5,
        title: "Authentic samovar aroma without any sugar",
        comment: "Finally a pure Sugar-Free Kashmiri Kehwa with real saffron strands and whole cardamom. My parents are diabetic and enjoy a warm cup every evening with zero sugar spikes.",
        daysAgo: 4
      },
      {
        id: "rev_kehwa_sf_02",
        name: "Raghavendra Nair · Bengaluru",
        rating: 5,
        title: "Collector tin keeps the spices super fresh",
        comment: "The 100g metal tin looks gorgeous on the kitchen counter and seals tightly. Great post-lunch digestive tea — cinnamon and green tea balance nicely without bitterness.",
        daysAgo: 9
      },
      {
        id: "rev_kehwa_sf_03",
        name: "Shalini Verma · Jaipur",
        rating: 4,
        title: "Refreshing winter cup with crushed almonds",
        comment: "Brews in 3 minutes into a soothing golden infusion. Very calming after a long workday.",
        daysAgo: 14
      }
    ],
    prod_royal_kahwa: [
      {
        id: "rev_royal_kahwa_01",
        name: "Meenakshi Iyer · Chennai",
        rating: 5,
        title: "Rich saffron & rose notes",
        comment: "Paired with a spoon of White Sulai honey, this tastes just like the kahwa served on Dal Lake shikaras.",
        daysAgo: 6
      },
      {
        id: "rev_royal_kahwa_02",
        name: "Kabir Malhotra · Gurugram",
        rating: 5,
        title: "Replaced our evening masala chai",
        comment: "Light on the stomach, aromatic cardamom & cinnamon finish, and genuinely helps with digestion.",
        daysAgo: 12
      }
    ],
    prod_kashmiri_kehwa_immunity_duo: [
      {
        id: "rev_kehwa_duo_01",
        name: "Neha Kulkarni · Pune",
        rating: 5,
        title: "Perfect wellness gift set",
        comment: "Bought the Sugar-Free Kehwa Tin + Raw Sulai Honey combo for my in-laws. Both came securely packed and taste ultra fresh.",
        daysAgo: 5
      },
      {
        id: "rev_kehwa_duo_02",
        name: "Vivek Chatterjee · Kolkata",
        rating: 5,
        title: "Ideal morning immunity pairing",
        comment: "Drizzling raw Sulai honey into the saffron kehwa after it cools slightly has become our daily monsoon & winter ritual.",
        daysAgo: 13
      }
    ],
    prod_sea_buckthorn_juice: [
      {
        id: "rev_sbj_01",
        name: "Arjun Dev · Chandigarh",
        rating: 5,
        title: "Tangy, pure, and zero added sugar",
        comment: "You can taste the wild Ladakh berry tartness immediately. Taking 25ml every morning in water has made a noticeable difference in skin hydration and energy.",
        daysAgo: 7
      },
      {
        id: "rev_sbj_02",
        name: "Ritu Khanna · New Delhi",
        rating: 5,
        title: "Fresh Leh harvest quality in dark glass bottle",
        comment: "Very concentrated cold-pressed pulp—a little diluted in lukewarm water gives a refreshing citrusy immunity shot every morning.",
        daysAgo: 14
      }
    ],
    prod_sea_buckthorn_elixir: [
      {
        id: "rev_sbe_01",
        name: "Sonalika Bose · Kolkata",
        rating: 5,
        title: "Noticeable boost in skin radiance & recovery",
        comment: "High in natural Vitamin C and Omega-7 without any artificial sweetness. Tastes clean and sharp when mixed with morning water.",
        daysAgo: 6
      },
      {
        id: "rev_sbe_02",
        name: "Manish Tiwari · Lucknow",
        rating: 4,
        title: "Pure high-altitude pulp, great packaging",
        comment: "Arrived tightly cushioned in bubble wrap with zero leakage. Very refreshing daily antioxidant tonic.",
        daysAgo: 15
      }
    ],
    prod_ladakh_dried_seabuckthorn: [
      {
        id: "rev_lds_01",
        name: "Tenzin Wangchuk · Leh",
        rating: 5,
        title: "Clean sun-dried whole Leh berries",
        comment: "Whole tangy berries with zero dust or stems. We steep a teaspoon in hot herbal tea or soak overnight for smoothies.",
        daysAgo: 5
      },
      {
        id: "rev_lds_02",
        name: "Pooja Sood · Shimla",
        rating: 5,
        title: "Bright natural tartness and long shelf life",
        comment: "Adds an instant Vitamin-C lift to our evening kahwa and warm herbal infusions.",
        daysAgo: 11
      }
    ],
    prod_ashwagandha_root: [
      {
        id: "rev_ash_01",
        name: "Gaurav Bansal · Noida",
        rating: 5,
        title: "Finely stone-ground and deeply calming",
        comment: "Half a teaspoon in warm milk with saffron before sleep has really improved my rest quality after stressful workdays.",
        daysAgo: 4
      },
      {
        id: "rev_ash_02",
        name: "Deepika Menon · Hyderabad",
        rating: 4,
        title: "Earthy pure root churna without fillers",
        comment: "Clean aroma and very smooth texture that blends easily into warm almond milk.",
        daysAgo: 10
      }
    ],
    prod_almond_saffron_oil: [
      {
        id: "rev_aso_01",
        name: "Aishwarya Reddy · Hyderabad",
        rating: 5,
        title: "Deeply nourishing wood-pressed facial & scalp oil",
        comment: "Absorbs quickly without feeling sticky. Using two drops at night leaves skin soft and luminous by morning.",
        daysAgo: 3
      },
      {
        id: "rev_aso_02",
        name: "Nandini Sen · Kolkata",
        rating: 5,
        title: "Genuine nutty cold-pressed aroma",
        comment: "Wonderful for winter dryness and gentle baby massage too. Zero artificial fragrance.",
        daysAgo: 12
      }
    ],
    prod_snow_walnuts: [
      {
        id: "rev_wal_01",
        name: "Rajeshwar Singh · Dehradun",
        rating: 5,
        title: "Light-colored milky halves with zero bitterness",
        comment: "Vacuum-sealed crisp Kashmiri walnut halves that taste creamy right out of the pack. Best harvest quality I have ordered online.",
        daysAgo: 6
      },
      {
        id: "rev_wal_02",
        name: "Shruti Agarwal · Surat",
        rating: 4,
        title: "Fresh, oily and crunchy kernels",
        comment: "Cleanly sorted halves with minimal broken pieces. Great for daily morning nutrition.",
        daysAgo: 13
      }
    ],
    prod_acacia_honey: [
      {
        id: "rev_aca_01",
        name: "Farid Ahmad · Srinagar",
        rating: 5,
        title: "Crystal clear liquid honey that stays runny",
        comment: "Delicate light sweetness that pairs wonderfully with green tea and oats without overpowering flavors.",
        daysAgo: 7
      },
      {
        id: "rev_aca_02",
        name: "Lavanya Krishnan · Coimbatore",
        rating: 5,
        title: "Tested pure and light on digestion",
        comment: "Clean glass jar packaging and genuinely raw flavor. My kids love it drizzled over morning fruit.",
        daysAgo: 16
      }
    ],
    prod_kumkumadi_oil: [
      {
        id: "rev_kum_01",
        name: "Vaishali Deshpande · Nagpur",
        rating: 5,
        title: "Noticeable evening glow within two weeks",
        comment: "Two drops pressed gently over damp skin at bedtime feel luxurious and balanced. You can smell real Pampore saffron and sandalwood.",
        daysAgo: 4
      },
      {
        id: "rev_kum_02",
        name: "Ishita Roy · Mumbai",
        rating: 5,
        title: "Gentle, non-comedogenic Ayurvedic elixir",
        comment: "Calm herbal formula that brightens dull patches without clogging pores.",
        daysAgo: 11
      }
    ],
    prod_saffron_ritual_box: [
      {
        id: "rev_box_01",
        name: "Devika Malhotra · New Delhi",
        rating: 5,
        title: "Thoughtful luxury gifting box from Kashmir",
        comment: "Sent three boxes to family elders for Diwali. The saffron, kahwa, and sulai honey inside look and taste extraordinary.",
        daysAgo: 5
      },
      {
        id: "rev_box_02",
        name: "Pranav Joshi · Bengaluru",
        rating: 5,
        title: "Immaculate presentation and pure contents",
        comment: "Well-cushioned transit box and authentic Pampore batch labels on every jar inside.",
        daysAgo: 14
      }
    ],
    prod_shilajit_4in1_wellness_combo: [
      {
        id: "rev_combo4_01",
        name: "Dr. Sameer Bhat · Jammu",
        rating: 5,
        title: "Complete daily vitality & immunity ritual at great value",
        comment: "Having Shilajit resin, Grade-A1 Mongra saffron, dry fruits, and Sea Buckthorn juice together makes morning & evening wellness effortless.",
        daysAgo: 2
      },
      {
        id: "rev_combo4_02",
        name: "Rohit Verma · Indore",
        rating: 5,
        title: "Best ₹2,500 wellness bundle on the store",
        comment: "Each full-size item inside is sealed cleanly with its own batch code. Huge value compared to buying each separately.",
        daysAgo: 7
      },
      {
        id: "rev_combo4_03",
        name: "Swati Kapoor · Chandigarh",
        rating: 4,
        title: "Superb packaging and genuine Himalayan ingredients",
        comment: "Bought for my parents' daily energy and immunity routine. Arrived in 3 days with glass bottles completely intact.",
        daysAgo: 12
      }
    ],
    prod_badam_almond_oil: [
      {
        id: "rev_badam_01",
        name: "Dr. Aparna Kulkarni · Pune",
        rating: 5,
        title: "Pure wood-pressed Badam Rogan aroma & fast absorption",
        comment: "Unlike refined almond oils, you can smell authentic Kashmiri Mamra almonds right away. Ideal for infant massage, under-eye nourishment, and warm milk drops.",
        daysAgo: 3
      },
      {
        id: "rev_badam_02",
        name: "Harshita Arora · New Delhi",
        rating: 5,
        title: "Zero mineral oil — leaves skin velvety soft",
        comment: "Two drops pressed on damp skin at night cleared winter flakiness within a week. Thick amber bottle protects freshness.",
        daysAgo: 9
      }
    ],
    prod_akhrot_walnut_oil: [
      {
        id: "rev_akhrot_01",
        name: "Raghavendra Menon · Kochi",
        rating: 5,
        title: "Genuine Kagzi walnut oil for scalp & joint massage",
        comment: "Lightweight yet deeply warming. Weekly warm Akhrot Tel champi noticeably reduced winter dryness and brittle hair ends.",
        daysAgo: 4
      },
      {
        id: "rev_akhrot_02",
        name: "Shweta Deshmukh · Nagpur",
        rating: 5,
        title: "Rich nutty scent and authentic cold-pressed clarity",
        comment: "Pure golden walnut oil with no synthetic fragrance. Works equally well for hair roots and dry winter elbows.",
        daysAgo: 11
      }
    ],
    prod_khubani_apricot_oil: [
      {
        id: "rev_khubani_01",
        name: "Neha Malhotra · Chandigarh",
        rating: 5,
        title: "Feather-light Himalayan apricot oil that absorbs instantly",
        comment: "Authentic Ladakh/Kashmir Chulli oil texture—non-greasy glow serum feel for daytime hydration and soothing stiff knees.",
        daysAgo: 2
      },
      {
        id: "rev_khubani_02",
        name: "Tsering Dolkar · Leh",
        rating: 5,
        title: "Just like traditional mountain cold-pressed Khubani tel",
        comment: "Pure golden oil with a subtle marzipan-kernel aroma. Leaves skin supple in harsh dry weather.",
        daysAgo: 8
      }
    ],
    prod_lavender_essential_oil: [
      {
        id: "rev_lavoil_01",
        name: "Meenakshi Nair · Bengaluru",
        rating: 5,
        title: "Authentic Pampore lavender — deeply calming at bedtime",
        comment: "Just two drops on the pillowcase or mixed into sweet almond oil relaxes tension within minutes. Clean floral note with zero synthetic sharpness.",
        daysAgo: 3
      },
      {
        id: "rev_lavoil_02",
        name: "Ankit Chawla · Mumbai",
        rating: 5,
        title: "Pure steam-distilled essential oil for diffuser & scalp",
        comment: "Undiluted Kashmiri Lavandula angustifolia quality. Diluted 2 drops in coconut oil for dandruff-prone scalp and saw calm relief.",
        daysAgo: 10
      }
    ],
    prod_lavender_buds: [
      {
        id: "rev_lavbud_01",
        name: "kavita Subramanian · Chennai",
        rating: 5,
        title: "Vibrant purple whole buds with fresh valley fragrance",
        comment: "Steeping half a teaspoon of these Kashmiri lavender buds in warm chamomile or green tea before sleep smells heavenly.",
        daysAgo: 4
      },
      {
        id: "rev_lavbud_02",
        name: "Zoya Khan · Srinagar",
        rating: 5,
        title: "Clean culinary-grade buds, zero twigs or dust",
        comment: "Used them both for evening calming tisane and linen wardrobe sachets. Sealed nicely in glass to keep the essential oils intact.",
        daysAgo: 9
      }
    ],
    prod_pampore_lacha_saffron: [
      {
        id: "rev_lacha_01",
        name: "Suhail Ahmad Mir · Srinagar",
        rating: 5,
        title: "True uncut Gundbal Lacha saffron with rich culinary aroma",
        comment: "Long whole crimson strands with natural golden style tips—exactly what Kashmiri families use in wazwan, yakhni, biryani, and daily kehwa.",
        daysAgo: 3
      },
      {
        id: "rev_lacha_02",
        name: "Radhika Nair · Bengaluru",
        rating: 5,
        title: "Great value 5g kitchen tin for festive cooking & milk",
        comment: "A pinch steeped in warm milk colors the whole kheer golden yellow with unmistakable floral sweetness.",
        daysAgo: 9
      }
    ],
    prod_royal_reserve_mongra_saffron: [
      {
        id: "rev_rreserve_01",
        name: "Vikramaditya Singhania · Jaipur",
        rating: 5,
        title: "Extra-bold crimson filaments in a stunning gold collector tin",
        comment: "Bought the 5g Heritage Reserve tin for family gifting and puja. Thick deep ruby threads and intense safranal fragrance right when opened.",
        daysAgo: 2
      },
      {
        id: "rev_rreserve_02",
        name: "Dr. Nandini Chatterjee · Kolkata",
        rating: 5,
        title: "Tested in water — textbook slow golden release",
        comment: "Verified at home: strands stayed rich crimson for 20+ minutes while tinting warm water luminous amber-gold.",
        daysAgo: 7
      }
    ],
    prod_maternal_kesar_wellness: [
      {
        id: "rev_matkesar_01",
        name: "Dr. Pooja Deshmukh · Pune",
        rating: 5,
        title: "Peace-of-mind purity with handy brass dosing spoon",
        comment: "Recommended to expecting family members who wanted clean, pesticide-free Pampore kesar. The brass spoon measures 3–4 strands cleanly without waste.",
        daysAgo: 4
      },
      {
        id: "rev_matkesar_02",
        name: "Aarti Sharma · Gurugram",
        rating: 5,
        title: "Delicious in warm almond milk every evening",
        comment: "Zero bitterness or artificial dye—turns bedtime badam milk naturally fragrant and soothing.",
        daysAgo: 10
      }
    ],
    prod_kashmiri_rose_water: [
      {
        id: "rev_rsw_01",
        name: "Ankita Sharma · New Delhi",
        rating: 5,
        title: "Soothing pure Kashmiri rose mist without synthetic perfume",
        comment: "Fine gentle spray that instantly cools and refreshes skin after sun exposure. Smells like fresh morning Damask rose petals.",
        daysAgo: 2
      },
      {
        id: "rev_rsw_02",
        name: "Roshni Nair · Kochi",
        rating: 5,
        title: "Clean Ayurvedic toner for daily face packs",
        comment: "Mixed with sandalwood powder and used daily as an evening facial mist. Non-sticky and super gentle on sensitive skin.",
        daysAgo: 6
      }
    ],
    prod_saffron_face_wash: [
      {
        id: "rev_sfw_01",
        name: "Neha Kapoor · Gurugram",
        rating: 5,
        title: "Leaves skin bright and hydrated without tightness",
        comment: "Love the gentle golden saffron gel lather—cleanses sunscreen cleanly while leaving skin soft and radiant.",
        daysAgo: 3
      },
      {
        id: "rev_sfw_02",
        name: "Sana Parvez · Srinagar",
        rating: 5,
        title: "Mild Kashmiri saffron fragrance & generous 200ml pump",
        comment: "A single pump gives a soft soothing wash every morning and night without drying winter cheeks.",
        daysAgo: 8
      }
    ],
    prod_pure_cow_ghee: [
      {
        id: "rev_ghe_01",
        name: "Dr. Rajeev Malhotra · Chandigarh",
        rating: 5,
        title: "Rich granular danedar texture & nostalgic homemade aroma",
        comment: "You can tell immediately this is slow-churned pure cow ghee—sweet nutty aroma in warm dal, rotis, and morning Ayurveda routines.",
        daysAgo: 2
      },
      {
        id: "rev_ghe_02",
        name: "Priyanka Joshi · Pune",
        rating: 5,
        title: "Clean 500g jar with authentic golden color",
        comment: "Melts cleanly in hot khichdi and stays naturally granular at room temperature. Will definitely reorder.",
        daysAgo: 5
      }
    ],
    prod_kashmiri_apple_chips: [
      {
        id: "rev_apl_01",
        name: "Megha Verma · Bengaluru",
        rating: 5,
        title: "Crispy, naturally sweet & zero added sugar",
        comment: "My kids finished the 50g jar in two days! Clean dehydrated Kashmiri apple slices with authentic orchard crunch and tang.",
        daysAgo: 2
      },
      {
        id: "rev_apl_02",
        name: "Vikram Sethi · Mumbai",
        rating: 5,
        title: "Healthy tea-time snack packed in an airtight jar",
        comment: "Way better than fried chips—pure dehydrated apple rings with great fiber and zero preservatives.",
        daysAgo: 7
      }
    ]
  };

  // Insert 5 New Authentic Kashmiri Oils & Lavender Botanicals (idempotent across existing DBs)
  const newProductsToEnsure = [
    {
      id: "prod_badam_almond_oil",
      name: "Kashmiri Cold-Pressed Badam Almond Oil (Badam Rogan)",
      slug: "kashmiri-cold-pressed-badam-almond-oil",
      shortDesc: "100% pure wood-pressed Kashmiri Mamra Badam Oil (Badam Rogan) rich in Vitamin E for skin, hair, baby massage & wellness.",
      desc: "Extracted below 35°C in traditional wooden kolhus from oil-rich heirloom Kashmiri Mamra almonds grown in Pulwama orchards, Kashmir Ayurveda Badam Almond Oil (बादाम का तेल / Badam Rogan) retains its full spectrum of Vitamin E, phytosterols, and monounsaturated fatty acids. Unrefined, hexane-free, and free from mineral oil—gentle enough for infant abhyanga massage, overnight under-eye radiance, strong hair roots, and traditional warm-milk consumption.",
      mrp: 690,
      price: 549,
      sku: "KA-BDM-100",
      stock: 56,
      catId: "cat_oils",
      weight: "100ml Amber Glass Bottle",
      variants: [
        { label: "100ml Amber Glass Bottle", weight: "100ml", mrp: 690, sellingPrice: 549, sku: "KA-BDM-100", stock: 56 },
        { label: "200ml Family Value Bottle", weight: "200ml", mrp: 1290, sellingPrice: 990, sku: "KA-BDM-200", stock: 32 }
      ],
      images: [
        "/src/assets/images/sweet_almond_oil_studio_1796992678636.jpg",
        "/assets/aistudio/IMG20250512161041_ed5842ee.jpg"
      ],
      ingredients: "100% Pure Cold Wood-Pressed Kashmiri Mamra Sweet Almond Kernels (Prunus amygdalus dulcis) — Zero Hexane, Zero Mineral Oil",
      usage: "Skin & Hair: Warm 3–5 drops between palms and massage onto damp face, under-eyes, or scalp. Internal Nutrition: Stir 1 teaspoon into lukewarm saffron milk at bedtime.",
      benefits: [
        "100% Pure Wood-Pressed Kashmiri Badam Rogan: Zero mineral oil, paraffin, or chemical bleaching.",
        "Deep Skin Glow & Under-Eye Care: Rich in natural Vitamin E to soften fine lines and lock in moisture.",
        "Gentle Infant & Pregnancy Massage: Food-grade cold-pressed purity safe for sensitive skin.",
        "Nourishes Hair Follicles: Strengthens dry strands and reduces flaky scalp breakage.",
        "Supports Brain & Gut Vitality: Traditional Kashmiri Mamra almond oil for warm evening milk."
      ],
      specs: [
        { key: "Extraction", value: "Cold Wood-Pressed (< 35°C) Kachi Ghani" },
        { key: "Raw Kernel", value: "Pulwama Kashmiri Mamra Almonds" },
        { key: "Purity Grade", value: "Edible & Therapeutic Grade · Unrefined" },
        { key: "Shelf Life", value: "18 Months" }
      ],
      rating: 4.9,
      reviews: 44,
      seoTitle: "Buy Pure Kashmiri Badam Almond Oil (Badam Rogan) Online | Wood-Pressed",
      seoDesc: "Shop 100% pure cold-pressed Kashmiri Mamra Badam Almond Oil (बादाम का तेल / Badam Rogan) for glowing skin, hair growth, baby massage & daily Ayurvedic wellness.",
      related: ["prod_mamra_almonds", "prod_akhrot_walnut_oil", "prod_almond_saffron_oil", "prod_mongra_saffron"]
    },
    {
      id: "prod_akhrot_walnut_oil",
      name: "Kashmiri Cold-Pressed Kagzi Walnut Oil (Akhrot Ka Tel)",
      slug: "kashmiri-cold-pressed-walnut-oil-akhrot-tel",
      shortDesc: "Cold-pressed Anantnag Kagzi walnut kernel oil (अखरोट का तेल) packed with plant Omega-3, biotin & antioxidants.",
      desc: "Pressed slowly in small batches from hand-shelled snow-white Kashmiri Kagzi walnuts harvested in Anantnag and Shopian, Kashmir Ayurveda Pure Walnut Oil (अखरोट का तेल) delivers bioavailable plant Omega-3 (ALA), polyphenols, and natural Vitamin E. Ideal for strengthening hair roots, easing stiff winter joints via warm Abhyanga massage, and restoring elasticity to dry skin.",
      mrp: 790,
      price: 629,
      sku: "KA-AKH-100",
      stock: 45,
      catId: "cat_oils",
      weight: "100ml Amber Glass Bottle",
      variants: [
        { label: "100ml Amber Glass Bottle", weight: "100ml", mrp: 790, sellingPrice: 629, sku: "KA-AKH-100", stock: 45 },
        { label: "200ml Value Bottle", weight: "200ml", mrp: 1450, sellingPrice: 1150, sku: "KA-AKH-200", stock: 24 }
      ],
      images: [
        "/assets/aistudio/file_000000005c68820790cd7c6f3ab42848_04615ed9.png",
        "/assets/aistudio/IMG20260610183908_280cbbcb.jpg"
      ],
      ingredients: "100% Pure Cold-Pressed Kashmiri Kagzi Walnut Kernels (Juglans regia) — Unrefined & Solvent-Free",
      usage: "Warm 1 tablespoon slightly and massage gently into hair roots & scalp or sore joints before bathing. Leave on hair for 45 minutes or overnight.",
      benefits: [
        "Rich in Plant Omega-3 & Vitamin B7 (Biotin): Deeply nourishes hair shafts and reduces seasonal hair fall.",
        "Warming Vata Joint Relief: Soothes stiff knees, shoulders, and winter muscle tension.",
        "Antioxidant Skin Barrier Repair: Protects against environmental dryness and dullness.",
        "Single-Origin Kashmiri Kagzi Harvest: Pressed fresh without solvents or synthetic scents."
      ],
      specs: [
        { key: "Extraction", value: "Cold Wood-Pressed · Unrefined" },
        { key: "Origin", value: "Anantnag & Pulwama, Kashmir" },
        { key: "Key Nutrients", value: "Omega-3 (ALA), Vitamin E & Ellagic Acid" },
        { key: "Shelf Life", value: "18 Months" }
      ],
      rating: 4.8,
      reviews: 29,
      seoTitle: "Buy Pure Kashmiri Walnut Oil (Akhrot Ka Tel) | Omega-3 Cold-Pressed",
      seoDesc: "Shop cold-pressed Kashmiri Kagzi Walnut Oil (अखरोट का तेल) rich in Omega-3 & Vitamin E for strong hair roots, joint massage & deep skin nourishment.",
      related: ["prod_snow_walnuts", "prod_badam_almond_oil", "prod_khubani_apricot_oil"]
    },
    {
      id: "prod_khubani_apricot_oil",
      name: "Himalayan Wild Apricot Kernel Oil (Khubani Ka Tel)",
      slug: "himalayan-wild-apricot-kernel-oil-khubani-tel",
      shortDesc: "Feather-light cold-pressed Ladakh & Kashmir Chulli Apricot Oil (खुबानी का तेल) rich in Vitamin A & E.",
      desc: "Cold-pressed from sun-dried wild Himalayan apricot kernels (locally prized as Chulli / Khubani Tel across Kargil, Leh & Kashmir), this golden oil absorbs rapidly without clogging pores. Naturally rich in oleic acid, linoleic acid, and Vitamins A & E, it restores supple radiance to sensitive facial skin, calms dry winter scalps, and relieves muscular stiffness in traditional Himalayan massage.",
      mrp: 590,
      price: 449,
      sku: "KA-KHB-50",
      stock: 52,
      catId: "cat_oils",
      weight: "50ml Amber Glass Dropper",
      variants: [
        { label: "50ml Amber Dropper Bottle", weight: "50ml", mrp: 590, sellingPrice: 449, sku: "KA-KHB-50", stock: 52 },
        { label: "100ml Apothecary Bottle", weight: "100ml", mrp: 1050, sellingPrice: 799, sku: "KA-KHB-100", stock: 31 }
      ],
      images: [
        "/src/assets/images/product_khubani_apricot_oil_1796572536327.jpg"
      ],
      ingredients: "100% Pure Cold-Pressed Himalayan Wild Apricot Kernels (Prunus armeniaca / Chulli Seed Oil)",
      usage: "Face & Skin: Press 3 drops onto clean damp skin morning and night. Body & Joints: Warm gently and massage into stiff muscles or dry cuticles.",
      benefits: [
        "Non-Comedogenic Fast Absorption: Feather-light texture hydrates without greasy residue.",
        "Natural Vitamin A & E Glow: Softens dry patches, fine lines, and sun-stressed skin.",
        "Traditional Himalayan Chulli Joint Care: Warm massage eases cold-weather stiffness.",
        "Tames Frizz & Split Ends: Smooths hair cuticles cleanly with a subtle nutty kernel aroma."
      ],
      specs: [
        { key: "Extraction", value: "First-Press Cold Extraction (< 35°C)" },
        { key: "Origin", value: "Kashmir & Ladakh Wild Apricot Orchards" },
        { key: "Skin Compatibility", value: "Dry, Sensitive & Combination Skin" },
        { key: "Shelf Life", value: "18 Months" }
      ],
      rating: 4.9,
      reviews: 33,
      seoTitle: "Buy Pure Himalayan Apricot Oil (Khubani Ka Tel) | Cold-Pressed Chulli",
      seoDesc: "Shop 100% pure cold-pressed Himalayan Wild Apricot Kernel Oil (खुबानी का तेल / Chulli Oil) rich in Vitamin A & E for facial glow, joint relief & soft hair.",
      related: ["prod_badam_almond_oil", "prod_akhrot_walnut_oil", "prod_sea_buckthorn_juice"]
    },
    {
      id: "prod_lavender_essential_oil",
      name: "Kashmir Valley Pure Lavender Essential Oil (Steam-Distilled)",
      slug: "kashmir-valley-pure-lavender-essential-oil",
      shortDesc: "100% pure undiluted steam-distilled Pampore & Bhaderwah Lavender Oil (लैवेंडर का तेल) for sleep, stress & hair care.",
      desc: "Steam-distilled from fresh purple Lavandula angustifolia blossoms grown in Kashmir's famed Purple Revolution valleys (Pampore & Bhaderwah), this therapeutic-grade essential oil bursts with natural linalool and linalyl acetate esters. Ideal for ultrasonic aroma diffusers, restful sleep rituals, stress relief, acne spot blending, and nourishing scalp dilution.",
      mrp: 550,
      price: 420,
      sku: "KA-LAV-15",
      stock: 68,
      catId: "cat_oils",
      weight: "15ml Amber Glass Dropper",
      variants: [
        { label: "15ml Amber Dropper", weight: "15ml", mrp: 550, sellingPrice: 420, sku: "KA-LAV-15", stock: 68 },
        { label: "30ml Apothecary Dropper", weight: "30ml", mrp: 980, sellingPrice: 749, sku: "KA-LAV-30", stock: 34 }
      ],
      images: [
        "/src/assets/images/lavender_oil_studio_1796992677612.jpg",
        "/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.28_PM_1200b144.jpeg"
      ],
      ingredients: "100% Pure Steam-Distilled Kashmiri Lavender Flower Oil (Lavandula angustifolia) — Undiluted & Synthetic-Free",
      usage: "Diffuser & Sleep: Add 3–4 drops to water diffuser or 1 drop on pillow corner. Skin & Scalp: Always dilute 2 drops in 1 tablespoon Kashmir Ayurveda Badam or Apricot Oil before applying.",
      benefits: [
        "Deep Sleep & Calm Mind: Natural linalool aroma eases evening restlessness and tension.",
        "Pure Pampore & Bhaderwah Origin: Single-region purple harvest with zero synthetic perfume.",
        "Scalp Comfort & Hair Balance: Blended with carrier oils, soothes itchy scalp and dandruff.",
        "Gentle Skin Clarifier: Helps calm minor blemishes and post-sun redness when diluted."
      ],
      specs: [
        { key: "Botanical Name", value: "Lavandula angustifolia (Highland Strain)" },
        { key: "Extraction", value: "Copper-Vessel Steam Distillation" },
        { key: "Origin", value: "Pampore & Bhaderwah, Jammu & Kashmir" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 41,
      seoTitle: "Buy Pure Kashmiri Lavender Essential Oil Online | Pampore Steam-Distilled",
      seoDesc: "Shop 100% pure steam-distilled Kashmir Valley Lavender Essential Oil (लैवेंडर का तेल) from Pampore & Bhaderwah for deep sleep, aromatherapy & hair care.",
      related: ["prod_lavender_buds", "prod_badam_almond_oil", "prod_khubani_apricot_oil", "prod_ashwagandha_root"]
    },
    {
      id: "prod_lavender_buds",
      name: "Kashmir Sun-Dried Pure Lavender Buds (Lavandula Flowers)",
      slug: "kashmir-sun-dried-lavender-buds",
      shortDesc: "Culinary & wellness grade aromatic dried Kashmiri lavender buds (लैवेंडर बड्स) for calming tea, sleep sachets & skincare.",
      desc: "Hand-harvested at peak floral bloom from high-altitude purple fields in Kashmir and shade-dried carefully to lock in vivid violet color and calming volatile oils. Cleanly sieved free of stems and dust—perfect for steeping soothing evening herbal tea (tisane), infusing Kashmiri honey or bath salts, aromatic sleep pillows, and artisanal baking.",
      mrp: 490,
      price: 369,
      sku: "KA-LBD-50",
      stock: 62,
      catId: "cat_herbs",
      weight: "50g Glass Apothecary Jar",
      variants: [
        { label: "50g Glass Apothecary Jar", weight: "50g", mrp: 490, sellingPrice: 369, sku: "KA-LBD-50", stock: 62 },
        { label: "100g Value Refill Jar", weight: "100g", mrp: 890, sellingPrice: 679, sku: "KA-LBD-100", stock: 29 }
      ],
      images: [
        "/src/assets/images/product_lavender_buds_1796572537222.jpg",
        "/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.28_PM_1200b144.jpeg"
      ],
      ingredients: "100% Pure Whole Sun-Dried Kashmir Lavender Buds (Lavandula angustifolia) — Culinary & Aromatherapy Grade",
      usage: "Herbal Tea: Steep 1/2 teaspoon buds in 150ml hot water for 4 minutes with Chamomile or White Sulai Honey. Home & Sleep: Fill small cotton sachets for pillows and wardrobes.",
      benefits: [
        "Soothing Caffeine-Free Herbal Tisane: Naturally relaxes nerves and eases evening stress.",
        "Clean Sieved Whole Purple Buds: High essential oil retention with zero twigs or artificial dyes.",
        "Aromatic Sleep Sachets & Bath Soak: Transforms warm baths and bedrooms into a calming sanctuary.",
        "Culinary Grade Purity: Pairs beautifully with Kashmiri Acacia honey, desserts, and green tea."
      ],
      specs: [
        { key: "Grade", value: "Triple-Sieved Super Blue Culinary Buds" },
        { key: "Origin", value: "Pampore & Pulwama Purple Farms, Kashmir" },
        { key: "Caffeine", value: "100% Caffeine-Free Floral Tisane" },
        { key: "Shelf Life", value: "24 Months (Airtight Jar)" }
      ],
      rating: 4.9,
      reviews: 35,
      seoTitle: "Buy Pure Kashmiri Dried Lavender Buds (लैवेंडर बड्स) | Herbal Tea Grade",
      seoDesc: "Shop aromatic triple-sieved Kashmir Sun-Dried Lavender Buds (लैवेंडर बड्स) for calming lavender herbal tea, sleep sachets, facial steam & gourmet infusions.",
      related: ["prod_lavender_essential_oil", "prod_ashwagandha_root", "prod_acacia_honey", "prod_royal_kahwa"]
    },
    {
      id: "prod_pampore_lacha_saffron",
      name: "Organic Kesar — Premium Kashmiri Whole Pampore Lacha Saffron",
      slug: "authentic-pampore-lacha-kashmiri-saffron",
      shortDesc: "Uncut whole Pampore Lacha saffron (crimson stigma + golden style) crafted for daily milk, biryani, kheer & Kashmiri Kahwa.",
      desc: "Harvested by hand in the karewa orchards of Gundbal, Pampore, Authentic Pampore Lacha Kashmiri Saffron preserves the complete uncut Crocus sativus filament—deep crimson stigma crowned on its natural golden-amber style. Prized by culinary chefs and traditional Kashmiri kitchens for saffron rice, wazwan, festive mithai, and daily bedtime milk, delivering rich aroma and pure valley value in generous 2g, 5g, and 10g packs.",
      mrp: 1390,
      price: 1149,
      sku: "KA-LAC-2G",
      stock: 48,
      catId: "cat_saffron",
      weight: "2g Glass Jar",
      variants: [
        { label: "2g Apothecary Jar", weight: "2g", mrp: 1390, sellingPrice: 1149, sku: "KA-LAC-2G", stock: 48 },
        { label: "5g Culinary Tin", weight: "5g", mrp: 3290, sellingPrice: 2750, sku: "KA-LAC-5G", stock: 34 },
        { label: "10g Family Feast Pack", weight: "10g", mrp: 6200, sellingPrice: 5190, sku: "KA-LAC-10G", stock: 18 }
      ],
      images: [
        "/src/assets/images/pampore_lacha_saffron_1796579526362.jpg",
        "/src/assets/images/cat_saffron_1795009090608.jpg"
      ],
      videos: [saffronPickingVideo, saffronSievingVideo],
      ingredients: "100% Pure Uncut Kashmiri Lacha Saffron Strands (Crocus sativus L. — Gundbal, Pampore)",
      usage: "Crush 4–5 whole Lacha strands lightly in a mortar, steep in 2 tbsp warm milk or stock for 15 minutes, and fold into biryani, kheer, or Kahwa.",
      benefits: [
        "Authentic Uncut Pampore Lacha Grade: Whole natural flower filaments with rich culinary aroma and color.",
        "Ideal for Biryani, Kheer & Mithai: Generous 2g, 5g & 10g kitchen jars built for regular cooking.",
        "Zero Artificial Dyes or Added Weight: Unadulterated single-origin GI-tagged Kashmir harvest.",
        "Rich Safranal Fragrance: Infuses slow golden hue and sweet floral warmth into milk and desserts."
      ],
      specs: [
        { key: "Saffron Grade", value: "GI-Tagged Pampore Whole Lacha (Uncut)" },
        { key: "Origin", value: "Gundbal, Pampore, Jammu & Kashmir" },
        { key: "Best For", value: "Cooking, Biryani, Sweets, Kahwa & Daily Milk" },
        { key: "Shelf Life", value: "24 Months (Airtight Glass / Tin)" }
      ],
      rating: 4.9,
      reviews: 28,
      seoTitle: "Organic Kesar (2g–10g) | Premium Kashmiri Whole Pampore Lacha Saffron",
      seoDesc: "Buy Organic Kesar & Premium Kashmiri Whole Pampore Lacha Saffron online (ऑर्गेनिक लच्छा केसर). Uncut crimson & golden filaments for cooking, biryani & warm milk.",
      related: ["prod_mongra_saffron", "prod_royal_reserve_mongra_saffron", "prod_royal_kahwa"]
    },
    {
      id: "prod_royal_reserve_mongra_saffron",
      name: "Premium Kashmiri Royal Reserve Saffron — Organic Mongra Kesar Gold Tin",
      slug: "premium-kashmiri-royal-reserve-mongra-saffron",
      shortDesc: "Extra-bold >260 crocin GI-tagged Authentic Pampore Mongra stigmas sealed in brushed gold collector tins for gifting & rituals.",
      desc: "Reserved from the very first autumn dawn pickings in Gundbal, Pampore, Premium Kashmiri Royal Reserve Mongra Saffron showcases the longest, thickest deep-ruby stigma tips (>260 crocin colouring strength under ISO-3632). Bottled inside a brushed gold airtight collector tin to shield volatile safranal oils from UV light—crafted for festive gifting, auspicious pujas, wedding hampers, and discerning saffron connoisseurs.",
      mrp: 1850,
      price: 1549,
      sku: "KA-RRS-2G",
      stock: 38,
      catId: "cat_saffron",
      weight: "2g Brushed Gold Tin",
      variants: [
        { label: "1g Gold Gift Tin", weight: "1g", mrp: 990, sellingPrice: 849, sku: "KA-RRS-1G", stock: 42 },
        { label: "2g Collector Gold Tin", weight: "2g", mrp: 1850, sellingPrice: 1549, sku: "KA-RRS-2G", stock: 38 },
        { label: "5g Heritage Reserve Tin", weight: "5g", mrp: 4350, sellingPrice: 3590, sku: "KA-RRS-5G", stock: 21 },
        { label: "10g Shahi Wedding Box", weight: "10g", mrp: 8200, sellingPrice: 6790, sku: "KA-RRS-10G", stock: 12 }
      ],
      images: [
        "/src/assets/images/royal_reserve_saffron_1796579527739.jpg",
        "/src/assets/images/hero_kashmir_saffron_1795009089993.jpg"
      ],
      videos: [saffronSievingVideo, saffronPickingVideo],
      ingredients: "100% First-Pick Extra-Bold Kashmiri Mongra Saffron Stigmas (>260 Crocin, ISO-3632 Grade I)",
      usage: "Steep just 2–3 bold reserve strands in warm milk, water, or ceremonial sweets; reseal brushed gold lid tightly after use.",
      benefits: [
        "Extra-Bold >260 Crocin Strength: Top 5% first-dawn autumn harvest from Gundbal Karewa beds.",
        "UV-Shielded Brushed Gold Tin: Locks in fresh safranal fragrance for up to 24 months.",
        "Zero Yellow Style Fillers: 100% pure deep-crimson Grade-A1 Mongra tips.",
        "Gift-Ready Heritage Presentation: Designed for weddings, Diwali, Eid & spiritual rituals."
      ],
      specs: [
        { key: "Grade & Potency", value: "Royal Reserve Mongra (>260 Crocin · ISO 3632)" },
        { key: "Origin", value: "Gundbal, Pampore, Kashmir Valley" },
        { key: "Packaging", value: "Airtight Brushed Gold Collector Tin" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 5.0,
      reviews: 34,
      seoTitle: "Premium Kashmiri Royal Reserve Saffron Gold Tin | Organic Mongra Kesar",
      seoDesc: "Shop Premium Kashmiri Royal Reserve Saffron & Organic Mongra Kesar in brushed gold tins (1g–10g). Over 260 crocin Grade-A1 Pampore harvest for gifting.",
      related: ["prod_mongra_saffron", "prod_saffron_ritual_box", "prod_maternal_kesar_wellness"]
    },
    {
      id: "prod_maternal_kesar_wellness",
      name: "Organic Kashmiri Saffron for Milk & Maternal Care — Premium Pure Kesar",
      slug: "premium-kashmiri-kesar-milk-maternal-wellness",
      shortDesc: "Lab-tested Authentic Pampore Grade-A1 Mongra Kesar paired with a fine brass dosing spoon for warm saffron milk & pregnancy nutrition.",
      desc: "Curated specifically for daily saffron milk, expecting mothers, elders, and clean bedtime wellness, Kashmir Ayurveda Premium Kashmiri Kesar for Milk & Maternal Wellness undergoes stringent batch-level ISO-3632 and heavy-metal/pesticide clearance. Packed in UV-shielded amber glass alongside a calibrated mini brass spoon so every glass of warm milk or almond milk receives an exact 3–4 strand ritual dose.",
      mrp: 950,
      price: 799,
      sku: "KA-MAT-1G",
      stock: 50,
      catId: "cat_saffron",
      weight: "1g Amber Jar + Brass Spoon",
      variants: [
        { label: "1g Amber Jar + Brass Spoon", weight: "1g", mrp: 950, sellingPrice: 799, sku: "KA-MAT-1G", stock: 50 },
        { label: "2g Amber Jar + Brass Spoon", weight: "2g", mrp: 1750, sellingPrice: 1449, sku: "KA-MAT-2G", stock: 39 },
        { label: "4g Family Care Jar + Brass Spoon", weight: "4g", mrp: 3250, sellingPrice: 2690, sku: "KA-MAT-4G", stock: 24 }
      ],
      images: [
        "/src/assets/images/maternal_kesar_milk_1796579527643.jpg",
        "/src/assets/images/cat_saffron_1795009090608.jpg"
      ],
      videos: [saffronPickingVideo],
      ingredients: "100% Pure Lab-Tested Authentic Pampore Grade-A1 Mongra Saffron (Crocus sativus) + Brass Dosing Spoon",
      usage: "Measure 3–4 crimson strands with the brass spoon, soak in 1 cup lukewarm milk (optionally with 1/2 tsp Badam Rogan) for 15 minutes before bedtime.",
      benefits: [
        "Batch-Tested Pure for Milk & Maternal Care: Free from artificial dyes, pesticides, and adulterants.",
        "Calibrated Mini Brass Spoon Included: Effortless daily 3–4 strand dosing without finger moisture.",
        "Supports Restful Sleep & Radiant Glow: Rich in natural crocin and soothing safranal.",
        "UV-Protected Amber Apothecary Jar: Preserves delicate carotenoids and sweet floral aroma."
      ],
      specs: [
        { key: "Purity Verification", value: "ISO-3632 Grade I · Dye & Pesticide Free" },
        { key: "Origin", value: "Pampore Karewa Terraces, Kashmir" },
        { key: "Included Accessory", value: "Handcrafted Brass Saffron Dosing Spoon" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 31,
      seoTitle: "Organic Kashmiri Saffron for Milk & Pregnancy | Premium Pure Kesar",
      seoDesc: "Buy lab-tested Organic Kashmiri Saffron & Premium Pure Kesar for warm milk and maternal nutrition. Pampore Grade-A1 jar with brass dosing spoon.",
      related: ["prod_mongra_saffron", "prod_badam_almond_oil", "prod_mamra_almonds"]
    },
    {
      id: "prod_saffron_half_cut",
      name: "Kashmiri Saffron Half Cut (Choora Kesar) — Pure Commercial & Daily Grade",
      slug: "kashmiri-saffron-half-cut-choora",
      shortDesc: "Naturally broken Grade-A1 Kashmiri Mongra saffron segments with full >240 crocin aroma & color for sweets, tea, milk & bulk use.",
      desc: "Sourced directly from our Gundbal, Pampore grading tables, Kashmir Ayurveda Kashmiri Saffron Half Cut (Choora Kesar) consists of genuine broken Grade-A1 deep crimson Mongra threads that naturally separate during delicate sun-drying and sieving. Retaining the exact same ISO-3632 crocin coloring strength and floral safranal aroma as full strands at an accessible rate, it is ideal for daily saffron milk, commercial mithai, Ayurvedic formulations, and wholesale 20g+ orders.",
      mrp: 1200,
      price: 990,
      sku: "KA-HFC-2G",
      stock: 60,
      catId: "cat_saffron",
      weight: "2g Apothecary Jar",
      variants: [
        { label: "2g Apothecary Jar", weight: "2g", mrp: 1200, sellingPrice: 990, sku: "KA-HFC-2G", stock: 60 },
        { label: "5g Commercial Pack", weight: "5g", mrp: 2850, sellingPrice: 2350, sku: "KA-HFC-5G", stock: 42 },
        { label: "10g Pantry Tin", weight: "10g", mrp: 5500, sellingPrice: 4590, sku: "KA-HFC-10G", stock: 26 },
        { label: "20g Bulk Wholesale Pack (MOQ)", weight: "20g", mrp: 5800, sellingPrice: 4750, sku: "KA-HFC-20G", stock: 25 }
      ],
      images: [
        "/src/assets/images/hero_kashmir_saffron_1795009089993.jpg",
        "/src/assets/images/cat_saffron_1795009090608.jpg"
      ],
      videos: [saffronSievingVideo],
      ingredients: "100% Pure Kashmiri Mongra Saffron Half-Cut Crimson Threads (Crocus sativus L.)",
      usage: "Crush or steep a small pinch (15–20mg) in warm milk or water for 10 minutes before adding to mithai, kahwa, or daily beverages.",
      benefits: [
        "Full Mongra Potency at Economical Value: Zero yellow style fillers—100% crimson choora segments.",
        "Instant Aroma & Color Release: Finer thread profile infuses rapidly into sweets, kheer & syrups.",
        "Preferred by Sweet Makers & Formulators: Clean ISO-3632 quality available in 2g to 20g+ wholesale packs.",
        "Pampore Single-Origin Purity: Lab-checked free from synthetic dyes or added weight."
      ],
      specs: [
        { key: "Grade", value: "Pure Mongra Half Cut (Choora)" },
        { key: "Origin", value: "Gundbal, Pampore, Jammu & Kashmir" },
        { key: "Bulk Rate", value: "₹2,40,000 / kg (MOQ 20g)" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.8,
      reviews: 19,
      seoTitle: "Kashmiri Saffron Half Cut (Choora Kesar) | Pure Commercial & Wholesale Grade",
      seoDesc: "Buy pure Kashmiri Saffron Half Cut (Choora Kesar) direct from Pampore. Full Mongra aroma & color for mithai, tea & bulk wholesale (2g to 20g MOQ).",
      related: ["prod_mongra_saffron", "prod_pampore_lacha_saffron", "prod_royal_kahwa"]
    },
    {
      id: "prod_super_negin_saffron",
      name: "Super Negin Saffron (Export Grade) — Long Deep-Red Culinary Threads",
      slug: "super-negin-saffron-export-grade",
      shortDesc: "Global export-grade Super Negin saffron featuring thick, uniform all-red filaments with zero yellow stems for gourmet & B2B buyers.",
      desc: "Curated alongside our flagship Pampore harvest for international culinary buyers, luxury hotels, and spice distributors, Kashmir Ayurveda Super Negin Saffron offers thick, symmetrical deep-crimson stigma filaments trimmed cleanly of yellow styles. Known for high safranal fragrance, bold plating appeal, and consistent batch color, available in retail jars as well as 20g+ wholesale pouches.",
      mrp: 650,
      price: 499,
      sku: "KA-SNG-1G",
      stock: 70,
      catId: "cat_saffron",
      weight: "1g Glass Vial",
      variants: [
        { label: "1g Glass Vial", weight: "1g", mrp: 650, sellingPrice: 499, sku: "KA-SNG-1G", stock: 70 },
        { label: "2g Apothecary Jar", weight: "2g", mrp: 1190, sellingPrice: 949, sku: "KA-SNG-2G", stock: 54 },
        { label: "5g Chef Tin", weight: "5g", mrp: 2790, sellingPrice: 2190, sku: "KA-SNG-5G", stock: 30 },
        { label: "10g Culinary Tin", weight: "10g", mrp: 5200, sellingPrice: 4190, sku: "KA-SNG-10G", stock: 18 },
        { label: "20g Bulk Wholesale Pack (MOQ)", weight: "20g", mrp: 5200, sellingPrice: 4150, sku: "KA-SNG-20G", stock: 25 }
      ],
      images: [
        "/src/assets/images/royal_reserve_saffron_1796579527739.jpg",
        "/src/assets/images/pampore_lacha_saffron_1796579526362.jpg"
      ],
      videos: [saffronPickingVideo],
      ingredients: "100% Pure Export-Grade Super Negin Saffron Stigmas (Zero Artificial Color)",
      usage: "Steep 4–5 long threads in warm water or broth for 12 minutes before garnishing biryani, paella, risottos, or desserts.",
      benefits: [
        "Uniform Extra-Long Red Filaments: Cleanly trimmed Super Negin grade for fine dining presentation.",
        "Rich Aroma & Golden Hue: Batch-tested for natural crocin & safranal strength.",
        "Available in Retail & 20g MOQ Wholesale: Flexible supply for restaurants and spice traders.",
        "Zero Chemical Dye or Moisture Spray: Airtight UV-shielded jar packaging."
      ],
      specs: [
        { key: "Grade", value: "Export-Grade Super Negin" },
        { key: "Format", value: "1g–10g Retail · 20g MOQ Wholesale" },
        { key: "Bulk Rate", value: "₹2,10,000 / kg (MOQ 20g)" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.8,
      reviews: 24,
      seoTitle: "Super Negin Saffron Export Grade (1g–20g MOQ) | Gourmet & Wholesale",
      seoDesc: "Order uniform deep-red Super Negin Saffron in 1g, 2g, 5g, 10g & 20g wholesale MOQ packs. Pure lab-checked culinary saffron for hotels, chefs & bulk trade.",
      related: ["prod_mongra_saffron", "prod_royal_reserve_mongra_saffron", "prod_pampore_lacha_saffron"]
    },
    {
      id: "prod_pure_red_fresh_saffron",
      name: "Pure Red Fresh Saffron — New Crop Pampore Crimson Stigmas (1g–5g)",
      slug: "pure-red-fresh-saffron",
      shortDesc: "Fresh-crop autumn harvest Pure Red Saffron threads directly from Gundbal, Pampore with vibrant golden release & intense aroma.",
      desc: "Hand-harvested during the peak autumn bloom in Pampore, Kashmir Ayurveda Pure Red Fresh Saffron features 100% crisp, freshly cured crimson stigmas packed immediately in UV-shielded glass jars to lock in high volatile safranal oil and vivid crocin color strength.",
      mrp: 920,
      price: 769,
      sku: "KA-PRF-1G",
      stock: 56,
      catId: "cat_saffron",
      weight: "1g Glass Jar",
      variants: [
        { label: "1g Fresh Crop Jar", weight: "1g", mrp: 920, sellingPrice: 769, sku: "KA-PRF-1G", stock: 56 },
        { label: "2g Fresh Crop Jar", weight: "2g", mrp: 1720, sellingPrice: 1449, sku: "KA-PRF-2G", stock: 42 },
        { label: "5g Fresh Crop Tin", weight: "5g", mrp: 4100, sellingPrice: 3390, sku: "KA-PRF-5G", stock: 22 }
      ],
      images: [
        "/src/assets/images/cat_saffron_1795009090608.jpg",
        "/src/assets/images/story_pampore_valley_1795009090173.jpg"
      ],
      videos: [saffronPickingVideo],
      ingredients: "100% Pure Red Fresh Kashmiri Saffron Stigmas (Current Season Pampore Crop)",
      usage: "Steep 3–4 fresh red strands in warm milk, tea, or rice stock for 10 minutes before serving.",
      benefits: [
        "Current-Season Fresh Harvest: Maximum safranal fragrance and natural crocin vibrancy.",
        "Pure All-Red Stigmas: Hand-sorted free of pale stems or broken dust.",
        "Rich Culinary & Milk Hue: Turns warm dairy golden amber within minutes."
      ],
      specs: [
        { key: "Grade", value: "Pure Red Fresh Crop Grade-A1" },
        { key: "Origin", value: "Gundbal, Pampore, J&K" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 27,
      seoTitle: "Pure Red Fresh Saffron (1g–5g) | Fresh Pampore Harvest | Kashmir Ayurveda",
      seoDesc: "Buy Pure Red Fresh Saffron online direct from Pampore, Kashmir. Fresh-crop deep crimson threads with intense aroma for milk, biryani & skincare.",
      related: ["prod_mongra_saffron", "prod_organic_mogra_kashmiri_saffron", "prod_kashmiri_gi_tag_saffron"]
    },
    {
      id: "prod_organic_premium_kashmiri_saffron",
      name: "Organic Premium Kashmiri Saffron — Certified Pesticide-Free Kesar (1g–5g)",
      slug: "organic-premium-kashmiri-saffron",
      shortDesc: "Clean chemical-free Organic Premium Kashmiri Saffron grown naturally on heirloom Karewa soil in Pampore.",
      desc: "Cultivated without synthetic fertilizers or chemical pesticides on traditional family plots in Gundbal, Pampore, Organic Premium Kashmiri Saffron delivers clean, lab-tested Grade-A1 crimson filaments ideal for holistic Ayurveda, prenatal milk, and gourmet cooking.",
      mrp: 980,
      price: 829,
      sku: "KA-OPK-1G",
      stock: 48,
      catId: "cat_saffron",
      weight: "1g Amber Glass Jar",
      variants: [
        { label: "1g Organic Glass Jar", weight: "1g", mrp: 980, sellingPrice: 829, sku: "KA-OPK-1G", stock: 48 },
        { label: "2g Organic Glass Jar", weight: "2g", mrp: 1850, sellingPrice: 1549, sku: "KA-OPK-2G", stock: 36 },
        { label: "5g Organic Collector Tin", weight: "5g", mrp: 4400, sellingPrice: 3690, sku: "KA-OPK-5G", stock: 18 }
      ],
      images: [
        "/src/assets/images/maternal_kesar_milk_1796579527643.jpg",
        "/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg"
      ],
      videos: [saffronPickingVideo],
      ingredients: "100% Certified Organic Premium Kashmiri Saffron (Pampore Valley)",
      usage: "Soak 3–5 strands in lukewarm A2 milk or warm water for 15 minutes daily.",
      benefits: [
        "100% Pesticide-Free & Organic: Cultivated on rain-fed heirloom Pampore soil.",
        "Lab Verified Purity: Zero artificial colors, preservatives, or added weight.",
        "Supports Immunity, Mood & Skin Glow: Packed with natural crocin antioxidants."
      ],
      specs: [
        { key: "Certification", value: "Organic Natural · ISO-3632 Grade I" },
        { key: "Origin", value: "Gundbal, Pampore, Kashmir" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 33,
      seoTitle: "Organic Premium Kashmiri Saffron Online | Pure Certified Pampore Kesar",
      seoDesc: "Shop Organic Premium Kashmiri Saffron grown without chemicals in Pampore. Pure lab-tested kesar for daily wellness, milk & gourmet dishes.",
      related: ["prod_organic_mogra_kashmiri_saffron", "prod_maternal_kesar_wellness", "prod_mongra_saffron"]
    },
    {
      id: "prod_organic_mogra_kashmiri_saffron",
      name: "Organic Mogra Kashmiri Saffron — Pure Crimson Stigma Tips (1g–5g)",
      slug: "organic-mogra-kashmiri-saffron",
      shortDesc: "Strictly trimmed 100% crimson stigma tips of Organic Mogra Kashmiri Saffron with >250 crocin strength.",
      desc: "Organic Mogra Kashmiri Saffron represents the finest hand-separated red stigma tips harvested organically in Pampore. Every pale style stem is trimmed away by skilled village artisans so each gram delivers concentrated >250 crocin coloring power, rich sweet aroma, and authentic Kashmiri warmth.",
      mrp: 950,
      price: 799,
      sku: "KA-OMG-1G",
      stock: 52,
      catId: "cat_saffron",
      weight: "1g Apothecary Jar",
      variants: [
        { label: "1g Apothecary Jar", weight: "1g", mrp: 950, sellingPrice: 799, sku: "KA-OMG-1G", stock: 52 },
        { label: "2g Apothecary Jar", weight: "2g", mrp: 1790, sellingPrice: 1490, sku: "KA-OMG-2G", stock: 40 },
        { label: "5g Reserve Tin", weight: "5g", mrp: 4200, sellingPrice: 3490, sku: "KA-OMG-5G", stock: 20 }
      ],
      images: [
        "/src/assets/images/royal_reserve_saffron_1796579527739.jpg",
        "/src/assets/images/cat_saffron_1795009090608.jpg"
      ],
      videos: [saffronSievingVideo],
      ingredients: "100% Organic Mogra Kashmiri Saffron (Strictly Trimmed Red Stigma Tips)",
      usage: "Steep 3 threads in warm milk, Kahwa green tea, or herbal tonic for 10–12 minutes.",
      benefits: [
        "Strictly Mongra Red Tips: Zero yellow or white tail weight in the jar.",
        "Organic Pampore Farming: Naturally enriched by glacial alluvial minerals.",
        "High Crocin (>250) Potency: Fewer strands needed per glass or recipe."
      ],
      specs: [
        { key: "Grade", value: "Organic Mogra A1 (>250 Crocin)" },
        { key: "Origin", value: "Pampore, Jammu & Kashmir" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 29,
      seoTitle: "Organic Mogra Kashmiri Saffron (1g–5g) | Pure Trimmed Red Stigmas",
      seoDesc: "Buy Organic Mogra Kashmiri Saffron online from Kashmir Ayurveda. Hand-trimmed crimson tips from Pampore with >250 crocin strength.",
      related: ["prod_mongra_saffron", "prod_organic_premium_kashmiri_saffron", "prod_royal_reserve_mongra_saffron"]
    },
    {
      id: "prod_buy_now_kashmiri_saffron",
      name: "Buy Now Kashmiri Saffron — Heritage Express Trial & Value Jar (0.5g–2g)",
      slug: "buy-now-kashmiri-saffron",
      shortDesc: "Buy 100% original Kashmiri Saffron, From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood from Pampore. Free delivery · 7-day returns.",
      desc: "Designed for first-time buyers and daily households looking to buy 100% original Kashmiri Saffron online at the best price, our Heritage Express Jar seals pure Gundbal Pampore threads—a 100% Pure Organic Superfood—in tamper-evident glass packaging, backed by Free delivery and 7-day returns.",
      mrp: 599,
      price: 499,
      sku: "KA-BNK-05G",
      stock: 75,
      catId: "cat_saffron",
      weight: "0.5g Trial Jar",
      variants: [
        { label: "0.5g Express Trial Vial", weight: "0.5g", mrp: 599, sellingPrice: 499, sku: "KA-BNK-05G", stock: 75 },
        { label: "1g Express Jar", weight: "1g", mrp: 860, sellingPrice: 729, sku: "KA-BNK-1G", stock: 58 },
        { label: "2g Value Family Jar", weight: "2g", mrp: 1590, sellingPrice: 1349, sku: "KA-BNK-2G", stock: 44 }
      ],
      images: [
        "/src/assets/images/hero_kashmir_saffron_1795009089993.jpg",
        "/src/assets/images/concern_radiance_saffron_1795108849306.jpg"
      ],
      videos: [saffronPickingVideo],
      ingredients: "100% Pure Kashmiri Saffron Threads (Gundbal, Pampore)",
      usage: "Soak 4 strands in warm milk, water, or pulao broth for 10 minutes.",
      benefits: [
        "Accessible 0.5g Trial Entry: Experience genuine Pampore saffron risk-free from Rs. 499.00.",
        "100% Pure Organic Superfood: Handpicked GI-tagged Pampore threads with Free delivery.",
        "Pure & Unadulterated: Verified by home water soak test and 7-day returns."
      ],
      specs: [
        { key: "Grade", value: "Pure Kashmiri Saffron" },
        { key: "Origin", value: "Gundbal, Pampore, Kashmir" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.8,
      reviews: 41,
      seoTitle: "Buy Kashmiri Saffron(Kesar) Online at best price | Kashmir Ayurveda",
      seoDesc: "Buy 100% original Kashmiri Saffron, From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood from Pampore. Free delivery · 7-day returns.",
      related: ["prod_mongra_saffron", "prod_natural_kashmiri_saffron", "prod_ka_premium_pure_kesari"]
    },
    {
      id: "prod_kashmiri_gi_tag_saffron",
      name: "Kashmiri GI Tag Saffron — Spices Board Certified Pampore Origin (1g–5g)",
      slug: "kashmiri-gi-tag-saffron",
      shortDesc: "Traceable GI-Tagged Kashmiri Saffron grown strictly within the protected Geographical Indication belt of Pampore.",
      desc: "Protected under India's Geographical Indication (GI) registry for authentic Kashmiri saffron, this single-origin reserve comes exclusively from Gundbal, Pampore Karewa fields at 1,600m elevation. Every jar carries batch harvest traceability, ISO-3632 Grade-I certification, and unmistakable Himalayan potency.",
      mrp: 990,
      price: 849,
      sku: "KA-GIT-1G",
      stock: 46,
      catId: "cat_saffron",
      weight: "1g GI-Certified Jar",
      variants: [
        { label: "1g GI-Certified Jar", weight: "1g", mrp: 990, sellingPrice: 849, sku: "KA-GIT-1G", stock: 46 },
        { label: "2g GI-Certified Jar", weight: "2g", mrp: 1890, sellingPrice: 1590, sku: "KA-GIT-2G", stock: 34 },
        { label: "5g GI-Certified Tin", weight: "5g", mrp: 4500, sellingPrice: 3790, sku: "KA-GIT-5G", stock: 16 }
      ],
      images: [
        "/src/assets/images/story_pampore_valley_1795009090173.jpg",
        "/src/assets/images/cat_saffron_1795009090608.jpg"
      ],
      videos: [saffronSievingVideo],
      ingredients: "100% GI-Tagged Pampore Kashmiri Saffron (Crocus sativus L.)",
      usage: "Steep 3–4 GI-certified threads in warm water, milk, or Kahwa for 10–15 minutes.",
      benefits: [
        "Authentic GI-Tagged Origin: Guaranteed Pampore Karewa valley harvest—never imported blends.",
        "ISO-3632 Grade-I Strength: >240 crocin coloring power and high safranal aroma.",
        "Ideal for Gifting, Puja & Wellness: Premium sealed glass packaging with origin seal."
      ],
      specs: [
        { key: "Certification", value: "GI Tagged Kashmiri Saffron · ISO 3632" },
        { key: "Origin", value: "Gundbal, Pampore, Pulwama, J&K" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 5.0,
      reviews: 36,
      seoTitle: "Kashmiri GI Tag Saffron (1g–5g) | Certified Original Pampore Kesar",
      seoDesc: "Order authentic Kashmiri GI Tag Saffron direct from Pampore Karewa fields. Certified ISO-3632 Grade-I pure kesar with farm traceability.",
      related: ["prod_mongra_saffron", "prod_royal_reserve_mongra_saffron", "prod_premium_kashmiri_saffron_jar"]
    },
    {
      id: "prod_natural_kashmiri_saffron",
      name: "Natural Kashmiri Saffron — Sun-Dried Unprocessed Pampore Threads (1g–5g)",
      slug: "natural-kashmiri-saffron",
      shortDesc: "Slow shade- and sun-dried Natural Kashmiri Saffron retaining full wild floral oils without artificial polish or heat.",
      desc: "Slow-cured naturally after dawn harvest without artificial dryers or chemical preservatives, Natural Kashmiri Saffron preserves the pure, delicate essential oils and honeyed warmth of fresh Pampore Crocus blossoms—perfect for daily family use, traditional desserts, and herbal teas.",
      mrp: 880,
      price: 739,
      sku: "KA-NKS-1G",
      stock: 54,
      catId: "cat_saffron",
      weight: "1g Glass Jar",
      variants: [
        { label: "1g Natural Harvest Jar", weight: "1g", mrp: 880, sellingPrice: 739, sku: "KA-NKS-1G", stock: 54 },
        { label: "2g Natural Harvest Jar", weight: "2g", mrp: 1650, sellingPrice: 1390, sku: "KA-NKS-2G", stock: 42 },
        { label: "5g Natural Harvest Tin", weight: "5g", mrp: 3950, sellingPrice: 3290, sku: "KA-NKS-5G", stock: 20 }
      ],
      images: [
        "/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg",
        "/src/assets/images/hero_kashmir_saffron_1795009089993.jpg"
      ],
      videos: [saffronPickingVideo],
      ingredients: "100% Natural Sun-Dried Kashmiri Saffron Strands (Unprocessed)",
      usage: "Soak 4–5 strands in warm milk, water, or herbal tea for 10 minutes before serving.",
      benefits: [
        "Gentle Natural Shade Drying: Preserves delicate aroma compounds without overheating.",
        "Zero Glycerin, Moisture Spray or Artificial Dye: Clean honest valley weight.",
        "Everyday Culinary & Wellness Companion: Ideal for kheer, biryani & bedtime milk."
      ],
      specs: [
        { key: "Processing", value: "Slow Natural Shade & Sun Cured" },
        { key: "Origin", value: "Pampore, Kashmir Valley" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 22,
      seoTitle: "Natural Kashmiri Saffron (1g–5g) | Unprocessed Pampore Kesar Online",
      seoDesc: "Buy Natural Kashmiri Saffron dried gently in Pampore without artificial heat or color. Pure unbleached kesar threads for daily milk & cooking.",
      related: ["prod_mongra_saffron", "prod_pampore_lacha_saffron", "prod_pure_red_fresh_saffron"]
    },
    {
      id: "prod_ka_premium_pure_kesari",
      name: "Kashmir Ayurveda Premium Pure Kesari — Daily Gold Milk & Puja Grade (1g–5g)",
      slug: "kashmir-ayurveda-premium-pure-kesari",
      shortDesc: "House signature Kashmir Ayurveda Premium Pure Kesari packed fresh for daily Kesar milk, tilak rituals & festive sweets.",
      desc: "Hand-packed under our flagship Kashmir Ayurveda seal in Gundbal, Pampore, Premium Pure Kesari brings together aromatic Grade-A1 saffron strands tested for zero dye, high natural crocin tint, and soothing evening vitality—ideal for home altars, festival prasadam, and daily family nutrition.",
      mrp: 899,
      price: 759,
      sku: "KA-PPK-1G",
      stock: 60,
      catId: "cat_saffron",
      weight: "1g Glass Jar",
      variants: [
        { label: "1g Signature Glass Jar", weight: "1g", mrp: 899, sellingPrice: 759, sku: "KA-PPK-1G", stock: 60 },
        { label: "2g Signature Glass Jar", weight: "2g", mrp: 1690, sellingPrice: 1429, sku: "KA-PPK-2G", stock: 45 },
        { label: "5g Signature Tin", weight: "5g", mrp: 3990, sellingPrice: 3350, sku: "KA-PPK-5G", stock: 24 }
      ],
      images: [
        "/src/assets/images/concern_radiance_saffron_1795108849306.jpg",
        "/src/assets/images/cat_saffron_1795009090608.jpg"
      ],
      videos: [saffronSievingVideo],
      ingredients: "100% Kashmir Ayurveda Premium Pure Kesari (Pampore Crocus sativus)",
      usage: "Steep 3–4 threads in warm milk for daily strength, or in rose water for sacred tilak rituals.",
      benefits: [
        "Multipurpose Pure Kesari: Crafted for evening saffron milk, puja chandan & festive sweets.",
        "Rich Aroma & Deep Golden Infusion: Lab-verified clean single-origin crop.",
        "Sealed Fresh in Pampore: UV-tinted jar keeps fragrance crisp for 2 years."
      ],
      specs: [
        { key: "Brand Edition", value: "Kashmir Ayurveda Signature Pure Kesari" },
        { key: "Origin", value: "Gundbal, Pampore, J&K" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 31,
      seoTitle: "Kashmir Ayurveda Premium Pure Kesari (1g–5g) | Pure Pampore Kesar",
      seoDesc: "Shop Kashmir Ayurveda Premium Pure Kesari directly from Pampore. Pure aromatic saffron strands for daily kesar milk, puja rituals & sweets.",
      related: ["prod_mongra_saffron", "prod_maternal_kesar_wellness", "prod_saffron_ritual_box"]
    },
    {
      id: "prod_premium_kashmiri_saffron_jar",
      name: "Premium Kashmiri Saffron — First-Bloom Gundbal Reserve Jar (1g–5g)",
      slug: "premium-kashmiri-saffron-reserve",
      shortDesc: "Hand-selected long crimson Premium Kashmiri Saffron strands from Gundbal orchards with rich safranal perfume.",
      desc: "Harvested in the crisp dawn mist of late October, Premium Kashmiri Saffron (First-Bloom Gundbal Reserve) delivers exceptionally long, intact crimson stigmas tailored for royal biryanis, kumkumadi facial infusions, and restorative Ayurvedic tonics.",
      mrp: 940,
      price: 789,
      sku: "KA-PKS-1G",
      stock: 50,
      catId: "cat_saffron",
      weight: "1g Reserve Jar",
      variants: [
        { label: "1g Reserve Glass Jar", weight: "1g", mrp: 940, sellingPrice: 789, sku: "KA-PKS-1G", stock: 50 },
        { label: "2g Reserve Glass Jar", weight: "2g", mrp: 1750, sellingPrice: 1479, sku: "KA-PKS-2G", stock: 38 },
        { label: "5g Collector Tin", weight: "5g", mrp: 4150, sellingPrice: 3450, sku: "KA-PKS-5G", stock: 19 }
      ],
      images: [
        "/src/assets/images/hero_kashmir_saffron_1795009089993.jpg",
        "/src/assets/images/royal_reserve_saffron_1796579527739.jpg"
      ],
      videos: [saffronPickingVideo],
      ingredients: "100% Pure First-Bloom Premium Kashmiri Saffron Threads (Gundbal, Pampore)",
      usage: "Infuse 3–5 long strands in warm milk, ghee-roasted rice, or facial oil for deep color & aroma.",
      benefits: [
        "Extra-Long First-Bloom Threads: Visually striking filaments with zero brittle dust.",
        "Rich Safranal & Crocin Profile: Elevates culinary dishes and glowing skincare oils.",
        "Farm-Direct Gundbal Provenance: Packed cleanly at source in Kashmir Valley."
      ],
      specs: [
        { key: "Grade", value: "First-Bloom Premium Kashmiri Reserve" },
        { key: "Origin", value: "Gundbal, Pampore, Jammu & Kashmir" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 26,
      seoTitle: "Premium Kashmiri Saffron (1g–5g) | First-Bloom Gundbal Pampore Reserve",
      seoDesc: "Buy Premium Kashmiri Saffron Reserve direct from Gundbal, Pampore. Extra-long pure red threads for royal biryani, warm milk & glow.",
      related: ["prod_mongra_saffron", "prod_kashmiri_gi_tag_saffron", "prod_royal_reserve_mongra_saffron"]
    },
    {
      id: "prod_kashmiri_rose_water",
      name: "Kashmir Ayurveda Pure Rose Water — Ayurvedic Mist Toner (100 ml)",
      slug: "kashmir-ayurveda-pure-rose-water-100ml",
      shortDesc: "100% pure steam-distilled Kashmiri Rose Water (गुलाब जल) mist that refreshes, soothes & nourishes all skin types.",
      desc: "Steam-distilled in copper degs from fresh morning-picked Damask rose petals across Kashmir's fragrant valley gardens, Kashmir Ayurveda Pure Rose Water (100 ml Mist Spray) balances skin pH, tightens pores naturally, and cools redness without alcohol, artificial fragrance, or synthetic preservatives. Gentle enough for sensitive skin, daily facial toning, herbal face packs, and calming eye compresses.",
      mrp: 399,
      price: 299,
      sku: "KA-RSW-100",
      stock: 80,
      catId: "cat_oils",
      weight: "100ml Mist Spray Bottle",
      variants: [
        { label: "100ml Mist Spray Bottle", weight: "100ml", mrp: 399, sellingPrice: 299, sku: "KA-RSW-100", stock: 80 },
        { label: "Twin Value Pack (2 x 100ml)", weight: "200ml", mrp: 750, sellingPrice: 549, sku: "KA-RSW-200", stock: 36 }
      ],
      images: [
        "/src/assets/images/rose_water_bottle_studio_1796992679078.jpg",
        "/src/assets/images/rose_water_box_studio_1796992678654.jpg",
        "/assets/aistudio/file_00000000285c8210ae2426bc7d16ddb6_95c0df9f.png",
        "/assets/aistudio/file_0000000073648210a43548950e4ffba6_d1873a23.png"
      ],
      videos: [],
      ingredients: "100% Pure Steam-Distilled Kashmiri Rose Hydrosol (Rosa damascena / Gulab Jal) — Alcohol-Free & Paraben-Free",
      usage: "Spray 2–3 light mists directly onto a clean face morning and evening, or blend with sandalwood/ubtan powder as an Ayurvedic cooling mask.",
      benefits: [
        "Refreshes, Soothes & Nourishes: Instantly cools sun-stressed or tired skin without stickiness.",
        "100% Natural Alcohol-Free Hydrosol: Restores healthy skin pH and tightens visible pores gently.",
        "Copper-Vessel Steam Distilled: Retains authentic floral aroma of fresh valley rose petals.",
        "Multipurpose Ayurvedic Care: Ideal as a daily mist toner, makeup setter, and ubtan mixer."
      ],
      specs: [
        { key: "Net Volume", value: "100 ml Fine Mist Spray + Box" },
        { key: "Extraction", value: "Traditional Copper Deg Steam Distillation" },
        { key: "Formulation", value: "100% Pure · Alcohol & Paraben Free" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 34,
      seoTitle: "Buy Kashmir Ayurveda Pure Rose Water 100ml | Natural Gulab Jal Toner Mist",
      seoDesc: "Shop 100% pure steam-distilled Kashmir Ayurveda Rose Water (100 ml mist). Alcohol-free Ayurvedic gulab jal that refreshes, soothes & nourishes glowing skin.",
      related: ["prod_saffron_face_wash", "prod_almond_saffron_oil", "prod_badam_almond_oil"]
    },
    {
      id: "prod_saffron_face_wash",
      name: "Kashmiri Saffron Natural Glow Face Wash — Herbal Radiance Cleanser (200 ml)",
      slug: "kashmiri-saffron-natural-glow-face-wash-200ml",
      shortDesc: "Sulfate-free Kashmiri Saffron Face Wash infused with Pampore Kesar & floral extracts for clear, luminous daily glow.",
      desc: "Crafted with real GI-tagged Pampore saffron extracts and gentle botanical cleansers, Kashmir Ayurveda Kashmiri Saffron Face Wash (200 ml) lifts away urban pollution, excess sebum, and dull surface impurities while locking in soft moisture. Packed with crocin antioxidants to visibly brighten uneven tone and support natural radiance without harsh SLS, parabens, or artificial dyes.",
      mrp: 549,
      price: 429,
      sku: "KA-SFW-200",
      stock: 68,
      catId: "cat_oils",
      weight: "200ml Pump Bottle",
      variants: [
        { label: "200ml Pump Bottle", weight: "200ml", mrp: 549, sellingPrice: 429, sku: "KA-SFW-200", stock: 68 },
        { label: "Twin Pack (2 x 200ml)", weight: "400ml", mrp: 1050, sellingPrice: 799, sku: "KA-SFW-400", stock: 28 }
      ],
      images: [
        "/assets/aistudio/1793285620929_ce2a9222.png"
      ],
      videos: [],
      ingredients: "Kashmiri Pampore Saffron Extract (Crocus sativus), Rose Hydrosol, Aloe Vera Gel, Liquorice Root (Yashtimadhu) & Mild Coconut Cleansers (SLS & Paraben Free)",
      usage: "Pump a coin-sized amount onto wet palms, massage gently over damp face and neck for 45 seconds, and rinse cleanly with cool water morning and night.",
      benefits: [
        "Natural Saffron Radiance: Pampore crocin antioxidants help brighten dullness and even skin tone.",
        "Non-Drying Gentle Cleanse: Mild coconut-derived foam removes dirt without stripping natural oils.",
        "Soothing Herbal Botanicals: Aloe vera and Yashtimadhu calm redness and post-sun fatigue.",
        "Clean Everyday Formula: Zero parabens, zero harsh sulfates, and suitable for all skin types."
      ],
      specs: [
        { key: "Net Volume", value: "200 ml Hygienic Pump Bottle" },
        { key: "Key Botanical", value: "Pampore Kashmiri Saffron & Liquorice" },
        { key: "Formulation", value: "SLS-Free · Paraben-Free Daily Gel" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 29,
      seoTitle: "Kashmiri Saffron Face Wash 200ml | Natural Glow Ayurvedic Cleanser",
      seoDesc: "Buy Kashmir Ayurveda Kashmiri Saffron Face Wash (200 ml) infused with pure Pampore kesar extract for bright, soft, naturally glowing skin.",
      related: ["prod_kashmiri_rose_water", "prod_almond_saffron_oil", "prod_mongra_saffron"]
    },
    {
      id: "prod_pure_cow_ghee",
      name: "Kashmir Ayurveda 100% Pure Cow Ghee — Homemade Danedar Ghee (500g)",
      slug: "kashmir-ayurveda-pure-homemade-cow-ghee-500g",
      shortDesc: "100% pure, aromatic homemade Kashmiri Cow Ghee slow-simmered in small batches with zero additives or preservatives.",
      desc: "Prepared in small traditional batches from fresh cultured grass-fed cow butter in Kashmir's green meadows, Kashmir Ayurveda 100% Pure Cow Ghee (Net Wt. 500g) captures the golden danedar granularity, rich nutty aroma, and clean digestibility prized across Ayurvedic nutrition. Completely free from preservatives, vegetable fats, or artificial color—ideal for daily meals, saffron milk, children's growth, and classical Ayurvedic Panchakarma rituals.",
      mrp: 990,
      price: 849,
      sku: "KA-GHE-500",
      stock: 44,
      catId: "cat_herbs",
      weight: "500g Airtight Jar",
      variants: [
        { label: "500g Airtight Jar", weight: "500g", mrp: 990, sellingPrice: 849, sku: "KA-GHE-500", stock: 44 },
        { label: "1kg Family Value (2 x 500g)", weight: "1kg", mrp: 1890, sellingPrice: 1590, sku: "KA-GHE-1000", stock: 20 }
      ],
      images: [
        "/assets/aistudio/file_00000000b56482119e3c4a9a2f453a7f_a6a105da.png",
        "/assets/aistudio/file_00000000898c821186c6c2e6f2b6014a_12b40562.png"
      ],
      videos: [],
      ingredients: "100% Pure Cultured Cow Milk Fat (Homemade Clarified Cow Ghee — Zero Additives)",
      usage: "Drizzle 1 teaspoon over warm rice, khichdi, rotis, or blend a drop with warm milk and saffron threads; suitable for high-heat tadka and daily nutrition.",
      benefits: [
        "Pure & Natural Danedar Texture: Slow-clarified small batches with authentic granular grain.",
        "Rich in Fat-Soluble Vitamins A, D, E & K: Nourishes digestion, immunity, and joint lubrication.",
        "Zero Additives or Preservatives: Pure cultured grass-fed cow butter with clean high smoke point.",
        "Authentic Ayurvedic Anupana: Enhances absorption of saffron, shilajit, and herbal churnas."
      ],
      specs: [
        { key: "Net Weight", value: "500g Sealed Jar" },
        { key: "Preparation", value: "Small-Batch Traditional Cultured Cow Ghee" },
        { key: "Purity", value: "100% Pure · No Additives · Veg Certified" },
        { key: "Shelf Life", value: "12 Months (Store Cool & Dry)" }
      ],
      rating: 4.9,
      reviews: 32,
      seoTitle: "Buy Kashmir Ayurveda 100% Pure Homemade Cow Ghee 500g | Cultured Danedar",
      seoDesc: "Order 100% Pure Homemade Cow Ghee (500g) from Kashmir Ayurveda. Rich golden aroma, zero additives, and naturally granular texture for daily wellness.",
      related: ["prod_himalayan_shilajit", "prod_white_sulai_honey", "prod_mongra_saffron"]
    },
    {
      id: "prod_kashmiri_apple_chips",
      name: "Kashmiri Apple Chips Dehydrated — 100% Natural Crisp Fruit Snacks (50g)",
      slug: "kashmiri-apple-chips-dehydrated-50g",
      shortDesc: "Handpicked valley Kashmiri apples gently dehydrated with zero added sugar, zero frying, and zero preservatives.",
      desc: "Handpicked during peak autumn harvest in Shopian and Pulwama apple orchards, Kashmir Ayurveda Kashmiri Apple Chips (Net Wt. 50g) are sliced thin and gently low-temperature dehydrated to preserve natural crispiness, bright sweet-tart orchard flavor, and wholesome dietary fiber. With zero added sugar, zero oil frying, and zero preservatives, it makes the purest guilt-free crunch for kids' tiffins, office desks, and evening Kahwa pairings.",
      mrp: 349,
      price: 269,
      sku: "KA-APL-50",
      stock: 72,
      catId: "cat_dryfruits",
      weight: "50g Collector Jar / Tin",
      variants: [
        { label: "50g Jar / Tin", weight: "50g", mrp: 349, sellingPrice: 269, sku: "KA-APL-50", stock: 72 },
        { label: "Twin Pack (2 x 50g)", weight: "100g", mrp: 660, sellingPrice: 499, sku: "KA-APL-100", stock: 34 },
        { label: "Family Pantry Pack (4 x 50g)", weight: "200g", mrp: 1290, sellingPrice: 949, sku: "KA-APL-200", stock: 18 }
      ],
      images: [
        "/assets/aistudio/file_000000009f2881fa8e39a8e132f9c001_850649f1.png",
        "/src/assets/images/apple_chips_tin_studio_1796992681139.jpg",
        "/assets/aistudio/file_00000000587c820b9f816bf659bf1168_1d3c173f.png"
      ],
      videos: [],
      ingredients: "100% Pure Dehydrated Kashmiri Apples (Zero Added Sugar, Zero Oil, Zero Preservatives)",
      usage: "Enjoy straight from the jar as a crisp anytime snack, pack in lunchboxes, or crumble over morning oatmeal and yogurt bowls.",
      benefits: [
        "100% Pure Fruit — Zero Added Sugar or Oil: Air-dehydrated crisp rings, never deep-fried.",
        "Rich in Natural Dietary Fiber (10g/100g): Supports clean digestion and sustained light snacking.",
        "Handpicked Kashmir Valley Apples: Preserves orchard sweetness, vitamins & crisp crunch.",
        "Resealable Freshness Pack: Stays crunchy without chemical preservatives or sulfites."
      ],
      specs: [
        { key: "Net Weight", value: "50g Resealable Jar / Tin" },
        { key: "Ingredient", value: "100% Dehydrated Kashmiri Red Apples" },
        { key: "Nutrition Highlights", value: "10g Fiber / 100g · Zero Added Sugar" },
        { key: "Shelf Life", value: "9 Months (Keep Tightly Sealed)" }
      ],
      rating: 4.9,
      reviews: 27,
      seoTitle: "Buy Kashmiri Apple Chips Dehydrated 50g | 100% Natural No Added Sugar",
      seoDesc: "Shop crispy 100% natural Kashmiri Apple Chips (Dehydrated, Net Wt. 50g). Handpicked Kashmir orchard apples with zero added sugar and zero preservatives.",
      related: ["prod_mamra_almonds", "prod_snow_walnuts", "prod_kashmiri_kehwa_sugarfree"]
    }
  ];

  const insertNewProdStmt = db.prepare(`
    INSERT INTO products (
      id, name, slug, short_description, description, mrp, selling_price, discount_percent,
      sku, stock_quantity, low_stock_threshold, category_id, weight, variants_json, images_json, videos_json,
      ingredients, usage_instructions, benefits_json, specifications_json, rating_avg, review_count,
      seo_title, seo_description, related_ids_json,
      is_featured, is_best_seller, is_new_arrival, is_special_offer, is_active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 1, 1, 1, ?)
  `);

  for (const np of newProductsToEnsure) {
    const exists = db.prepare("SELECT id FROM products WHERE id = ? OR slug = ?").get(np.id, np.slug);
    if (!exists) {
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const discount = Math.round(((np.mrp - np.price) / np.mrp) * 100);
      insertNewProdStmt.run(
        np.id,
        np.name,
        np.slug,
        np.shortDesc,
        np.desc,
        np.mrp,
        np.price,
        discount,
        np.sku,
        np.stock,
        10,
        np.catId,
        np.weight,
        JSON.stringify(np.variants),
        JSON.stringify(np.images),
        JSON.stringify(np.videos || []),
        np.ingredients,
        np.usage,
        JSON.stringify(np.benefits),
        JSON.stringify(np.specs),
        np.rating,
        np.reviews,
        np.seoTitle,
        np.seoDesc,
        JSON.stringify(np.related),
        now
      );
    }
  }

  // Enrich Search Engine Optimized titles & descriptions for flagship products & categories
  const seoUpgrades = [
    {
      id: "prod_mongra_saffron",
      seoTitle: "Kashmiri Mongra Saffron (0.5g–10g) | 100% Pure Grade-A1 Kesar",
      seoDesc: "Buy 100% Pure Kashmiri Mongra Saffron (कश्मीरी मोगरा सैफ्रन) direct from Pampore in 0.5g, 1g, 2g, 5g & 10g packs. GI-tagged Grade-A1 kesar for mood, glow & immunity."
    },
    {
      id: "prod_pampore_lacha_saffron",
      seoTitle: "Organic Kesar (2g–10g) | Authentic Whole Pampore Lacha Saffron",
      seoDesc: "Buy Organic Kesar (ऑर्गेनिक केसर) — 100% pure uncut Pampore Lacha saffron filaments in 2g, 5g & 10g jars for biryani, kheer, kahwa & daily milk."
    },
    {
      id: "prod_royal_reserve_mongra_saffron",
      seoTitle: "Mongra Kashmiri Saffron Royal Reserve Gold Tin (1g–10g) | >260 Crocin",
      seoDesc: "Shop 100% Pure Mongra Kashmiri Saffron (मोगरा कश्मीरी सैफ्रन) in UV-shielded brushed gold tins (1g, 2g, 5g & 10g). Over 260 crocin first-pick Pampore harvest."
    },
    {
      id: "prod_maternal_kesar_wellness",
      seoTitle: "Premium Kashmiri Saffron for Milk & Maternal Care (1g–4g) | 100% Pure",
      seoDesc: "Order lab-tested Premium Kashmiri Saffron (प्रीमियम कश्मीरी सैफ्रन) for warm milk & maternal nutrition. 100% pure Pampore jar with brass dosing spoon."
    },
    {
      id: "prod_saffron_ritual_box",
      seoTitle: "Premium Kashmiri Saffron Gift Box | Pure Kesar, Kahwa & Sulai Honey",
      seoDesc: "Shop Premium Kashmiri Saffron (प्रीमियम कश्मीरी सैफ्रन) Harvest Gift Box featuring 2g Grade-A1 Kesar, Royal Kashmiri Kahwa & Raw White Sulai Honey."
    },
    {
      id: "prod_almond_saffron_oil",
      seoTitle: "Premium Kashmiri Saffron & Badam Facial Glow Oil (50ml) | Kumkumadi",
      seoDesc: "Wood-pressed Kashmiri Badam Rogan infused with Premium Kashmiri Saffron (प्रीमियम कश्मीरी सैफ्रन) for overnight skin radiance and natural hydration."
    },
    {
      id: "prod_kumkumadi_oil",
      seoTitle: "Mongra Kashmiri Saffron & Cedarwood Abhyanga Oil (100ml) | Pure Care",
      seoDesc: "Warming Ayurvedic Abhyanga body massage oil infused with Mongra Kashmiri Saffron (मोगरा कश्मीरी सैफ्रन), Deodar cedarwood & cold-pressed almond oil."
    },
    {
      id: "prod_sea_buckthorn_juice",
      seoTitle: "Buy Pure Ladakh Sea Buckthorn Juice 500ml (सीबकथॉर्न जूस) | Omega-7",
      seoDesc: "100% pure cold-extracted Leh-Ladakh Sea Buckthorn Juice (सीबकथॉर्न जूस) 500ml with zero added sugar, rich in Vitamin C & rare plant Omega 3, 6, 7, 9."
    },
    {
      id: "prod_sea_buckthorn_elixir",
      seoTitle: "Ladakh Wild Sea Buckthorn Pulp Elixir | Pure Omega-7 Superfruit",
      seoDesc: "Cold-pressed Leh-Ladakh Sea Buckthorn Pulp Elixir (सीबकथॉर्न पल्प) packed with bioavailable Vitamin C, carotenoids & plant Omega-7 for immunity & skin glow."
    },
    {
      id: "prod_ladakh_dried_seabuckthorn",
      seoTitle: "Buy Ladakh Sun-Dried Sea Buckthorn Berries | Natural Vitamin C",
      seoDesc: "Whole solar-dried Leh-Ladakh wild Sea Buckthorn Berries (लद्दाख सीबकथॉर्न बेरी) rich in Vitamin C and Omega-7 for immunity teas & smoothies."
    },
    {
      id: "prod_himalayan_shilajit",
      seoTitle: "Pure Himalayan Shilajit Resin (प्योर शिलाजीत) | NABL Tested >72% Fulvic",
      seoDesc: "Buy original pure Shilajit resin from 16,000+ ft Himalayas. NABL heavy-metal tested & Triphala purified for daily energy, stamina & vitality."
    },
    {
      id: "prod_white_sulai_honey",
      seoTitle: "Buy Kashmiri White Sulai Raw Honey | Unheated NMR Tested Forest Honey",
      seoDesc: "Pure unheated Kashmiri White Sulai Honey (कश्मीरी सफेद सुलई शहद) harvested from wild Himalayan blossoms. NMR tested raw forest nectar for immunity & Kahwa."
    },
    {
      id: "prod_royal_kahwa",
      seoTitle: "Organic Kesar Kashmiri Kahwa Tea (100g Tin) | Spiced Saffron Green Tea",
      seoDesc: "Authentic Organic Kesar (ऑर्गेनिक केसर) Kashmiri Kahwa green tea blended with pure Pampore saffron threads, green cardamom, cinnamon & rose petals."
    },
    {
      id: "prod_mamra_almonds",
      seoTitle: "Buy Authentic Kashmiri Mamra Almonds (मामरा बादाम) | High-Oil Pulwama",
      seoDesc: "Unbleached heirloom Kashmiri Mamra Almonds with ~50% natural almond oil from Pulwama orchards for daily brain nutrition and clean energy."
    },
    {
      id: "prod_snow_walnuts",
      seoTitle: "Buy Snow-White Kashmiri Kagzi Walnuts (कश्मीरी अखरोट गिरी) | Omega-3",
      seoDesc: "Hand-cracked extra-light Kashmiri Kagzi walnut kernels (कागज़ी अखरोट) from Anantnag, naturally unbleached and rich in plant-based Omega-3."
    },
    {
      id: "prod_lavender_essential_oil",
      seoTitle: "Organic Kashmir Lavender Essential Oil (ऑर्गेनिक एसेंशियल ऑयल्स) | Pampore",
      seoDesc: "Buy 100% pure steam-distilled organic Kashmir lavender essential oil from Pampore & Bhaderwah for deep sleep, aromatherapy stress relief & hair care."
    },
    {
      id: "prod_badam_almond_oil",
      seoTitle: "Pure Kashmiri Badam Almond Oil (Badam Rogan) | Organic Wood-Pressed Oil",
      seoDesc: "Shop cold wood-pressed organic Kashmiri Badam Almond Oil (बादाम का तेल) rich in Vitamin E for skin glow, infant massage, hair strength & bedtime milk."
    }
  ];

  const updateProdSeoStmt = db.prepare("UPDATE products SET seo_title = ?, seo_description = ? WHERE id = ?");
  for (const s of seoUpgrades) {
    updateProdSeoStmt.run(s.seoTitle, s.seoDesc, s.id);
  }

  // Consolidate retail & wholesale saffron to strictly 3 core products (zero keyword cannibalization)
  const consolidatedSaffronProducts = [
    {
      id: "prod_mongra_saffron",
      name: "Mogra Saffron — 100% Pure Kashmiri Mongra Kesar (0.5g–10g)",
      shortDesc: "100% Pure GI-tagged Grade-A1 Kashmiri Mogra Saffron (मोगरा सैफ्रन) from Gundbal, Pampore — deep crimson stigma tips (>240 Crocin) in 0.5g to 10g packs.",
      desc: "Cultivated on the mineral-rich Karewa alluvial terraces of Gundbal, Pampore (GI-tagged Saffron Town of Kashmir), Kashmir Ayurveda Mogra Saffron — 100% Pure Organic Grade-A1 Kashmiri Mongra Kesar contains strictly deep crimson stigma tips with zero yellow style fillers—unlike Lacha saffron. Consolidating Pure Red Fresh, Organic Mogra, and Royal Reserve first-harvest strands (>240 to >260 crocin strength), each ISO-3632 Grade-I batch is available in 0.5g (₹419), 1g (₹749), 2g (₹1,390), 5g (₹3,250), 10g (₹6,290), and 20g MOQ bulk packs for mood balance, radiant skin, restorative sleep, memory, and maternal wellness.",
      mrp: 1650,
      price: 1390,
      weight: "2g Glass Jar",
      seoTitle: "Mogra Saffron | Buy Pure Kashmiri Mongra Kesar Online (0.5g–10g) | Kashmir Ayurveda",
      seoDesc: "Buy 100% Pure Mogra Saffron (मोगरा सैफ्रन / कश्मीरी मोंगरा केसर) from Pampore. Pure Red Fresh, Organic Mogra & Royal Reserve Grade-A1 stigmas in 0.5g–10g packs.",
      variants: [
        { label: "0.5g Trial Glass Vial", weight: "0.5g", mrp: 490, sellingPrice: 419, sku: "KA-SAF-05G", stock: 54 },
        { label: "1g Apothecary Jar", weight: "1g", mrp: 890, sellingPrice: 749, sku: "KA-SAF-1G", stock: 45 },
        { label: "2g Apothecary Jar", weight: "2g", mrp: 1650, sellingPrice: 1390, sku: "KA-SAF-2G", stock: 64 },
        { label: "5g Collector Tin", weight: "5g", mrp: 3900, sellingPrice: 3250, sku: "KA-SAF-5G", stock: 22 },
        { label: "10g Family Reserve Tin", weight: "10g", mrp: 7500, sellingPrice: 6290, sku: "KA-SAF-10G", stock: 14 },
        { label: "20g Bulk Wholesale Pack (MOQ)", weight: "20g", mrp: 8200, sellingPrice: 6850, sku: "KA-SAF-20G", stock: 25 }
      ],
      related: ["prod_premium_kashmiri_saffron_jar", "prod_pampore_lacha_saffron", "prod_royal_kahwa"]
    },
    {
      id: "prod_premium_kashmiri_saffron_jar",
      name: "Premium Kashmiri Saffron — 100% Pure Organic Kesar (0.5g–10g)",
      shortDesc: "Buy 100% original Premium Kashmiri Saffron (प्रीमियम कश्मीरी सैफ्रन), From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood from Pampore. Free delivery · 7-day returns.",
      desc: "Harvested in the crisp dawn mist of Gundbal, Pampore, Premium Kashmiri Saffron (प्रीमियम कश्मीरी सैफ्रन / ऑर्गेनिक केसर) brings together our GI-tagged, pesticide-free organic, natural shade-dried, and daily Kesar milk & puja Pure Kesari reserves into one authoritative product page. Available from Rs. 499.00 (Regular price Rs. 599.00) in 0.5g Express Trial Vials up to 1g (₹789), 2g (₹1,479), 5g (₹3,450), 10g (₹6,590), and 20g bulk packs—ideal for maternal wellness, warm saffron milk, Kahwa tea, royal biryani, and glowing skincare.",
      mrp: 599,
      price: 499,
      weight: "0.5g Express Trial Vial",
      seoTitle: "Buy Kashmiri Saffron(Kesar) Online at best price | Premium Kashmiri Saffron",
      seoDesc: "Buy 100% original Premium Kashmiri Saffron (प्रीमियम कश्मीरी सैफ्रन), From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood. GI-tagged, Natural & Pure Kesari from Pampore. Free delivery · 7-day returns.",
      variants: [
        { label: "0.5g Express Trial Vial", weight: "0.5g", mrp: 599, sellingPrice: 499, sku: "KA-PKS-05G", stock: 75 },
        { label: "1g Reserve Glass Jar", weight: "1g", mrp: 940, sellingPrice: 789, sku: "KA-PKS-1G", stock: 50 },
        { label: "2g Reserve Glass Jar", weight: "2g", mrp: 1750, sellingPrice: 1479, sku: "KA-PKS-2G", stock: 38 },
        { label: "5g Collector Tin", weight: "5g", mrp: 4150, sellingPrice: 3450, sku: "KA-PKS-5G", stock: 19 },
        { label: "10g Heritage Reserve Tin", weight: "10g", mrp: 7900, sellingPrice: 6590, sku: "KA-PKS-10G", stock: 14 },
        { label: "20g Bulk Wholesale Pack (MOQ)", weight: "20g", mrp: 8500, sellingPrice: 7100, sku: "KA-PKS-20G", stock: 25 }
      ],
      related: ["prod_mongra_saffron", "prod_pampore_lacha_saffron", "prod_almond_saffron_oil"]
    },
    {
      id: "prod_pampore_lacha_saffron",
      name: "Kashmiri Lachha Saffron — Organic Whole Pampore Filaments (2g–10g)",
      shortDesc: "Authentic Kashmiri Lachha Saffron (कश्मीरी लच्छा सैफ्रन) — uncut organic whole crimson-gold filaments & culinary saffron for biryani, kheer, mithai & daily milk.",
      desc: "Handpicked on the Karewa terraces of Gundbal, Pampore, Kashmiri Lachha Saffron (कश्मीरी लच्छा सैफ्रन / ऑर्गेनिक केसर) preserves the complete uncut crimson stigma attached to its natural golden floral style—alongside culinary half-cut and long-strand traditions for authentic Hyderabadi biryani, Kashmiri Wazwan, kheer, sweets, and daily kesar milk. Packed cleanly in 2g (₹1,149), 5g (₹2,750), 10g (₹5,190), and 20g bulk wholesale lots (₹2,550).",
      mrp: 1390,
      price: 1149,
      weight: "2g Glass Jar",
      seoTitle: "Kashmiri Lachha Saffron | Buy Authentic Whole Pampore Kesar (2g–10g) | Kashmir Ayurveda",
      seoDesc: "Buy Kashmiri Lachha Saffron (कश्मीरी लच्छा सैफ्रन) & Organic Kesar direct from Pampore. Pure uncut crimson-gold filaments for biryani, kheer, sweets & HoReCa bulk orders.",
      variants: [
        { label: "2g Apothecary Jar", weight: "2g", mrp: 1390, sellingPrice: 1149, sku: "KA-LAC-2G", stock: 48 },
        { label: "5g Culinary Tin", weight: "5g", mrp: 3290, sellingPrice: 2750, sku: "KA-LAC-5G", stock: 34 },
        { label: "10g Family Feast Pack", weight: "10g", mrp: 6200, sellingPrice: 5190, sku: "KA-LAC-10G", stock: 18 },
        { label: "20g Bulk Wholesale Pack (MOQ)", weight: "20g", mrp: 3200, sellingPrice: 2550, sku: "KA-LAC-20G", stock: 30 }
      ],
      related: ["prod_mongra_saffron", "prod_premium_kashmiri_saffron_jar", "prod_royal_kahwa"]
    }
  ];

  const updateCoreSaffronStmt = db.prepare(`
    UPDATE products
    SET name = ?, short_description = ?, description = ?, mrp = ?, selling_price = ?, discount_percent = ?,
        weight = ?, seo_title = ?, seo_description = ?, variants_json = ?, related_ids_json = ?, is_active = 1
    WHERE id = ?
  `);
  for (const sp of consolidatedSaffronProducts) {
    const disc = Math.round(((sp.mrp - sp.price) / sp.mrp) * 100);
    updateCoreSaffronStmt.run(
      sp.name,
      sp.shortDesc,
      sp.desc,
      sp.mrp,
      sp.price,
      disc,
      sp.weight,
      sp.seoTitle,
      sp.seoDesc,
      JSON.stringify(sp.variants),
      JSON.stringify(sp.related),
      sp.id
    );
  }

  // Ensure distinctive curated saffron & gift products remain active
  const restoredSaffronIds = [
    "prod_royal_reserve_mongra_saffron",
    "prod_maternal_kesar_wellness",
    "prod_saffron_ritual_box",
    "prod_saffron_half_cut",
    "prod_super_negin_saffron"
  ];
  const restoreSaffronStmt = db.prepare("UPDATE products SET is_active = 1 WHERE id = ?");
  for (const resId of restoredSaffronIds) {
    restoreSaffronStmt.run(resId);
  }

  // Deactivate duplicate/overlapping saffron listings to eliminate SEO keyword cannibalization (handled via 301 redirects)
  const deprecatedSaffronIds = [
    "prod_organic_mogra_kashmiri_saffron",
    "prod_pure_red_fresh_saffron",
    "prod_buy_now_kashmiri_saffron",
    "prod_kashmiri_gi_tag_saffron",
    "prod_natural_kashmiri_saffron",
    "prod_ka_premium_pure_kesari",
    "prod_organic_premium_kashmiri_saffron"
  ];
  const deactivateSaffronStmt = db.prepare("UPDATE products SET is_active = 0 WHERE id = ?");
  for (const depId of deprecatedSaffronIds) {
    deactivateSaffronStmt.run(depId);
  }

  // Ensure all non-saffron products have rich, unique descriptions and SEO titles/descriptions
  const otherProductEnrichments = [
    {
      id: "prod_royal_kahwa",
      name: "Organic Kesar Kashmiri Kahwa Tea — Spiced Saffron Green Tea (100g)",
      desc: "Hand-blended in Pampore using delicate Himalayan whole-leaf green tea, 100% pure GI-tagged Kashmiri Mongra saffron threads, Malabar green cardamom pods, wild cinnamon bark, clove, and shaved Pulwama Mamra almonds. Each aromatic 100g airtight collector tin yields 45–50 soothing cups crafted to warm winter evenings, support clean digestion, and restore calm vitality without artificial tea dust or synthetic flavorings.",
      seoTitle: "Organic Kesar Kashmiri Kahwa Tea (100g Tin) | Spiced Saffron Green Tea | Kashmir Ayurveda",
      seoDesc: "Buy Organic Kesar Kashmiri Kahwa green tea blended with pure Pampore saffron, green cardamom, cinnamon & Mamra almonds. Fresh 100g collector tin with pan-India shipping."
    },
    {
      id: "prod_almond_saffron_oil",
      name: "Premium Kashmiri Saffron & Sweet Almond Facial Glow Oil (50ml)",
      desc: "Inspired by classical Ayurvedic Kumkumadi Tailam, this feather-light nighttime facial glow oil slow-infuses GI-tagged Pampore Mongra saffron stigmas into cold wood-pressed Pulwama Mamra Sweet Almond oil (Badam Rogan), wild rosehip, and lotus seed extracts. Rich in natural crocin antioxidants and Vitamin E, just 3–4 drops before sleep nourish dry skin, soften fine lines, and impart a healthy natural radiance.",
      seoTitle: "Premium Kashmiri Saffron & Badam Facial Glow Oil (50ml) | Kumkumadi | Kashmir Ayurveda",
      seoDesc: "Wood-pressed Kashmiri Badam Rogan infused with Premium Kashmiri Saffron (प्रीमियम कश्मीरी सैफ्रन) for overnight skin radiance, even tone, and deep natural hydration."
    },
    {
      id: "prod_kumkumadi_oil",
      name: "Mongra Kashmiri Saffron & Cedarwood Abhyanga Body Oil (100ml)",
      desc: "Formulated for warming Ayurvedic Abhyanga self-massage, this deeply restorative body oil pairs cold-pressed sweet almond and black sesame oils with GI-tagged Kashmiri Mongra saffron and steam-distilled Himalayan Deodar cedarwood oil. Ideal for calming post-workout muscle fatigue, soothing winter skin dryness, relaxing tired joints, and grounding evening sleep rituals.",
      seoTitle: "Mongra Kashmiri Saffron & Cedarwood Abhyanga Body Oil (100ml) | Kashmir Ayurveda",
      seoDesc: "Warming Ayurvedic Abhyanga body massage oil infused with Mongra Kashmiri Saffron, Deodar cedarwood & cold-pressed almond oil for joint comfort & deep relaxation."
    },
    {
      id: "prod_himalayan_shilajit",
      name: "Pure Himalayan Gold-Grade Shilajit Resin",
      desc: "Sourced from rocky mountain crevices above 16,000 feet in the Greater Himalayas and purified slowly using traditional Ayurvedic Shodhana with Triphala kwath and pure spring water. Independently NABL laboratory-tested for heavy metals and standardized for >72% fulvic acid and 84+ ionic trace minerals, each 20g smoked glass jar includes a brass dosing spoon for daily stamina, muscle recovery, and natural vitality.",
      seoTitle: "Pure Himalayan Gold-Grade Shilajit Resin (20g) | NABL Tested >72% Fulvic | Kashmir Ayurveda",
      seoDesc: "Buy 100% pure Himalayan Gold-Grade Shilajit Resin purified in Triphala kwath. NABL heavy-metal tested (>72% fulvic acid) with brass dosing spoon for daily stamina."
    },
    {
      id: "prod_white_sulai_honey",
      name: "Kashmiri White Sulai Raw Forest Honey",
      desc: "Harvested once each late autumn when wild Sulai (Plectranthus rugosus) blossoms blanket the Himalayan foothills of Pulwama and Anantnag, this rare mono-floral raw forest honey is cold-extracted below hive temperature and never ultra-filtered or heated. Creamy pearlescent texture, delicate floral sweetness, and NMR-verified zero sugar adulteration make it ideal for empty-stomach immunity and Kashmiri Kahwa.",
      seoTitle: "Kashmiri White Sulai Raw Forest Honey | Unheated NMR Tested | Kashmir Ayurveda",
      seoDesc: "Buy pure unheated Kashmiri White Sulai Raw Honey harvested from Pulwama forest blossoms. NMR purity tested mono-floral honey with natural pollen & enzymes."
    },
    {
      id: "prod_mamra_almonds",
      name: "Kashmiri Heritage Mamra Almonds",
      desc: "Unlike irrigated commercial California almonds, heirloom non-pareil Kashmiri Mamra almonds grown in Pulwama orchards retain nearly 50% natural cold almond oil, rich Vitamin E, and sweet crisp crunch. Unbleached and never roasted or salted, soaking 5–7 Mamra kernels overnight and pairing with warm saffron milk provides sustained mental energy and heart-healthy plant nutrition.",
      seoTitle: "Kashmiri Heritage Mamra Almonds (500g) | High-Oil Pulwama Orchards | Kashmir Ayurveda",
      seoDesc: "Buy unbleached Kashmiri Mamra Almonds (मामरा बादाम) direct from Pulwama with ~50% natural almond oil for brain nutrition, kids' immunity & warm saffron milk."
    },
    {
      id: "prod_sea_buckthorn_elixir",
      name: "Ladakh Wild Sea Buckthorn Pulp Elixir",
      desc: "Wild-harvested at 11,500 feet in the Nubra and Leh valleys of Ladakh, this concentrated Sea Buckthorn (Hippophae rhamnoides) pulp elixir is cold-pressed within hours of harvest to preserve bioavailable Vitamin C, plant Omega-7 (palmitoleic acid), Omega-3, 6, 9, and natural carotenoids. Completely free from refined sugar or synthetic colors, 20ml diluted in water supports skin repair, mucosal comfort, and year-round immunity.",
      seoTitle: "Ladakh Wild Sea Buckthorn Pulp Elixir | Pure Omega-7 Superfruit | Kashmir Ayurveda",
      seoDesc: "Buy cold-pressed Leh-Ladakh Sea Buckthorn Pulp Elixir packed with natural Vitamin C, carotenoids & rare plant Omega-7 for immunity, digestion & skin health."
    },
    {
      id: "prod_ashwagandha_root",
      name: "Wild Himalayan Ashwagandha & Chamomile Calm",
      desc: "Crafted with Nagori-grade Himalayan Ashwagandha root (Withania somnifera) standardized for natural withanolides and gently paired with whole dried Pahalgam chamomile blossoms. This caffeine-free evening adaptogenic infusion helps balance daily cortisol stress, soothe restless minds, and nourish restful overnight recovery when steeped in warm water or milk.",
      seoTitle: "Wild Himalayan Ashwagandha & Chamomile Calm Infusion | Kashmir Ayurveda",
      seoDesc: "Caffeine-free Ayurvedic adaptogen blend pairing Himalayan Ashwagandha root with whole Kashmir chamomile flowers for stress balance & restful night calm."
    },
    {
      id: "prod_snow_walnuts",
      name: "Snow-White Kashmiri Kagzi Walnut Kernels",
      desc: "Hand-cracked to order from paper-shelled Kashmiri Kagzi walnuts harvested in Anantnag and Shopian orchards, these extra-light butterfly halves retain abundant plant-based Omega-3 fatty acids, natural biotin, and fresh sweet walnut oil. Zero chemical bleaching or sulfur fumigation—eat 2–3 halves daily for cardiovascular wellness, cognitive focus, and clean protein.",
      seoTitle: "Snow-White Kashmiri Kagzi Walnut Kernels (अखरोट गिरी) | Omega-3 | Kashmir Ayurveda",
      seoDesc: "Buy hand-cracked extra-light Kashmiri Kagzi Walnut kernels from Anantnag. Unbleached, rich in plant Omega-3 & natural oil with fast India-wide delivery."
    },
    {
      id: "prod_acacia_honey",
      name: "Kashmir Valley Raw Acacia Honey",
      desc: "Collected by artisanal beekeepers during the brief spring bloom of wild white Acacia (Robinia pseudoacacia) groves across Kupwara and Baramulla valleys. Naturally high in fructose so it stays liquid and crystal-clear for months without heating, this mild delicate blossom honey pairs cleanly with herbal teas, morning oats, and children's daily nutrition.",
      seoTitle: "Kashmir Valley Raw Acacia Honey | Crystal-Clear Spring Harvest | Kashmir Ayurveda",
      seoDesc: "Shop unheated Kashmir Valley Raw Acacia Honey from Kupwara spring blossoms. Naturally liquid, mild floral taste & NMR tested for 100% purity."
    }
  ];
  const updateOtherRichStmt = db.prepare(
    "UPDATE products SET name = ?, description = ?, seo_title = ?, seo_description = ? WHERE id = ?"
  );
  for (const item of otherProductEnrichments) {
    updateOtherRichStmt.run(item.name, item.desc, item.seoTitle, item.seoDesc, item.id);
  }

  const catSeoUpgrades = [
    {
      id: "cat_saffron",
      seoTitle: "Buy Original Kashmiri Mongra Saffron Online | 1g, 2g & 5g Pampore Kesar Price",
      seoDesc: "Shop authentic Pampore Kashmiri Mongra Saffron (शुद्ध कश्मीरी केसर) direct from Kashmir. Compare 1g, 2g, 5g saffron price per gram, purity test & benefits."
    },
    {
      id: "cat_seabuckthorn",
      seoTitle: "Ladakh Sea Buckthorn Juice, Pulp & Dried Berries (सीबकथॉर्न) | Shop",
      seoDesc: "Shop 100% pure cold-extracted Leh-Ladakh Sea Buckthorn Juice, Omega-7 Pulp Elixir & Sun-Dried Berries with zero added sugar."
    },
    {
      id: "cat_oils",
      seoTitle: "Organic Essential Oils & Cold-Pressed Kashmiri Oils (Badam, Walnut, Apricot, Lavender)",
      seoDesc: "Buy 100% pure organic essential oils & wood-pressed Kashmiri oils: Badam Almond Oil, Kagzi Walnut Oil, Himalayan Apricot Oil & Pampore Lavender Essential Oil."
    },
    {
      id: "cat_herbs",
      seoTitle: "Kashmiri Herbs, Lavender Buds & Himalayan Ashwagandha Botanicals",
      seoDesc: "Explore pure Kashmir Sun-Dried Lavender Buds (लैवेंडर बड्स), wild Himalayan Ashwagandha root & artisanal Ayurvedic botanicals."
    },
    {
      id: "cat_shilajit",
      seoTitle: "Pure Himalayan Shilajit Resin (प्योर शिलाजीत) | NABL Tested >72% Fulvic",
      seoDesc: "Shop original pure Shilajit resin purified in Triphala kwath & NABL heavy-metal tested for stamina, muscle strength & athletic recovery."
    },
    {
      id: "cat_honey",
      seoTitle: "Raw Kashmiri White Sulai & Acacia Forest Honey | NMR Purity Tested",
      seoDesc: "Shop unheated, single-origin Kashmiri White Sulai raw honey & Himalayan Acacia blossom honey harvested in Pulwama & Kupwara."
    },
    {
      id: "cat_dryfruits",
      seoTitle: "Kashmiri Mamra Almonds & Kagzi Walnut Kernels | Farm-Direct Dry Fruits",
      seoDesc: "Buy unbleached high-oil Kashmiri Mamra almonds and snow-white Kagzi walnut butterfly halves direct from Pulwama & Anantnag."
    },
    {
      id: "cat_kahwa",
      seoTitle: "Authentic Kashmiri Kahwa & Organic Saffron Green Tea Collection",
      seoDesc: "Shop Royal Pampore Kesar Kashmiri Kahwa and Sugar-Free Kashmiri Kehwa tins blended with green cardamom, cinnamon & almonds."
    }
  ];

  const updateCatSeoStmt = db.prepare("UPDATE categories SET seo_title = ?, seo_description = ? WHERE id = ?");
  for (const c of catSeoUpgrades) {
    updateCatSeoStmt.run(c.seoTitle, c.seoDesc, c.id);
  }

  db.prepare("UPDATE categories SET image_url = ? WHERE id = ?").run(
    "/assets/aistudio/file_00000000c5588208b02cce5a84f9af0c_f13fb1c5.png",
    "cat_shilajit"
  );
  db.prepare("UPDATE categories SET image_url = ? WHERE id = ?").run(
    "/src/assets/images/acacia_honey_jar_studio_1796992678801.jpg",
    "cat_honey"
  );

  // Upgrade home page SEO title/description cleanly in existing SQLite site_settings
  const siteRow = db.prepare("SELECT value FROM site_settings WHERE key = 'main'").get();
  if (siteRow && siteRow.value) {
    try {
      const parsedSettings = JSON.parse(siteRow.value);
      const nextTitle = "Kashmir Ayurveda | Pure Kashmiri Mongra Saffron, Pampore Kesar, Shilajit & Oils";
      const nextDesc = "Buy original Kashmiri Mongra Saffron (असली कश्मीरी केसर) direct from Pampore, Kashmir. Check 1g/2g/5g saffron price in India, purity guide, Shilajit & organic oils.";
      if (parsedSettings.seoTitle !== nextTitle || parsedSettings.seoDescription !== nextDesc) {
        parsedSettings.seoTitle = nextTitle;
        parsedSettings.seoDescription = nextDesc;
        db.prepare("UPDATE site_settings SET value = ? WHERE key = 'main'").run(JSON.stringify(parsedSettings));
      }
    } catch {
      // Ignore malformed settings JSON
    }
  }

  // Seed comprehensive informational & backlink-worthy SEO guides in blog_posts
  const seoBlogs = [
    {
      id: "blg_saffron_guide_2026",
      title: "Health Benefits of Organic Kashmiri Mongra Saffron & Price Per Gram Guide",
      slug: "health-benefits-of-kashmiri-mongra-saffron-and-price-per-gram",
      excerpt: "Explore the clinically studied health benefits of saffron (केसर के फायदे), why Pampore kesar commands a GI tag, and how to compare authentic Indian saffron price per gram online.",
      content: "Why Kashmiri Mongra Saffron Is Prized Worldwide\nCultivated exclusively in the mineral-rich Karewa alluvial soil of Pampore, Pulwama, original Kashmiri saffron (कश्मीरी केसर) contains strictly deep crimson stigma tips without yellow style fillers. Independent ISO-3632 laboratory testing confirms crocin levels exceeding 240 units, natural safranal aroma, and potent picrocrocin flavor.\n\nTrue Indian Saffron Price Per Gram (कश्मीरी मोंगरा सैफरन प्राइस पर ग्राम)\nBecause harvesting 1 kilogram of pure Mongra saffron requires hand-picking over 150,000 purple Crocus sativus flowers before dawn, genuine GI-tagged Pampore kesar typically ranges between ₹650 and ₹800 per gram in retail apothecary jars. Suspiciously cheap saffron priced below ₹300 per gram is frequently dyed safflower, corn silk, or depleted old harvest.\n\nKey Health Benefits of Organic Saffron (बेनिफिट्स ऑफ ऑर्गेनिक सैफरन)\n1. Mood, Sleep & Emotional Balance: Natural crocin and safranal neurotransmitters support stress resilience and deeper rest.\n2. Natural Skin Glow & Radiance: Rich carotenoid antioxidants brighten complexion when steeped in warm milk or Badam Rogan.\n3. Vision, Memory & Vitality: Daily intake of 3–4 soaked strands nourishes cellular retina and cognitive focus.\n4. Maternal & Digestive Wellness: Gentle warming digestive aid treasured across Indian households.",
      imageUrl: "/src/assets/images/hero_kashmir_saffron_1795009089993.jpg",
      author: "Dr. Farooq Ahmad · Pampore Botanical Research Desk",
      daysAgo: 4
    },
    {
      id: "blg_pampore_purity_2026",
      title: "Pampore Kesar vs Imported Saffron: How to Verify Pure Mongra Kesar Online",
      slug: "pampore-kesar-vs-imported-saffron-purity-guide",
      excerpt: "Before buying pure saffron online, compare Pampore Grade-A1 Mongra kesar against Iranian and Spanish strands using water infusion, aroma, and ISO-3632 lab benchmarks.",
      content: "How to Choose the Best Quality Kesar Online\nWhen shoppers search for best kesar online, labels often blur the difference between Kashmiri Mongra, Lacha, and imported Pushal saffron. Unlike multi-part strands containing yellow floral stems, true Grade-A1 Pampore Mongra consists of 100% pure red stigma tips.\n\n3-Minute Home Purity Checklist\n1. Slow Golden Diffusion: Drop 3 strands into lukewarm milk or water. Pure Kashmiri saffron turns water golden-yellow slowly over 10–15 minutes while keeping its crimson color. Fake dyed strands bleed bright neon red instantly and turn white.\n2. Trumpet-Shaped Crimson Strands: Each strand flares naturally like a tiny fluted trumpet at one end.\n3. Floral Honey-Earth Aroma: Pampore kesar emits an unmistakable sweet, earthy safranal aroma—never a medicinal chemical smell.\n\nTransparent Traceability\nEvery Kashmir Ayurveda jar is bottled in tinted glass directly from Gundbal, Pampore (191103) with full batch numbers and lab verification.",
      imageUrl: "/src/assets/images/cat_saffron_1795009090608.jpg",
      author: "Vaidya Sunita Raina · Quality & Pharmacognosy",
      daysAgo: 2
    },
    {
      id: "blg_essential_oils_2026",
      title: "Organic Essential & Wood-Pressed Kashmiri Oils: Lavender, Badam, Walnut & Apricot",
      slug: "organic-kashmiri-essential-oils-lavender-badam-walnut-guide",
      excerpt: "Complete Ayurvedic guide to steam-distilled Bhaderwah Lavender Essential Oil and cold wood-pressed Kashmiri Badam Rogan, Kagzi Walnut, and Himalayan Apricot kernel oils.",
      content: "Why Wood-Pressed & Steam-Distilled Oils Preserve Potency\nRefined supermarket oils use high heat and hexane solvents that strip away delicate Vitamin E, plant Omega-3, and soothing volatile esters. At Kashmir Ayurveda, nuts are cold-pressed below 35°C in traditional kolhus while Kashmiri Lavender (Lavandula angustifolia) is copper steam-distilled in Pampore and Bhaderwah.\n\nDaily Ritual Guide by Oil\n• Kashmiri Badam Almond Oil (बादाम का तेल / Badam Rogan): Unrefined Pulwama Mamra almond oil for infant massage, under-eye radiance, hair roots, and 1 tsp in warm saffron milk.\n• Kagzi Walnut Oil (अखरोट का तेल): Rich in plant Omega-3 and biotin to nourish dry hair follicles and warm stiff winter joints.\n• Himalayan Wild Apricot Oil (खुबानी का तेल / Chulli): Feather-light non-comedogenic oil rich in Vitamins A & E for facial hydration.\n• Kashmir Lavender Essential Oil & Buds: Undiluted calming linalool aroma for sleep diffusers, pillow sachets, and caffeine-free herbal teas.",
      imageUrl: "/src/assets/images/lavender_oil_studio_1796992677612.jpg",
      author: "Kashmir Ayurveda Apothecary Editorial",
      daysAgo: 1
    },
    {
      id: "blg_seabuckthorn_shilajit_2026",
      title: "Ladakh Sea Buckthorn Juice, Dried Berries & Himalayan Shilajit Benefits Guide",
      slug: "ladakh-sea-buckthorn-juice-and-himalayan-shilajit-benefits",
      excerpt: "Discover why high-altitude Leh-Ladakh Sea Buckthorn (Omega-7 & Vitamin C) and Triphala-purified Himalayan Shilajit resin form a complete daily vitality & immunity protocol.",
      content: "High-Altitude Himalayan Botanicals: From Leh-Ladakh to Pampore\nAbove 11,500 feet in Leh-Ladakh, wild Sea Buckthorn bushes (Hippophae rhamnoides / सीबकथॉर्न) survive freezing desert winds by packing dense concentrations of bioavailable Vitamin C, carotenoids, and rare plant Omega-7 fatty acids into vibrant orange berries.\n\nCold-Extracted Sea Buckthorn Juice vs Sun-Dried Berries\n1. Ladakh Sea Buckthorn Juice (500ml) & Pulp Elixir: Zero added sugar, cold-pressed to nourish cellular skin repair, seasonal immunity, and digestive comfort.\n2. Sun-Dried Wild Sea Buckthorn Berries: Naturally tangy whole berries ready for warm herbal infusions, smoothies, and antioxidant trails.\n\nPairing with NABL-Tested Pure Himalayan Shilajit Resin\nPurified traditionally with Triphala kwath and verified above 72% fulvic acid, Pure Himalayan Gold-Grade Shilajit complements Sea Buckthorn and Kashmiri Mongra Saffron to support ATP energy, stamina, and mineral balance—also available together in our 4-in-1 Himalayan Wellness Combo.",
      imageUrl: "/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg",
      author: "Kashmir Ayurveda Clinical Desk",
      daysAgo: 0
    }
  ];

  const insertBlogGuideStmt = db.prepare(`
    INSERT OR IGNORE INTO blog_posts (id, title, slug, excerpt, content, image_url, author, published_at, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const bg of seoBlogs) {
    const pubIso = new Date(Date.now() - bg.daysAgo * 86400 * 1000).toISOString();
    insertBlogGuideStmt.run(bg.id, bg.title, bg.slug, bg.excerpt, bg.content, bg.imageUrl, bg.author, pubIso);
  }

  const countRevStmt = db.prepare("SELECT COUNT(*) as c FROM reviews WHERE product_id = ?");
  const insertSeedRevStmt = db.prepare(`
    INSERT OR IGNORE INTO reviews (id, product_id, user_id, customer_name, rating, title, comment, is_approved, created_at)
    VALUES (?, ?, NULL, ?, ?, ?, ?, 1, ?)
  `);
  for (const [pid, items] of Object.entries(seedReviewsByProduct)) {
    const prodExists = db.prepare("SELECT id FROM products WHERE id = ?").get(pid);
    if (!prodExists) continue;
    const revCount = countRevStmt.get(pid);
    if ((revCount?.c || 0) < 2) {
      for (const item of items) {
        const createdIso = new Date(Date.now() - item.daysAgo * 86400 * 1000).toISOString();
        insertSeedRevStmt.run(item.id, pid, item.name, item.rating, item.title, item.comment, createdIso);
      }
    }
  }
}
__name(ensureProductMediaEnriched, "ensureProductMediaEnriched");
function seedIfEmpty() {
  const catCount = db.prepare("SELECT COUNT(*) as c FROM categories").get();
  if (catCount.c > 0) return;
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const adminEmail = process.env.ADMIN_EMAIL || "admin@kashmirayurveda.in";
  const adminPass = process.env.ADMIN_PASSWORD || "Kashmir@2026";
  db.prepare(`
    INSERT INTO users (id, name, email, phone, password_hash, role, referral_code, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "usr_admin_01",
    "Aarav Dar (Admin)",
    adminEmail.toLowerCase(),
    "+91 94190 11223",
    hashPassword(adminPass),
    "admin",
    "KASHMIRADMIN",
    now
  );
  db.prepare(`
    INSERT INTO users (id, name, email, phone, password_hash, role, referral_code, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "usr_cust_01",
    "Meera Kapoor",
    "meera@example.com",
    "+91 98101 44556",
    hashPassword("Meera@2026"),
    "customer",
    "MEERA10",
    now
  );
  db.prepare(`
    INSERT INTO addresses (id, user_id, label, full_name, phone, line1, line2, city, state, pincode, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "addr_01",
    "usr_cust_01",
    "Home",
    "Meera Kapoor",
    "+91 98101 44556",
    "42 Golf Links Avenue",
    "Near Lodi Gardens",
    "New Delhi",
    "Delhi",
    "110003",
    1
  );
  const categories = [
    {
      id: "cat_saffron",
      name: "Kashmiri Saffron",
      slug: "kashmiri-saffron",
      description: "GI-tagged Grade A1 Mongra saffron hand-harvested in the karewa fields of Pampore.",
      image: "/src/assets/images/cat_saffron_1795009090608.jpg",
      order: 1
    },
    {
      id: "cat_shilajit",
      name: "Himalayan Shilajit",
      slug: "himalayan-shilajit",
      description: "Gold-grade sun-purified Himalayan Shilajit resin rich in fulvic acid and trace minerals.",
      image: "/assets/aistudio/file_00000000c5588208b02cce5a84f9af0c_f13fb1c5.png",
      order: 2
    },
    {
      id: "cat_honey",
      name: "Natural Honey",
      slug: "natural-honey",
      description: "Raw, unheated single-origin Kashmiri White Sulai and Acacia forest honeys.",
      image: "/src/assets/images/acacia_honey_jar_studio_1796992678801.jpg",
      order: 3
    },
    {
      id: "cat_dryfruits",
      name: "Dry Fruits & Nuts",
      slug: "dry-fruits-nuts",
      description: "Oil-rich Kashmiri Mamra almonds, snow-white walnut kernels, and orchard figs.",
      image: "/src/assets/images/cat_dryfruits_1795009092003.jpg",
      order: 4
    },
    {
      id: "cat_seabuckthorn",
      name: "Sea Buckthorn",
      slug: "sea-buckthorn",
      description: "Sun-dried wild berries & cold-pressed Ladakh sea buckthorn Omega-7 elixirs.",
      image: "/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg",
      order: 5
    },
    {
      id: "cat_kahwa",
      name: "Kashmiri Kahwa",
      slug: "kashmiri-kahwa",
      description: "Traditional green tea infusions blended with Pampore saffron, cardamom, and cinnamon.",
      image: "/src/assets/images/cat_kahwa_1795009092269.jpg",
      order: 6
    },
    {
      id: "cat_herbs",
      name: "Herbs & Botanicals",
      slug: "herbs-botanicals",
      description: "Wildcrafted Himalayan adaptogens, roots, and restorative Ayurvedic formulations.",
      image: "/src/assets/images/cat_herbs_1795009092952.jpg",
      order: 7
    },
    {
      id: "cat_oils",
      name: "Natural Oils",
      slug: "natural-oils",
      description: "Wood-pressed Kashmiri sweet almond, saffron kumkumadi, and cedarwood botanical oils.",
      image: "/src/assets/images/cat_oils_1795009092912.jpg",
      order: 8
    }
  ];
  const insertCat = db.prepare(`
    INSERT INTO categories (id, name, slug, description, image_url, sort_order, is_active, seo_title, seo_description)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);
  for (const c of categories) {
    insertCat.run(
      c.id,
      c.name,
      c.slug,
      c.description,
      c.image,
      c.order,
      `${c.name} | Kashmir Ayurveda`,
      c.description
    );
  }
  const products = [
    {
      id: "prod_mongra_saffron",
      name: "Kashmiri Mongra Saffron — 100% Pure Organic Grade-A1 Kesar (0.5g–10g)",
      slug: "pampore-grade-a1-mongra-saffron",
      shortDesc: "100% Pure GI-tagged Grade-A1 Kashmiri Mongra Saffron from Gundbal, Pampore (0.5g, 1g, 2g, 5g & 10g packs).",
      desc: "Cultivated on the mineral-rich Karewa alluvial terraces of Gundbal, Pampore, our Kashmiri Mongra Saffron contains strictly 100% deep crimson stigma tips without yellow style fillers. Each batch is ISO-3632 Grade-I certified (>240 crocin strength) for purity, aroma, and natural wellness benefits.",
      mrp: 1650,
      price: 1390,
      sku: "KA-SAF-2G",
      stock: 64,
      catId: "cat_saffron",
      weight: "2g Glass Jar",
      variants: [
        { label: "0.5g Trial Glass Vial", weight: "0.5g", mrp: 490, sellingPrice: 419, sku: "KA-SAF-05G", stock: 54 },
        { label: "1g Apothecary Jar", weight: "1g", mrp: 890, sellingPrice: 749, sku: "KA-SAF-1G", stock: 45 },
        { label: "2g Apothecary Jar", weight: "2g", mrp: 1650, sellingPrice: 1390, sku: "KA-SAF-2G", stock: 64 },
        { label: "5g Collector Tin", weight: "5g", mrp: 3900, sellingPrice: 3250, sku: "KA-SAF-5G", stock: 22 },
        { label: "10g Family Reserve Tin", weight: "10g", mrp: 7500, sellingPrice: 6290, sku: "KA-SAF-10G", stock: 14 }
      ],
      images: ["/src/assets/images/cat_saffron_1795009090608.jpg", "/src/assets/images/hero_kashmir_saffron_1795009089993.jpg"],
      ingredients: "100% Pure Crocus sativus L. (Grade-A1 Kashmiri Mongra Stigmas)",
      usage: "Steep 3\u20134 strands in warm milk, water, or Kahwa for 10 minutes before consuming.",
      specs: [
        { key: "Origin", value: "Gundbal, Pampore, J&K" },
        { key: "Certification", value: "GI Tagged \xB7 ISO 3632 Grade I" },
        { key: "Harvest", value: "Autumn Crop" },
        { key: "Shelf Life", value: "24 Months" }
      ],
      rating: 4.9,
      reviews: 42,
      related: ["prod_royal_kahwa", "prod_kumkumadi_oil", "prod_white_sulai_honey"],
      featured: 1,
      bestSeller: 1,
      newArrival: 0,
      specialOffer: 0
    },
    {
      id: "prod_himalayan_shilajit",
      name: "Pure Himalayan Gold-Grade Shilajit Resin",
      slug: "pure-himalayan-gold-grade-shilajit-resin",
      shortDesc: "Triphala-decocted high-altitude mineral resin (>72% fulvic acid) with brass spoon.",
      desc: "Sourced from rocky mountain crevices above 16,000 feet in the Greater Himalayas and purified slowly using traditional Ayurvedic Shodhana with Triphala kwath and spring water. Laboratory-tested for heavy metals and standardized for over 72% fulvic acid and 84+ ionic trace minerals.",
      mrp: 1990,
      price: 1490,
      sku: "KA-SHL-20G",
      stock: 48,
      catId: "cat_shilajit",
      weight: "20g Smoked Glass Jar",
      variants: [
        { label: "20g Jar + Brass Spoon", weight: "20g", mrp: 1990, sellingPrice: 1490, sku: "KA-SHL-20G", stock: 48 },
        { label: "40g Value Jar + Brass Spoon", weight: "40g", mrp: 3600, sellingPrice: 2790, sku: "KA-SHL-40G", stock: 19 }
      ],
      images: [
        "/assets/aistudio/file_00000000c5588208b02cce5a84f9af0c_f13fb1c5.png",
        "/assets/aistudio/IMG-20261112-WA0031_f3577d2e.jpg",
        "/assets/aistudio/IMG-20260803-WA0032_c49b103d.jpg",
        "/assets/aistudio/IMG20260617091409_052fcc56.jpg"
      ],
      ingredients: "100% Purified Asphaltum punjabianum (Himalayan Shilajit Mineral Pitch)",
      usage: "Dissolve a pea-sized portion (250mg) using the included brass spoon in lukewarm water or milk once daily.",
      specs: [
        { key: "Altitude", value: "16,000+ ft Himalayan Ranges" },
        { key: "Fulvic Acid", value: "> 72% (Lab Verified)" },
        { key: "Purification", value: "Traditional Agnitapi & Triphala Shodhana" },
        { key: "Heavy Metal Test", value: "NABL Certified Safe" }
      ],
      rating: 4.9,
      reviews: 67,
      related: ["prod_ashwagandha_root", "prod_sea_buckthorn_elixir"],
      featured: 1,
      bestSeller: 1,
      newArrival: 0,
      specialOffer: 1
    },
    {
      id: "prod_white_sulai_honey",
      name: "Kashmiri White Sulai Raw Forest Honey",
      slug: "kashmiri-white-sulai-raw-forest-honey",
      shortDesc: "Rare single-flora raw honey harvested from wild Plectranthus blossoms in Kashmir.",
      desc: "Harvested once a year during late autumn when wild Sulai (Plectranthus rugosus) shrubs bloom across Himalayan foothills. Unheated, unfiltered, and rich in live pollen enzymes with a delicate creamy crystallization and crisp floral finish.",
      mrp: 950,
      price: 780,
      sku: "KA-HNY-450",
      stock: 52,
      catId: "cat_honey",
      weight: "450g Apothecary Jar",
      variants: [
        { label: "250g Glass Jar", weight: "250g", mrp: 580, sellingPrice: 490, sku: "KA-HNY-250", stock: 30 },
        { label: "450g Glass Jar", weight: "450g", mrp: 950, sellingPrice: 780, sku: "KA-HNY-450", stock: 52 },
        { label: "900g Family Jar", weight: "900g", mrp: 1750, sellingPrice: 1450, sku: "KA-HNY-900", stock: 16 }
      ],
      images: ["/src/assets/images/cat_honey_1795009091555.jpg"],
      ingredients: "100% Unfiltered Raw Kashmiri White Sulai Honey",
      usage: "Enjoy 1 teaspoon every morning on an empty stomach, or drizzle over warm Kashmiri Kahwa.",
      specs: [
        { key: "Floral Source", value: "Wild Sulai (Plectranthus rugosus)" },
        { key: "Processing", value: "Cold Extracted \xB7 Unpasteurized" },
        { key: "Antibiotic Free", value: "NMR & FSSAI Tested" }
      ],
      rating: 4.8,
      reviews: 31,
      related: ["prod_acacia_honey", "prod_royal_kahwa", "prod_mongra_saffron"],
      featured: 1,
      bestSeller: 1,
      newArrival: 0,
      specialOffer: 0
    },
    {
      id: "prod_mamra_almonds",
      name: "Kashmiri Heritage Mamra Almonds",
      slug: "kashmiri-heritage-mamra-almonds",
      shortDesc: "Unpolished, high-oil heirloom Mamra almonds from Pulwama orchards.",
      desc: "Unlike commercial California almonds, indigenous Kashmiri Mamra almonds contain nearly 50% natural almond oil, delivering unmatched crunch, sweet aroma, and brain-nourishing monounsaturated fats ideal for daily Ayurvedic soaking.",
      mrp: 1290,
      price: 1090,
      sku: "KA-DRY-500",
      stock: 41,
      catId: "cat_dryfruits",
      weight: "500g Kraft Tin",
      variants: [
        { label: "250g Pack", weight: "250g", mrp: 690, sellingPrice: 580, sku: "KA-DRY-250", stock: 35 },
        { label: "500g Pack", weight: "500g", mrp: 1290, sellingPrice: 1090, sku: "KA-DRY-500", stock: 41 }
      ],
      images: ["/src/assets/images/cat_dryfruits_1795009092003.jpg"],
      ingredients: "100% Heirloom Kashmiri Mamra Almond Kernels",
      usage: "Soak 5\u20137 kernels overnight in water, peel in the morning, and consume with warm saffron milk.",
      specs: [
        { key: "Orchard", value: "Pulwama & Shopian Valley" },
        { key: "Natural Oil Content", value: "48%\u201352%" },
        { key: "Treatment", value: "Unbleached \xB7 Zero Chemical Wash" }
      ],
      rating: 4.9,
      reviews: 24,
      related: ["prod_snow_walnuts", "prod_almond_saffron_oil"],
      featured: 0,
      bestSeller: 1,
      newArrival: 0,
      specialOffer: 0
    },
    {
      id: "prod_royal_kahwa",
      name: "Organic Kesar Kashmiri Kahwa Tea — Premium Kashmiri Saffron Spice Blend",
      slug: "royal-pampore-saffron-kashmiri-kahwa",
      shortDesc: "Artisanal green tea blended with Mongra saffron, green cardamom, cinnamon & rose petals.",
      desc: "Our signature winter-warming wellness infusion crafted with hand-rolled Himalayan green tea leaves, Pampore Mongra saffron threads, Malabar green cardamom, Ceylon cinnamon bark, crushed almonds, and sun-dried Damask rose petals.",
      mrp: 680,
      price: 560,
      sku: "KA-KHW-100",
      stock: 85,
      catId: "cat_kahwa",
      weight: "100g Loose Leaf Tin",
      variants: [
        { label: "100g Loose Leaf Tin", weight: "100g", mrp: 680, sellingPrice: 560, sku: "KA-KHW-100", stock: 85 },
        { label: "250g Refill Pouch", weight: "250g", mrp: 1490, sellingPrice: 1190, sku: "KA-KHW-250", stock: 28 }
      ],
      images: ["/src/assets/images/cat_kahwa_1795009092269.jpg"],
      ingredients: "Himalayan Green Tea, Pampore Mongra Saffron, Green Cardamom, Cinnamon, Clove, Rose Petals, Almond Slivers",
      usage: "Simmer 1 teaspoon per cup in boiling water for 3 minutes. Strain and sweeten lightly with White Sulai Honey.",
      specs: [
        { key: "Servings", value: "45\u201350 Cups per 100g" },
        { key: "Caffeine", value: "Low Natural Green Tea" },
        { key: "Flavor Profile", value: "Warm Spiced \xB7 Floral Saffron" }
      ],
      rating: 4.8,
      reviews: 53,
      related: ["prod_mongra_saffron", "prod_white_sulai_honey"],
      featured: 1,
      bestSeller: 1,
      newArrival: 0,
      specialOffer: 1
    },
    {
      id: "prod_sea_buckthorn_elixir",
      name: "Ladakh Wild Sea Buckthorn Pulp Elixir",
      slug: "ladakh-wild-sea-buckthorn-pulp-elixir",
      shortDesc: "Cold-pressed Himalayan superfruit elixir packed with Omega-3, 6, 7, 9 & Vitamin C.",
      desc: "Wild-harvested from the Nubra & Suru valleys above 11,000 feet, this 100% pure cold-pressed pulp preserves the rare plant-based Omega-7 fatty acid alongside bioavailable Vitamin C, carotenoids, and flavonoids for cellular skin and gut vitality.",
      mrp: 890,
      price: 740,
      sku: "KA-SBT-300",
      stock: 37,
      catId: "cat_seabuckthorn",
      weight: "300ml Amber Glass Bottle",
      variants: [
        { label: "300ml Amber Bottle", weight: "300ml", mrp: 890, sellingPrice: 740, sku: "KA-SBT-300", stock: 37 },
        { label: "Twin Pack (2 x 300ml)", weight: "600ml", mrp: 1680, sellingPrice: 1360, sku: "KA-SBT-600", stock: 18 }
      ],
      images: [
        "/src/assets/images/cat_seabuckthorn_1795009092482.jpg",
        "/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg"
      ],
      ingredients: "99.8% Cold-Pressed Wild Himalayan Sea Buckthorn Berry Pulp (Hippophae rhamnoides)",
      usage: "Shake well. Dilute 15ml in 150ml room-temperature water every morning. Add honey if desired.",
      specs: [
        { key: "Omega Profile", value: "Omega 3, 6, 7 & 9" },
        { key: "Sugar Added", value: "Zero Added Sugar" },
        { key: "Bottle", value: "UV-Protective Amber Glass" }
      ],
      rating: 4.7,
      reviews: 19,
      related: ["prod_ladakh_dried_seabuckthorn", "prod_himalayan_shilajit", "prod_ashwagandha_root"],
      featured: 1,
      bestSeller: 0,
      newArrival: 1,
      specialOffer: 0
    },
    {
      id: "prod_sea_buckthorn_juice",
      name: "Kashmir Ayurveda Sea Buckthorn Juice (500 ML)",
      slug: "kashmir-ayurveda-sea-buckthorn-juice-500ml",
      shortDesc: "100% pure cold-extracted wild Ladakh Sea Buckthorn juice — no added sugar, color, or flavor.",
      desc: "Cold-extracted exclusively from wild-harvested Leh-Ladakh Sea Buckthorn berries, Kashmir Ayurveda 100% Pure Sea Buckthorn Juice (500 ML) delivers plant-based Omega 3, 6, 7 & 9 alongside natural Vitamin C and antioxidants. Packed in a protective collector canister with zero added sugar, zero added color, and zero artificial flavor for your daily dose of vitality.",
      mrp: 1190,
      price: 960,
      sku: "KA-SBJ-500",
      stock: 48,
      catId: "cat_seabuckthorn",
      weight: "500ml Bottle & Canister",
      variants: [
        { label: "500ml Bottle & Canister", weight: "500ml", mrp: 1190, sellingPrice: 960, sku: "KA-SBJ-500", stock: 48 },
        { label: "Twin Pack (2 x 500ml)", weight: "1000ml", mrp: 2290, sellingPrice: 1790, sku: "KA-SBJ-1000", stock: 22 }
      ],
      images: [
        "/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.26_PM_8829d52b.jpeg",
        "/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.53.10_PM_8a820621.jpeg",
        "/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg"
      ],
      ingredients: "100% Pure Cold-Extracted Wild Ladakh Sea Buckthorn Berries (Hippophae rhamnoides) — No Added Sugar, Color, or Flavor",
      usage: "Shake well before use. Mix 20–30ml with a glass of water every morning on an empty stomach. Refrigerate after opening and consume within 30 days.",
      specs: [
        { key: "Net Volume", value: "500 ML Bottle + Gift Canister" },
        { key: "Formulation", value: "100% Pure Cold-Extracted Wild Ladakh Juice" },
        { key: "Additives", value: "No Added Sugar · No Added Color · No Added Flavor" },
        { key: "Nutrients", value: "Natural Omega 3, 6, 7, 9 & Vitamin C" }
      ],
      rating: 4.9,
      reviews: 31,
      related: ["prod_ladakh_dried_seabuckthorn", "prod_sea_buckthorn_elixir", "prod_himalayan_shilajit"],
      featured: 1,
      bestSeller: 1,
      newArrival: 1,
      specialOffer: 1
    },
    {
      id: "prod_ladakh_dried_seabuckthorn",
      name: "Ladakh Sun-Dried Wild Sea Buckthorn Berries",
      slug: "ladakh-sun-dried-wild-sea-buckthorn-berries",
      shortDesc: "Whole solar-dried golden Leh-Ladakh sea buckthorn berries rich in Vitamin C & Omega-7.",
      desc: "Wildcrafted from thorny alpine shrubs along the Nubra and Indus river valleys of Leh-Ladakh at 11,500+ feet and gently sun-dried to lock in natural Vitamin C, carotenoids, and rare plant Omega-7 fatty acids. Ideal for herbal infusions, smoothies, or steeping with raw Sulai honey.",
      mrp: 790,
      price: 640,
      sku: "KA-SBD-200",
      stock: 44,
      catId: "cat_seabuckthorn",
      weight: "200g Amber Glass Jar",
      variants: [
        { label: "200g Amber Glass Jar", weight: "200g", mrp: 790, sellingPrice: 640, sku: "KA-SBD-200", stock: 44 },
        { label: "400g Value Refill", weight: "400g", mrp: 1480, sellingPrice: 1180, sku: "KA-SBD-400", stock: 21 }
      ],
      images: [
        "/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg",
        "/src/assets/images/cat_seabuckthorn_1795009092482.jpg"
      ],
      ingredients: "100% Whole Sun-Dried Ladakh Sea Buckthorn Berries (Hippophae rhamnoides)",
      usage: "Steep 1 tablespoon in hot water for 5–7 minutes as a tangy herbal tea, or blend whole berries into smoothies.",
      specs: [
        { key: "Origin", value: "Nubra & Indus Valley, Ladakh (11,500 ft)" },
        { key: "Nutrients", value: "Vitamin C · Omega 3, 6, 7 & 9" },
        { key: "Processing", value: "Whole Solar-Dried · Zero Added Sugar" }
      ],
      rating: 4.9,
      reviews: 23,
      related: ["prod_sea_buckthorn_elixir", "prod_white_sulai_honey"],
      featured: 1,
      bestSeller: 1,
      newArrival: 1,
      specialOffer: 0
    },
    {
      id: "prod_ashwagandha_root",
      name: "Wild Himalayan Ashwagandha & Chamomile Calm",
      slug: "wild-himalayan-ashwagandha-chamomile-calm",
      shortDesc: "Whole sun-dried mountain Ashwagandha roots & wild chamomile botanical blend.",
      desc: "Formulated for evening nervous-system restoration and restorative sleep. Combines wildcrafted mountain Withania somnifera roots rich in withanolides with delicate high-altitude chamomile blossoms.",
      mrp: 720,
      price: 590,
      sku: "KA-HRB-150",
      stock: 6,
      catId: "cat_herbs",
      weight: "150g Ceramic Refill",
      variants: [
        { label: "150g Apothecary Pack", weight: "150g", mrp: 720, sellingPrice: 590, sku: "KA-HRB-150", stock: 6 }
      ],
      images: ["/src/assets/images/cat_herbs_1795009092952.jpg"],
      ingredients: "70% Himalayan Ashwagandha Root, 30% Whole Dried Chamomile Flowers",
      usage: "Steep 1 teaspoon in simmering milk or water for 5 minutes before bedtime.",
      specs: [
        { key: "Adaptogen", value: "Full-Spectrum Whole Root" },
        { key: "Pesticide Test", value: "Zero Synthetic Residues" }
      ],
      rating: 4.8,
      reviews: 14,
      related: ["prod_himalayan_shilajit", "prod_royal_kahwa"],
      featured: 0,
      bestSeller: 0,
      newArrival: 1,
      specialOffer: 0
    },
    {
      id: "prod_almond_saffron_oil",
      name: "Premium Kashmiri Sweet Almond & Organic Saffron Facial Glow Oil",
      slug: "kashmiri-sweet-almond-saffron-facial-oil",
      shortDesc: "Wood-pressed Badam Rogan infused slowly with 40 strands of Pampore Mongra saffron.",
      desc: "A deeply nourishing Kumkumadi-inspired daily facial elixir crafted by cold-pressing Kashmiri sweet almonds in traditional wooden kolhus and solar-macerating Pampore saffron stigmas, vetiver, and wild sandalwood for 21 days.",
      mrp: 1450,
      price: 1180,
      sku: "KA-OIL-50",
      stock: 29,
      catId: "cat_oils",
      weight: "50ml Forest Glass Dropper",
      variants: [
        { label: "30ml Dropper", weight: "30ml", mrp: 950, sellingPrice: 790, sku: "KA-OIL-30", stock: 20 },
        { label: "50ml Dropper", weight: "50ml", mrp: 1450, sellingPrice: 1180, sku: "KA-OIL-50", stock: 29 }
      ],
      images: ["/src/assets/images/cat_oils_1795009092912.jpg"],
      ingredients: "Cold-Pressed Kashmiri Sweet Almond Oil, Crocus sativus (Mongra Saffron), Sandalwood, Vetiver Root, Vitamin E",
      usage: "Warm 3\u20134 drops between palms and press gently onto damp skin every night.",
      specs: [
        { key: "Extraction", value: "Cold Wood-Pressed (< 35\xB0C)" },
        { key: "Skin Type", value: "All Skin Types \xB7 Non-Comedogenic" },
        { key: "Formulation", value: "100% Mineral-Oil & Paraben Free" }
      ],
      rating: 4.9,
      reviews: 36,
      related: ["prod_mongra_saffron", "prod_mamra_almonds"],
      featured: 1,
      bestSeller: 0,
      newArrival: 1,
      specialOffer: 0
    },
    {
      id: "prod_snow_walnuts",
      name: "Snow-White Kashmiri Kagzi Walnut Kernels",
      slug: "snow-white-kashmiri-kagzi-walnut-kernels",
      shortDesc: "Hand-cracked extra-light butterfly walnut halves rich in plant Omega-3.",
      desc: "Harvested from century-old Kagzi walnut trees in Anantnag and Pulwama, hand-shelled to preserve intact snow-white butterfly halves without bitter tannins or artificial bleaching.",
      mrp: 980,
      price: 820,
      sku: "KA-WLN-500",
      stock: 34,
      catId: "cat_dryfruits",
      weight: "500g Vacuum Pouch",
      variants: [
        { label: "500g Vacuum Pack", weight: "500g", mrp: 980, sellingPrice: 820, sku: "KA-WLN-500", stock: 34 }
      ],
      images: ["/src/assets/images/cat_dryfruits_1795009092003.jpg"],
      ingredients: "100% Natural Kashmiri Walnut Kernels (Juglans regia)",
      usage: "Enjoy 4\u20135 halves daily as a brain-boosting snack or soak alongside Mamra almonds.",
      specs: [
        { key: "Grade", value: "Snow-White Light Halves" },
        { key: "Origin", value: "Anantnag, Kashmir" }
      ],
      rating: 4.8,
      reviews: 17,
      related: ["prod_mamra_almonds", "prod_white_sulai_honey"],
      featured: 0,
      bestSeller: 0,
      newArrival: 1,
      specialOffer: 0
    },
    {
      id: "prod_acacia_honey",
      name: "Kashmir Valley Raw Acacia Honey",
      slug: "kashmir-valley-raw-acacia-honey",
      shortDesc: "Crystal-clear, slow-crystallizing floral nectar from Himalayan Robinia blossoms.",
      desc: "Light, silky, and naturally low-glycemic acacia nectar collected from high-altitude Kashmir meadows. Remains fluid longer than wildflower honey and pairs effortlessly with herbal teas.",
      mrp: 820,
      price: 690,
      sku: "KA-ACH-450",
      stock: 8,
      catId: "cat_honey",
      weight: "450g Glass Jar",
      variants: [
        { label: "450g Glass Jar", weight: "450g", mrp: 820, sellingPrice: 690, sku: "KA-ACH-450", stock: 8 }
      ],
      images: [
        "/src/assets/images/acacia_honey_jar_studio_1796992678801.jpg",
        "/assets/aistudio/file_00000000242482119bb1adca83825f5d_5a409f81.png",
        "/assets/aistudio/file_00000000269c821197631d0deb3c386b_1d710ea2.png"
      ],
      ingredients: "100% Pure Unheated Kashmiri Acacia Blossom Honey",
      usage: "Stir into lukewarm herbal tea, warm water with lemon, or morning porridge.",
      specs: [
        { key: "Origin", value: "Budgam & Kupwara Meadows" },
        { key: "Moisture", value: "< 18.5% Raw Grade" }
      ],
      rating: 4.7,
      reviews: 11,
      related: ["prod_white_sulai_honey", "prod_royal_kahwa"],
      featured: 1,
      bestSeller: 1,
      newArrival: 1,
      specialOffer: 1
    },
    {
      id: "prod_kumkumadi_oil",
      name: "Organic Kesar & Deodar Cedarwood Oil — Premium Kashmiri Saffron Abhyanga",
      slug: "saffron-cedarwood-abhyanga-body-oil",
      shortDesc: "Warming Ayurvedic daily self-massage oil with Himalayan Deodar cedar & saffron.",
      desc: "Crafted for daily Abhyanga ritual. Cold-pressed sesame and sweet almond base infused with Himalayan Deodar cedarwood, ashwagandha root, and Pampore saffron to ground Vata dosha and deeply hydrate winter skin.",
      mrp: 1150,
      price: 940,
      sku: "KA-ABY-100",
      stock: 25,
      catId: "cat_oils",
      weight: "100ml Glass Bottle",
      variants: [
        { label: "100ml Bottle", weight: "100ml", mrp: 1150, sellingPrice: 940, sku: "KA-ABY-100", stock: 25 }
      ],
      images: ["/src/assets/images/cat_oils_1795009092912.jpg"],
      ingredients: "Wood-pressed Sesame Oil, Sweet Almond Oil, Himalayan Cedarwood, Ashwagandha, Mongra Saffron",
      usage: "Warm bottle in hot water, massage generously from head to toe 20 minutes before a warm bath.",
      specs: [
        { key: "Dosha Focus", value: "Vata Pacifying" },
        { key: "Aroma", value: "Earthy Deodar & Warm Saffron" }
      ],
      rating: 4.8,
      reviews: 15,
      related: ["prod_almond_saffron_oil", "prod_ashwagandha_root"],
      featured: 0,
      bestSeller: 0,
      newArrival: 0,
      specialOffer: 1
    },
    {
      id: "prod_saffron_ritual_box",
      name: "Premium Kashmiri Saffron Gift Box — Organic Kesar, Kahwa & Honey Set",
      slug: "pampore-harvest-ritual-gift-box",
      shortDesc: "Curated set of 2g Mongra Saffron, 100g Royal Kahwa, and 250g White Sulai Honey.",
      desc: "An heirloom wellness gift box celebrating the autumn harvest of Pampore. Includes Grade-A1 Mongra Saffron (2g), Royal Saffron Kahwa Loose Leaf (100g), and Kashmiri White Sulai Raw Honey (250g) in rigid linen-textured presentation packaging.",
      mrp: 2920,
      price: 2390,
      sku: "KA-GFT-01",
      stock: 22,
      catId: "cat_saffron",
      weight: "Curated 3-Piece Gift Set",
      variants: [
        { label: "3-Piece Heritage Gift Box", weight: "352g Total", mrp: 2920, sellingPrice: 2390, sku: "KA-GFT-01", stock: 22 }
      ],
      images: ["/src/assets/images/hero_kashmir_saffron_1795009089993.jpg", "/src/assets/images/cat_saffron_1795009090608.jpg"],
      ingredients: "Mongra Saffron (2g), Royal Saffron Kahwa (100g), White Sulai Honey (250g)",
      usage: "Brew 1 cup of Royal Kahwa, steep 2 saffron strands, and finish with half a teaspoon of raw Sulai honey.",
      specs: [
        { key: "Packaging", value: "Rigid Artisanal Gift Box" },
        { key: "Occasion", value: "Festive & Corporate Gifting" }
      ],
      rating: 5,
      reviews: 28,
      related: ["prod_mongra_saffron", "prod_royal_kahwa", "prod_white_sulai_honey"],
      featured: 1,
      bestSeller: 0,
      newArrival: 1,
      specialOffer: 1
    }
  ];
  const insertProd = db.prepare(`
    INSERT INTO products (
      id, name, slug, short_description, description, mrp, selling_price, discount_percent,
      sku, stock_quantity, low_stock_threshold, category_id, weight, variants_json, images_json, videos_json,
      ingredients, usage_instructions, specifications_json, rating_avg, review_count,
      seo_title, seo_description, related_ids_json,
      is_featured, is_best_seller, is_new_arrival, is_special_offer, is_active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  for (const p of products) {
    const discount = Math.round((p.mrp - p.price) / p.mrp * 100);
    insertProd.run(
      p.id,
      p.name,
      p.slug,
      p.shortDesc,
      p.desc,
      p.mrp,
      p.price,
      discount,
      p.sku,
      p.stock,
      10,
      p.catId,
      p.weight,
      JSON.stringify(p.variants),
      JSON.stringify(p.images),
      JSON.stringify(p.videos || []),
      p.ingredients,
      p.usage,
      JSON.stringify(p.specs),
      p.rating,
      p.reviews,
      `${p.name} | Kashmir Ayurveda`,
      p.shortDesc,
      JSON.stringify(p.related),
      p.featured,
      p.bestSeller,
      p.newArrival,
      p.specialOffer,
      now
    );
  }
  const insertBanner = db.prepare(`
    INSERT INTO banners (id, title, subtitle, cta_text, cta_link, image_url, placement, is_active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  insertBanner.run(
    "ban_hero_1",
    "Pure Harvest from the Heart of Pampore",
    "GI-tagged Grade-A1 Mongra Saffron, Sun-Purified Himalayan Shilajit, and Raw Forest Honey crafted in small batches.",
    "Explore Collection",
    "/shop",
    "/src/assets/images/kashmir_snow_mountains_1795109569476.jpg",
    "hero",
    1
  );
  insertBanner.run(
    "ban_offer_1",
    "Autumn Harvest Ritual Set \u2014 Save \u20B9530",
    "Pair Pampore Grade-A1 Saffron with Royal Kahwa and Raw White Sulai Honey in our signature linen gift box.",
    "Shop Ritual Box",
    "/product/pampore-harvest-ritual-gift-box",
    "/src/assets/images/cat_kahwa_1795009092269.jpg",
    "offer",
    2
  );
  const nextYear = new Date(Date.now() + 365 * 86400 * 1e3).toISOString().slice(0, 10);
  const insertCoupon = db.prepare(`
    INSERT INTO coupons (id, code, discount_type, discount_value, min_order_amount, max_discount, usage_limit, used_count, expires_at, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  insertCoupon.run("cpn_1", "PAMPORE10", "percent", 10, 999, 500, 1e3, 14, nextYear);
  insertCoupon.run("cpn_2", "WELCOME200", "flat", 200, 1500, 200, 500, 8, nextYear);
  const insertRev = db.prepare(`
    INSERT INTO reviews (id, product_id, user_id, customer_name, rating, title, comment, is_approved, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  insertRev.run(
    "rev_01",
    "prod_mongra_saffron",
    "usr_cust_01",
    "Meera Kapoor \xB7 New Delhi",
    5,
    "Unmistakable Pampore aroma within seconds",
    "Just three strands turned warm milk deep golden-amber within ten minutes. No broken yellow tips at all\u2014clearly genuine Grade-A1 Mongra.",
    now
  );
  insertRev.run(
    "rev_02",
    "prod_himalayan_shilajit",
    null,
    "Dr. Vikramjit Singh \xB7 Chandigarh",
    5,
    "Clean lab profile and authentic resin consistency",
    "Dissolves cleanly in lukewarm water with zero grit or synthetic smell. The Triphala purification makes a noticeable difference in daily energy.",
    now
  );
  insertRev.run(
    "rev_03",
    "prod_white_sulai_honey",
    null,
    "Ananya Deshmukh \xB7 Pune",
    5,
    "Creamy floral texture unlike store honey",
    "We replaced refined sugar in our morning Kahwa with White Sulai honey. Delicate herbal notes and gently crystallized exactly like raw honey should.",
    now
  );
  const insertPin = db.prepare(`
    INSERT INTO pincode_rates (pincode_prefix, region_name, serviceable, cod_available, estimated_days, shipping_charge)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertPin.run("19", "Jammu & Kashmir Valley", 1, 1, "1\u20132 Business Days", 49);
  insertPin.run("11", "Delhi NCR", 1, 1, "2\u20133 Business Days", 69);
  insertPin.run("40", "Mumbai & Maharashtra", 1, 1, "3\u20134 Business Days", 79);
  insertPin.run("56", "Bengaluru & Karnataka", 1, 1, "3\u20135 Business Days", 79);
  insertPin.run("60", "Chennai & Tamil Nadu", 1, 1, "4\u20135 Business Days", 89);
  insertPin.run("70", "Kolkata & West Bengal", 1, 1, "3\u20135 Business Days", 79);
  insertPin.run("38", "Ahmedabad & Gujarat", 1, 1, "3\u20134 Business Days", 79);
  insertPin.run("50", "Hyderabad & Telangana", 1, 1, "3\u20135 Business Days", 79);
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      id, order_number, user_id, customer_name, customer_email, customer_phone,
      shipping_address_json, items_json, subtotal, discount_amount, coupon_code,
      shipping_charge, gst_amount, total_amount, payment_method, payment_status,
      order_status, tracking_number, shipping_partner, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const daysAgo = /* @__PURE__ */ __name((d) => new Date(Date.now() - d * 86400 * 1e3).toISOString(), "daysAgo");
  insertOrder.run(
    "ord_1001",
    "KA-2026-1001",
    "usr_cust_01",
    "Meera Kapoor",
    "meera@example.com",
    "+91 98101 44556",
    JSON.stringify({
      fullName: "Meera Kapoor",
      phone: "+91 98101 44556",
      email: "meera@example.com",
      line1: "42 Golf Links Avenue",
      line2: "Near Lodi Gardens",
      city: "New Delhi",
      state: "Delhi",
      pincode: "110003"
    }),
    JSON.stringify([
      {
        productId: "prod_mongra_saffron",
        name: "Pampore Grade-A1 Mongra Saffron",
        sku: "KA-SAF-2G",
        variantLabel: "2g Apothecary Jar",
        price: 1390,
        quantity: 1,
        image: "/src/assets/images/cat_saffron_1795009090608.jpg"
      },
      {
        productId: "prod_royal_kahwa",
        name: "Royal Pampore Saffron Kashmiri Kahwa",
        sku: "KA-KHW-100",
        variantLabel: "100g Loose Leaf Tin",
        price: 560,
        quantity: 1,
        image: "/src/assets/images/cat_kahwa_1795009092269.jpg"
      }
    ]),
    1950,
    195,
    "PAMPORE10",
    0,
    188,
    1755,
    "cod",
    "paid",
    "delivered",
    "BD-KASH-882410",
    "Blue Dart Express",
    daysAgo(5),
    daysAgo(2)
  );
  insertOrder.run(
    "ord_1002",
    "KA-2026-1002",
    "usr_cust_01",
    "Meera Kapoor",
    "meera@example.com",
    "+91 98101 44556",
    JSON.stringify({
      fullName: "Meera Kapoor",
      phone: "+91 98101 44556",
      email: "meera@example.com",
      line1: "42 Golf Links Avenue",
      city: "New Delhi",
      state: "Delhi",
      pincode: "110003"
    }),
    JSON.stringify([
      {
        productId: "prod_himalayan_shilajit",
        name: "Pure Himalayan Gold-Grade Shilajit Resin",
        sku: "KA-SHL-20G",
        variantLabel: "20g Jar + Brass Spoon",
        price: 1490,
        quantity: 1,
        image: "/assets/aistudio/file_00000000c5588208b02cce5a84f9af0c_f13fb1c5.png"
      }
    ]),
    1490,
    0,
    null,
    0,
    160,
    1490,
    "cod",
    "pending",
    "shipped",
    "DLV-9910432",
    "Delhivery Surface",
    daysAgo(2),
    daysAgo(1)
  );
  insertOrder.run(
    "ord_1003",
    "KA-2026-1003",
    null,
    "Rohan Sharma",
    "rohan.sharma@example.com",
    "+91 98200 77889",
    JSON.stringify({
      fullName: "Rohan Sharma",
      phone: "+91 98200 77889",
      email: "rohan.sharma@example.com",
      line1: "14 Pali Hill",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400050"
    }),
    JSON.stringify([
      {
        productId: "prod_saffron_ritual_box",
        name: "The Pampore Harvest Ritual Gift Box",
        sku: "KA-GFT-01",
        variantLabel: "3-Piece Heritage Gift Box",
        price: 2390,
        quantity: 2,
        image: "/src/assets/images/hero_kashmir_saffron_1795009089993.jpg"
      }
    ]),
    4780,
    0,
    null,
    0,
    512,
    4780,
    "cod",
    "pending",
    "confirmed",
    null,
    "Blue Dart Express",
    daysAgo(1),
    daysAgo(1)
  );
  const insertBlog = db.prepare(`
    INSERT INTO blog_posts (id, title, slug, excerpt, content, image_url, author, published_at, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  insertBlog.run(
    "blg_01",
    "Why Pampore Karewa Soil Produces the World\u2019s Finest Saffron",
    "pampore-karewa-soil-saffron",
    "Inside the autumn dawn harvest in Gundbal, Pampore, where alluvial limestone terraces create unmatched crocin potency.",
    "Every October, as crisp Himalayan air settles across Pulwama district, purple Crocus sativus blossoms blanket the karewa plateau of Pampore. Harvested exclusively by hand before sunrise to protect volatile safranal oils, only the three crimson stigmas\u2014known locally as Mongra\u2014are separated and shade-dried over gentle charcoal warmth. At Kashmir Ayurveda, every jar is traceable to our Gundbal cooperative and tested under ISO 3632 standards.",
    "/src/assets/images/story_pampore_valley_1795009090173.jpg",
    "Dr. Farooq Ahmad, Botanical Lead",
    daysAgo(10)
  );
  insertBlog.run(
    "blg_02",
    "How to Identify Pure Himalayan Shilajit Resin at Home",
    "identify-pure-himalayan-shilajit",
    "Four traditional Ayurvedic purity tests\u2014from flame resilience to warm-water solubility\u2014explained clearly.",
    "Authentic Shilajit is a mineral-rich exudate formed over centuries from compressed high-altitude botanical matter. Genuine resin softens gently in warm palms, dissolves completely in lukewarm water into a clear reddish-gold tea without gritty sediment, and never catches fire when exposed to a flame. Always insist on NABL heavy-metal lab verification and Triphala-decocted Shodhana.",
    "/assets/aistudio/file_00000000c5588208b02cce5a84f9af0c_f13fb1c5.png",
    "Vaidya Sunita Raina",
    daysAgo(6)
  );
  insertBlog.run(
    "blg_03",
    "The Winter Ritual of Authentic Kashmiri Kahwa",
    "winter-ritual-kashmiri-kahwa",
    "Step-by-step preparation of traditional samovar-style Kahwa with Mongra saffron, cardamom, and raw White Sulai honey.",
    "More than a beverage, Kashmiri Kahwa is centuries-old Himalayan warmth in a cup. Begin by simmering green cardamom pods and Ceylon cinnamon bark in spring water before steeping delicate green tea leaves. Finish each porcelain cup with crushed Mamra almonds, three strands of Pampore saffron, and a spoon of unheated White Sulai honey once cooled slightly below 50\xB0C.",
    "/src/assets/images/cat_kahwa_1795009092269.jpg",
    "Kashmir Ayurveda Editorial",
    daysAgo(3)
  );
  db.prepare(`
    INSERT INTO wholesale_enquiries (id, enquiry_type, business_name, contact_name, phone, email, required_products, required_quantity, message, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
  `).run(
    "whs_01",
    "wholesale",
    "Veda Wellness Apothecary Pvt Ltd",
    "Karan Malhotra",
    "+91 98111 22004",
    "karan@vedawellness.in",
    "Pampore Grade-A1 Mongra Saffron (2g & 5g), Pure Himalayan Shilajit Resin",
    "250 Jars / Month",
    "Looking for GI-tagged saffron COA documents and wholesale tier pricing for our 6 Mumbai & Bengaluru stores.",
    daysAgo(1)
  );
  const defaultSettings = {
    brandName: "Kashmir Ayurveda",
    tagline: "Tradition \u2022 Purity \u2022 Trust",
    announcementText: "Complimentary Express Shipping on Orders Above \u20B91,499 \xB7 Use Code PAMPORE10 for 10% Off",
    announcementEnabled: true,
    address: "Gundbal, Pampore, Pulwama, Jammu & Kashmir, India \u2013 191103",
    phone: "+91 9055369177",
    whatsappNumber: "919419011223",
    supportEmail: "care@kashmirayurveda.in",
    gstin: "01BWKPJ3264J1ZL",
    defaultShippingCharge: 79,
    freeShippingThreshold: 1499,
    defaultShippingPartner: "Blue Dart Express",
    gstRatePercent: 12,
    heroEyebrow: "Gundbal, Pampore \xB7 Est. Himalayan Heritage",
    storyTitle: "Rooted in the Karewa Terraces of Pampore",
    storySubtitle: "From high-altitude wildcrafters and family saffron growers straight to your daily ritual.",
    storyBody: "Born in Gundbal, Pampore\u2014India\u2019s historic saffron capital\u2014Kashmir Ayurveda partners directly with third-generation crocus cultivators, forest beekeepers, and Ayurvedic vaidyas. Every jar is cold-processed, small-batch sealed, and third-party lab verified so nothing stands between the Himalayas and your home.",
    storyImageUrl: "/src/assets/images/story_pampore_valley_1795009090173.jpg",
    whyChooseItems: [
      { title: "GI-Tagged Pampore Provenance", detail: "Direct harvest partnerships in Gundbal with traceable batch codes on every saffron jar." },
      { title: "NABL Lab & Purity Certified", detail: "ISO-3632 saffron potency, NMR honey purity, and heavy-metal tested Himalayan Shilajit." },
      { title: "Small-Batch Cold Processing", detail: "Wood-pressed oils and unheated raw honeys preserve delicate enzymes and botanical aroma." },
      { title: "Pan-India Insured Dispatch", detail: "Tamper-evident glass apothecary packaging dispatched within 24 hours from Kashmir." }
    ],
    instagramHandle: "@kashmirayurveda.in",
    seoTitle: "Kashmir Ayurveda | Pure Kashmiri Saffron, Ladakh Sea Buckthorn & Oils",
    seoDescription: "Buy GI-tagged Kashmiri Mongra Saffron (कश्मीरी केसर), Ladakh Sea Buckthorn Juice (सीबकथॉर्न), Shilajit, Badam Almond Oil, Walnut Oil, Apricot Oil & Lavender online.",
    googleAnalyticsId: "",
    metaPixelId: "",
    googleSearchConsoleTag: ""
  };
  db.prepare("INSERT INTO site_settings (key, value) VALUES (?, ?)").run(
    "main",
    JSON.stringify(defaultSettings)
  );
}
__name(seedIfEmpty, "seedIfEmpty");
export {
  db,
  initDatabase,
  uid
};
