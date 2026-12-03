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
      JSON.stringify([kehwaStudioFront, kehwaCleanPack, kehwaLidLifestyle]),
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
        "/src/assets/images/shilajit_gold_resin_real_1796051068620.jpg",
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
      prependImages: [],
      addImages: [shilajitBatchPhoto],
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
    for (const img of u.prependImages) {
      if (!imgs.includes(img)) {
        imgs.unshift(img);
        changed = true;
      }
    }
    for (const img of u.addImages) {
      if (!imgs.includes(img)) {
        imgs.push(img);
        changed = true;
      }
    }
    for (const vid of u.addVideos) {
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
    ]
  };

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
      image: "/src/assets/images/cat_shilajit_1795009091144.jpg",
      order: 2
    },
    {
      id: "cat_honey",
      name: "Natural Honey",
      slug: "natural-honey",
      description: "Raw, unheated single-origin Kashmiri White Sulai and wild forest honeys.",
      image: "/src/assets/images/cat_honey_1795009091555.jpg",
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
      name: "Pampore Grade-A1 Mongra Saffron",
      slug: "pampore-grade-a1-mongra-saffron",
      shortDesc: "GI-tagged pure crimson saffron stigmas harvested at dawn in Gundbal, Pampore.",
      desc: "Cultivated on the mineral-rich karewa alluvial terraces of Pampore, our Grade-A1 Mongra Saffron contains exclusively the deep crimson stigma tips without yellow style fillers. Each batch is ISO-3632 certified for exceptional crocin (colouring strength > 240), picrocrocin (bitterness), and safranal (aroma).",
      mrp: 1650,
      price: 1390,
      sku: "KA-SAF-2G",
      stock: 64,
      catId: "cat_saffron",
      weight: "2g Glass Jar",
      variants: [
        { label: "1g Apothecary Jar", weight: "1g", mrp: 890, sellingPrice: 749, sku: "KA-SAF-1G", stock: 45 },
        { label: "2g Apothecary Jar", weight: "2g", mrp: 1650, sellingPrice: 1390, sku: "KA-SAF-2G", stock: 64 },
        { label: "5g Collector Tin", weight: "5g", mrp: 3900, sellingPrice: 3250, sku: "KA-SAF-5G", stock: 22 }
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
      images: ["/src/assets/images/cat_shilajit_1795009091144.jpg"],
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
      name: "Royal Pampore Saffron Kashmiri Kahwa",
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
      name: "Kashmiri Sweet Almond & Saffron Facial Oil",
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
      images: ["/src/assets/images/cat_honey_1795009091555.jpg"],
      ingredients: "100% Pure Unheated Kashmiri Acacia Blossom Honey",
      usage: "Stir into lukewarm herbal tea, warm water with lemon, or morning porridge.",
      specs: [
        { key: "Origin", value: "Budgam & Kupwara Meadows" },
        { key: "Moisture", value: "< 18.5% Raw Grade" }
      ],
      rating: 4.7,
      reviews: 11,
      related: ["prod_white_sulai_honey", "prod_royal_kahwa"],
      featured: 0,
      bestSeller: 0,
      newArrival: 0,
      specialOffer: 1
    },
    {
      id: "prod_kumkumadi_oil",
      name: "Saffron & Cedarwood Abhyanga Body Oil",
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
      name: "The Pampore Harvest Ritual Gift Box",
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
        image: "/src/assets/images/cat_shilajit_1795009091144.jpg"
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
    "/src/assets/images/cat_shilajit_1795009091144.jpg",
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
    seoTitle: "Kashmir Ayurveda | Pure Himalayan Saffron, Shilajit & Wellness",
    seoDescription: "Shop GI-tagged Kashmiri Mongra saffron, Himalayan Shilajit resin, raw Sulai honey, and wild botanical wellness sourced from Pampore, Kashmir.",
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
