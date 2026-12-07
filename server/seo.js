import { db } from './db.js';
import { getPublicSiteSettings, mapCategory, mapProduct } from './helpers.js';

function escapeHtmlAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function clipText(raw, maxLen = 160) {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cutoff = lastSpace > 90 ? slice.slice(0, lastSpace) : slice;
  return `${cutoff.replace(/[.,;:\-]+$/, '')}…`;
}

export function resolveSiteOrigin(req) {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
    .split(',')[0]
    .trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'kashmirayurveda.in')
    .split(',')[0]
    .trim();
  return `${proto}://${host}`;
}

function toAbsoluteUrl(origin, pathOrUrl) {
  if (!pathOrUrl) return `${origin}/src/assets/images/hero_kashmir_saffron_1795009089993.jpg`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${cleanPath}`;
}

const HINDI_SEARCH_ALIAS_MAP = [
  ['केसर', ['saffron', 'mongra', 'kesar']],
  ['कश्मीरी केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['असली कश्मीरी केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['शुद्ध कश्मीरी केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['कश्मीरी मोंगरा केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['असली केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['शुद्ध केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['प्रीमियम कश्मीरी केसर', ['saffron', 'mongra', 'pampore', 'lacha', 'organic']],
  ['ऑर्गेनिक केसर', ['organic', 'saffron', 'kesar', 'mongra', 'lacha']],
  ['ऑर्गेनिक कश्मीरी केसर', ['organic', 'saffron', 'kesar', 'pampore', 'mongra']],
  ['पंपोर का असली केसर', ['pampore', 'saffron', 'mongra', 'lacha']],
  ['ऑथेंटिक पम्पोर केसर', ['authentic pampore', 'pampore', 'saffron', 'mongra', 'lacha']],
  ['पाम्पोर केसर', ['pampore', 'saffron', 'mongra', 'lacha']],
  ['लच्छा केसर', ['lacha', 'pampore', 'saffron', 'kesar']],
  ['पम्पोर लच्छा केसर', ['lacha', 'pampore', 'saffron']],
  ['रॉयल रिज़र्व केसर', ['royal reserve', 'mongra', 'saffron', 'gold tin']],
  ['गर्भावस्था केसर', ['maternal', 'milk', 'kesar', 'saffron']],
  ['1 ग्राम केसर', ['saffron', 'mongra', '1g', 'kesar']],
  ['सैफरन', ['saffron', 'mongra', 'kesar', 'lacha']],
  ['कश्मीरी सैफरन', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['ओरिजिनल केसर', ['saffron', 'mongra', 'pampore']],
  ['मोंगरा केसर', ['mongra', 'saffron', 'pampore']],
  ['मोंगरा', ['mongra', 'saffron']],
  ['सीबकथॉर्न', ['buckthorn', 'sea buckthorn']],
  ['सी बकथॉर्न', ['buckthorn', 'sea buckthorn']],
  ['बादाम', ['badam', 'almond', 'mamra']],
  ['बादाम का तेल', ['badam', 'almond', 'rogan']],
  ['बादाम तेल', ['badam', 'almond', 'rogan']],
  ['अखरोट', ['akhrot', 'walnut', 'kagzi']],
  ['अखरोट का तेल', ['akhrot', 'walnut']],
  ['अखरोट तेल', ['akhrot', 'walnut']],
  ['खुबानी', ['khubani', 'apricot', 'chulli']],
  ['खुबानी का तेल', ['khubani', 'apricot']],
  ['खुबानी तेल', ['khubani', 'apricot']],
  ['लैवेंडर', ['lavender']],
  ['लैवेंडर का तेल', ['lavender', 'essential oil']],
  ['लैवेंडर तेल', ['lavender', 'essential oil']],
  ['लैवेंडर बड्स', ['lavender buds', 'lavender']],
  ['ऑर्गेनिक एसेंशियल ऑयल्स', ['essential oil', 'lavender', 'badam', 'apricot']],
  ['एसेंशियल ऑयल', ['essential oil', 'lavender']],
  ['शिलाजीत', ['shilajit']],
  ['प्योर शिलाजीत', ['shilajit', 'himalayan shilajit']],
  ['शहद', ['honey', 'sulai', 'acacia']],
  ['कहवा', ['kahwa', 'kehwa']],
  ['अश्वगंधा', ['ashwagandha']],
  ['तेल', ['oil', 'rogan', 'tel']],
  ['चाय', ['tea', 'kahwa', 'kehwa']],
];

export function expandSearchTerms(rawQuery) {
  const normalized = String(rawQuery || '').trim().toLowerCase();
  if (!normalized) return [];
  const terms = new Set([normalized]);
  for (const token of normalized.split(/\s+/)) {
    if (token.length >= 2) terms.add(token);
  }
  for (const [aliasKey, targets] of HINDI_SEARCH_ALIAS_MAP) {
    if (normalized.includes(aliasKey)) {
      for (const target of targets) {
        terms.add(target);
      }
    }
  }
  return Array.from(terms).slice(0, 8);
}

export function buildRobotsTxt(origin) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /checkout',
    'Disallow: /cart',
    'Disallow: /wishlist',
    'Disallow: /account',
    'Disallow: /order-confirmed',
    'Disallow: /api/',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildSitemapXml(origin) {
  const today = new Date().toISOString().slice(0, 10);
  const categories = db
    .prepare('SELECT slug, name, image_url FROM categories WHERE is_active = 1 ORDER BY sort_order ASC')
    .all();
  const products = db
    .prepare('SELECT slug, name, images_json, created_at FROM products WHERE is_active = 1 ORDER BY is_best_seller DESC, created_at DESC')
    .all();
  const blogs = db
    .prepare('SELECT slug, title, image_url, published_at FROM blog_posts WHERE is_published = 1 ORDER BY published_at DESC')
    .all();

  const staticRoutes = [
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/kashmiri-saffron', changefreq: 'daily', priority: '0.98' },
    { path: '/shop', changefreq: 'daily', priority: '0.95' },
    { path: '/about', changefreq: 'monthly', priority: '0.7' },
    { path: '/blog', changefreq: 'weekly', priority: '0.75' },
    { path: '/faq', changefreq: 'monthly', priority: '0.75' },
    { path: '/wholesale', changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', changefreq: 'monthly', priority: '0.65' },
    { path: '/track-order', changefreq: 'monthly', priority: '0.5' },
  ];

  const urls = [];

  for (const route of staticRoutes) {
    urls.push(
      `  <url>\n` +
        `    <loc>${escapeXml(`${origin}${route.path}`)}</loc>\n` +
        `    <lastmod>${today}</lastmod>\n` +
        `    <changefreq>${route.changefreq}</changefreq>\n` +
        `    <priority>${route.priority}</priority>\n` +
        `  </url>`
    );
  }

  for (const cat of categories) {
    const imgUrl = toAbsoluteUrl(origin, cat.image_url);
    urls.push(
      `  <url>\n` +
        `    <loc>${escapeXml(`${origin}/category/${encodeURIComponent(cat.slug)}`)}</loc>\n` +
        `    <lastmod>${today}</lastmod>\n` +
        `    <changefreq>weekly</changefreq>\n` +
        `    <priority>0.90</priority>\n` +
        `    <image:image>\n` +
        `      <image:loc>${escapeXml(imgUrl)}</image:loc>\n` +
        `      <image:title>${escapeXml(cat.name)}</image:title>\n` +
        `    </image:image>\n` +
        `  </url>`
    );
  }

  for (const prod of products) {
    let firstImg = '';
    try {
      const parsed = JSON.parse(prod.images_json || '[]');
      if (Array.isArray(parsed) && parsed[0]) firstImg = parsed[0];
    } catch {
      firstImg = '';
    }
    const lastMod = prod.created_at ? String(prod.created_at).slice(0, 10) : today;
    const imgBlock = firstImg
      ? `    <image:image>\n      <image:loc>${escapeXml(toAbsoluteUrl(origin, firstImg))}</image:loc>\n      <image:title>${escapeXml(prod.name)}</image:title>\n    </image:image>\n`
      : '';
    urls.push(
      `  <url>\n` +
        `    <loc>${escapeXml(`${origin}/product/${encodeURIComponent(prod.slug)}`)}</loc>\n` +
        `    <lastmod>${lastMod}</lastmod>\n` +
        `    <changefreq>weekly</changefreq>\n` +
        `    <priority>0.92</priority>\n` +
        imgBlock +
        `  </url>`
    );
  }

  for (const post of blogs) {
    const lastMod = post.published_at ? String(post.published_at).slice(0, 10) : today;
    const imgBlock = post.image_url
      ? `    <image:image>\n      <image:loc>${escapeXml(toAbsoluteUrl(origin, post.image_url))}</image:loc>\n      <image:title>${escapeXml(post.title)}</image:title>\n    </image:image>\n`
      : '';
    urls.push(
      `  <url>\n` +
        `    <loc>${escapeXml(`${origin}/blog/${encodeURIComponent(post.slug)}`)}</loc>\n` +
        `    <lastmod>${lastMod}</lastmod>\n` +
        `    <changefreq>monthly</changefreq>\n` +
        `    <priority>0.82</priority>\n` +
        imgBlock +
        `  </url>`
    );
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...urls,
    '</urlset>',
  ].join('\n');
}

const DEFAULT_KEYWORDS =
  'Mogra Saffron, Kashmiri Mongra Saffron, Premium Kashmiri Saffron, Kashmiri Lachha Saffron, Pure Kashmiri Saffron, Original Kashmiri Saffron, Pure Kashmiri Kesar, Original Kashmiri Kesar, Authentic Kashmiri Saffron, Best Kashmiri Saffron, Kashmir Saffron, Kashmir Kesar, Pure Saffron, Original Saffron, Premium Saffron, Best Saffron in India, Buy Kashmiri Saffron Online, Buy Pure Kashmiri Saffron, Buy Original Kashmiri Kesar Online, Buy Mongra Saffron Online, Buy Pure Saffron Online, Buy Premium Saffron Online, Kashmiri Saffron Online Shopping, Kesar Online Shopping, Order Kashmiri Saffron, Online Saffron Store India, Best Place to Buy Saffron, Buy Authentic Kashmiri Kesar, Buy Pampore Saffron Online, Pure Kesar Online India, Pure Mongra Saffron, Original Mongra Kesar, Premium Mongra Saffron, Mongra Kesar Online, Buy Mongra Kesar, Mongra Saffron Price, Mongra Kesar Price, Mongra Saffron 1 Gram, Kashmiri Mongra Kesar, Best Mongra Saffron, Authentic Mongra Saffron, Mongra Saffron India, Kashmiri Saffron Price, Saffron Price in India, Kesar Price in India, 1 Gram Saffron Price, 1 Gram Kashmiri Saffron Price, 2 Gram Saffron Price, 5 Gram Saffron Price, Pure Saffron Price Per Gram, Original Kesar Price, Mongra Kesar Price in India, Kashmir Saffron Rate, Saffron Cost Per Gram, Pampore Saffron, Pampore Kashmiri Saffron, Pampore Mongra Saffron, Pampore Kesar, Kashmir Valley Saffron, Organic Premium Kashmiri Saffron, Organic Mogra Kashmiri Saffron, Pure Red Fresh Saffron, Kashmiri GI Tag Saffron, Natural Kashmiri Saffron, Pure Kesari, Half Cut Saffron, Super Negin Saffron, Royal Reserve Mongra Saffron, Benefits of Kashmiri Saffron, Saffron Uses, How to Use Saffron, How to Identify Pure Saffron, How to Check Saffron Purity, Original vs Fake Saffron, Types of Kashmiri Saffron, Mongra vs Lacha Saffron, How to Store Saffron, Saffron for Cooking, Saffron in Milk, Kashmir Ayurveda, Kashmir Ayurveda Saffron, Kashmir Ayurveda 1g Saffron, Buy Kashmir Ayurveda Saffron, Kashmir Ayurveda Online Store, मोगरा सैफ्रन, प्रीमियम कश्मीरी सैफ्रन, कश्मीरी लच्छा सैफ्रन, असली कश्मीरी केसर, शुद्ध कश्मीरी केसर, कश्मीरी मोंगरा केसर, ऑर्गेनिक केसर, असली केसर ऑनलाइन खरीदें, केसर ऑनलाइन खरीदें, कश्मीरी केसर की कीमत, 1 ग्राम केसर की कीमत, शुद्ध केसर की कीमत, असली केसर की पहचान, कश्मीर का असली केसर, मोंगरा केसर ऑनलाइन, पंपोर का असली केसर, कश्मीरी केसर खरीदें, सबसे अच्छा कश्मीरी केसर, Pure Shilajit, Organic Essential Oils, Ladakh Sea Buckthorn Juice';

const MERCHANT_SHIPPING_DETAILS = {
  '@type': 'OfferShippingDetails',
  shippingRate: {
    '@type': 'MonetaryAmount',
    value: '0',
    currency: 'INR',
  },
  shippingDestination: {
    '@type': 'DefinedRegion',
    addressCountry: 'IN',
  },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: {
      '@type': 'QuantitativeValue',
      minValue: 0,
      maxValue: 1,
      unitCode: 'DAY',
    },
    transitTime: {
      '@type': 'QuantitativeValue',
      minValue: 2,
      maxValue: 5,
      unitCode: 'DAY',
    },
  },
};

const MERCHANT_RETURN_POLICY = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'IN',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: 7,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/FreeReturn',
};

function resolveRouteSeoPayload(req) {
  const origin = resolveSiteOrigin(req);
  const rawPath = (req.path || '/').replace(/\/+$/, '') || '/';
  const settings = getPublicSiteSettings();
  const brandName = settings.brandName || 'Kashmir Ayurveda';
  const defaultImg = toAbsoluteUrl(origin, settings.storyImageUrl);
  const priceValidUntil = `${new Date().getFullYear() + 1}-12-31`;

  let title =
    settings.seoTitle ||
    `${brandName} | Pure Kashmiri Saffron, Ladakh Sea Buckthorn & Oils`;
  let description = clipText(
    settings.seoDescription ||
      'Buy GI-tagged Kashmiri Mongra Saffron, Ladakh Sea Buckthorn Juice, Himalayan Shilajit, Badam Almond Oil, Walnut Oil, Apricot Oil & Lavender online.',
    160
  );
  let keywords = DEFAULT_KEYWORDS;
  let canonicalUrl = `${origin}${rawPath === '/' ? '' : rawPath}`;
  let ogType = 'website';
  let ogImage = defaultImg;
  let robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const jsonLdBlocks = [];

  if (
    rawPath.startsWith('/admin') ||
    rawPath.startsWith('/cart') ||
    rawPath.startsWith('/checkout') ||
    rawPath.startsWith('/wishlist') ||
    rawPath.startsWith('/account') ||
    rawPath.startsWith('/order-confirmed')
  ) {
    robots = 'noindex, nofollow';
  }

  // Product detail route: /product/:slug
  if (rawPath.startsWith('/product/')) {
    const slug = decodeURIComponent(rawPath.slice('/product/'.length));
    const row = db
      .prepare(`
        SELECT p.*, c.name as category_name, c.slug as category_slug
        FROM products p
        LEFT JOIN categories c ON c.id = p.category_id
        WHERE (p.slug = ? OR p.id = ?) AND p.is_active = 1
      `)
      .get(slug, slug);

    if (row) {
      const product = mapProduct(row);
      const reviews = db
        .prepare('SELECT * FROM reviews WHERE product_id = ? AND is_approved = 1 ORDER BY created_at DESC LIMIT 5')
        .all(product.id);

      title = product.seoTitle?.trim() || `${product.name} | ${brandName}`;
      description = clipText(product.seoDescription || product.shortDescription || product.description, 160);
      ogType = 'product';
      const imgs = (product.images || []).map((img) => toAbsoluteUrl(origin, img));
      if (imgs[0]) ogImage = imgs[0];
      canonicalUrl = `${origin}/product/${encodeURIComponent(product.slug)}`;
      keywords = `${product.name}, ${product.categoryName || 'Kashmir Ayurveda'}, ${DEFAULT_KEYWORDS}`;

      const isMongraFlagship =
        product.id === 'prod_mongra_saffron' || product.slug === 'pampore-grade-a1-mongra-saffron';

      if (isMongraFlagship) {
        jsonLdBlocks.push({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: 'kashmiri saffron',
          description:
            'Cultivated on the mineral-rich Karewa alluvial terraces of Gundbal, Pampore, Kashmir Ayurveda Premium Kashmiri Saffron — Organic Grade-A1 Pampore Mongra Kesar (प्रीमियम कश्मीरी केसर और ऑर्गेनिक मोंगरा केसर) contains strictly 100% deep crimson stigma tips with zero yellow style fillers—unlike Lacha saffron. Available across 0.5g trial vials (₹419), 1 gram saffron price (₹749), 2 gram saffron price (₹1,390 / ₹695 per g), 5 gram collector tins (₹3,250), and 10 gram family reserve tins (₹6,290), every jar delivers authentic GI-tagged ISO-3632 Grade-A1 quality (>240 crocin strength) direct from Kashmir Valley. Enjoy organic Kashmiri kesar in warm milk, biryani, Kahwa tea, or maternal nutrition.\n\nKey Ayurvedic & Wellness Benefits\n\nMood & Emotional Balance: Rich in natural crocin and safranal known to lift mood and reduce stress.\nRadiant Skin & Glow: Potent antioxidants support clear, luminous complexion from within.\nSupports Memory & Eye Health: Crocin carotenoids help protect cellular vitality and focus.\nRestorative Sleep & Vitality: A warm saffron-milk nightcap promotes calm restfulness.',
          image: 'https://kashmirayurveda.in/product/pampore-grade-a1-mongra-saffron',
          sku: product.sku,
          brand: {
            '@type': 'Brand',
            name: 'kashmir ayurveda',
          },
          offers: {
            '@type': 'Offer',
            url: canonicalUrl,
            price: '419',
            priceCurrency: 'INR',
            priceValidUntil,
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            shippingDetails: MERCHANT_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
            seller: {
              '@type': 'Organization',
              name: brandName,
            },
          },
        });
      } else {
        const productSchema = {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description,
          sku: product.sku,
          mpn: product.sku,
          category: product.categoryName || 'Kashmiri Ayurveda',
          image: imgs.length > 0 ? imgs : [defaultImg],
          brand: {
            '@type': 'Brand',
            name: brandName,
          },
          offers: {
            '@type': 'Offer',
            url: canonicalUrl,
            priceCurrency: 'INR',
            price: Number(product.sellingPrice).toFixed(2),
            priceValidUntil,
            availability:
              product.stockQuantity > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            ...(product.mrp > product.sellingPrice
              ? {
                  priceSpecification: {
                    '@type': 'UnitPriceSpecification',
                    price: Number(product.mrp).toFixed(2),
                    priceCurrency: 'INR',
                    priceType: 'https://schema.org/StrikethroughPrice',
                  },
                }
              : {}),
            shippingDetails: MERCHANT_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
            seller: {
              '@type': 'Organization',
              name: brandName,
            },
          },
        };
        if (product.reviewCount > 0 || reviews.length > 0) {
          productSchema.aggregateRating = {
            '@type': 'AggregateRating',
            ratingValue: Number(product.ratingAvg.toFixed(1)),
            reviewCount: Math.max(product.reviewCount, reviews.length),
          };
        }
        if (reviews.length > 0) {
          productSchema.review = reviews.map((r) => ({
            '@type': 'Review',
            reviewRating: {
              '@type': 'Rating',
              ratingValue: Number(r.rating),
              bestRating: 5,
              worstRating: 1,
            },
            author: {
              '@type': 'Person',
              name: String(r.customer_name || 'Verified Customer'),
            },
            headline: String(r.title || ''),
            reviewBody: String(r.comment || ''),
          }));
        }

        jsonLdBlocks.push(productSchema);
      }
      jsonLdBlocks.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
          ...(product.categorySlug
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: product.categoryName || 'Shop',
                  item: `${origin}/category/${encodeURIComponent(product.categorySlug)}`,
                },
              ]
            : []),
          {
            '@type': 'ListItem',
            position: product.categorySlug ? 3 : 2,
            name: product.name,
            item: canonicalUrl,
          },
        ],
      });
    } else {
      robots = 'noindex, follow';
      title = `Product Not Found | ${brandName}`;
    }
  } else if (rawPath.startsWith('/category/')) {
    const slug = decodeURIComponent(rawPath.slice('/category/'.length));
    const catRow = db.prepare('SELECT * FROM categories WHERE slug = ? AND is_active = 1').get(slug);
    if (catRow) {
      const cat = mapCategory(catRow);
      title = cat.seoTitle || `${cat.name} | ${brandName}`;
      description = clipText(cat.seoDescription || cat.description, 160);
      ogImage = toAbsoluteUrl(origin, cat.imageUrl);
      canonicalUrl = `${origin}/category/${encodeURIComponent(cat.slug)}`;
      keywords = `${cat.name}, Kashmiri ${cat.name}, ${DEFAULT_KEYWORDS}`;

      const prods = db
        .prepare('SELECT id, name, slug, selling_price, images_json FROM products WHERE category_id = ? AND is_active = 1 ORDER BY is_best_seller DESC LIMIT 12')
        .all(cat.id);
      jsonLdBlocks.push({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        description,
        url: canonicalUrl,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: prods.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${origin}/product/${encodeURIComponent(p.slug)}`,
            name: p.name,
          })),
        },
      });
      jsonLdBlocks.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
          { '@type': 'ListItem', position: 2, name: cat.name, item: canonicalUrl },
        ],
      });
    }
  } else if (rawPath === '/shop') {
    title = `Buy Original Kashmiri Saffron Online | 1g, 2g & 5g Mongra Kesar Price | ${brandName}`;
    description =
      'Shop authentic Pampore Kashmiri Mongra Saffron (शुद्ध कश्मीरी केसर) direct from Kashmir. Compare 1g, 2g, 5g saffron price per gram, Shilajit, Sea Buckthorn & oils.';
    canonicalUrl = `${origin}/shop`;
    const prods = db
      .prepare('SELECT name, slug FROM products WHERE is_active = 1 ORDER BY is_best_seller DESC LIMIT 20')
      .all();
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: canonicalUrl,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: prods.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${origin}/product/${encodeURIComponent(p.slug)}`,
          name: p.name,
        })),
      },
    });
  } else if (rawPath === '/faq') {
    title = `FAQs: Kashmiri Saffron, Sea Buckthorn & Pure Oils | ${brandName}`;
    description =
      'Answers on verifying Pampore Mongra saffron purity, Ladakh Sea Buckthorn Omega-7 benefits, NABL Shilajit lab testing, COD & Pan-India express shipping.';
  } else if (rawPath.startsWith('/blog/')) {
    const blogSlug = decodeURIComponent(rawPath.slice('/blog/'.length));
    const post = db
      .prepare('SELECT * FROM blog_posts WHERE (slug = ? OR id = ?) AND is_published = 1')
      .get(blogSlug, blogSlug);
    if (post) {
      title = `${post.title} | ${brandName}`;
      description = clipText(post.excerpt || post.content, 160);
      ogType = 'article';
      ogImage = toAbsoluteUrl(origin, post.image_url);
      canonicalUrl = `${origin}/blog/${encodeURIComponent(post.slug)}`;
      keywords = `${post.title}, ${DEFAULT_KEYWORDS}`;
      jsonLdBlocks.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description,
        image: ogImage,
        datePublished: post.published_at,
        author: {
          '@type': 'Person',
          name: post.author || 'Kashmir Ayurveda Editorial',
        },
        publisher: {
          '@type': 'Organization',
          name: brandName,
        },
        mainEntityOfPage: canonicalUrl,
      });
      jsonLdBlocks.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
          { '@type': 'ListItem', position: 2, name: 'Ayurveda Journal', item: `${origin}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
        ],
      });
    }
  } else if (rawPath === '/blog') {
    title = `Ayurveda & Harvest Journal — Pampore Saffron Price, Benefits & Essential Oils | ${brandName}`;
    description =
      'Authoritative guides on Kashmiri Mongra saffron price per gram, health benefits of organic saffron, pure Himalayan Shilajit tests & organic essential oils.';
  } else if (rawPath === '/about') {
    title = `Our Heritage Story — Gundbal, Pampore & Leh-Ladakh | ${brandName}`;
    description =
      'Meet the saffron farmers, mountain honey beekeepers, and Ladakh sea buckthorn harvesters behind Kashmir Ayurveda in Gundbal, Pampore (191103).';
  } else if (rawPath === '/wholesale') {
    title = 'Wholesale Kashmiri Saffron Supplier India | MOQ 20g & 20 Bottles | Kashmir Ayurveda';
    description =
      'Buy B2B wholesale Mogra Saffron, Premium Kashmiri Saffron & Kashmiri Lachha Saffron directly from Pampore. MOQ 20g bulk packs or 20 bottles. Call +91 9055369177.';
    keywords =
      'wholesale Kashmiri saffron, Mogra Saffron wholesale, Premium Kashmiri Saffron wholesale, Kashmiri Lachha Saffron wholesale, buy bulk Kashmiri kesar, saffron supplier Pampore, 1 kg Kashmiri saffron price, saffron MOQ 20g';
    ogImage = toAbsoluteUrl(origin, '/src/assets/images/hero_kashmir_saffron_1795009089993.jpg');
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'OfferCatalog',
      name: 'Kashmir Ayurveda B2B Wholesale Saffron & Botanicals Catalog',
      url: `${origin}/wholesale`,
      itemListElement: [
        {
          '@type': 'Offer',
          name: 'Mogra Saffron — Grade-A1 Export (MOQ 20g / 20 Bottles)',
          url: `${origin}/wholesale`,
          priceCurrency: 'INR',
          price: '6850',
          priceValidUntil,
          availability: 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          shippingDetails: MERCHANT_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
        },
        {
          '@type': 'Offer',
          name: 'Premium Kashmiri Saffron — Organic GI Pampore (MOQ 20g / 20 Bottles)',
          url: `${origin}/wholesale`,
          priceCurrency: 'INR',
          price: '7100',
          priceValidUntil,
          availability: 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          shippingDetails: MERCHANT_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
        },
        {
          '@type': 'Offer',
          name: 'Kashmiri Lachha Saffron — Whole Pampore Filaments (MOQ 20g / 20 Bottles)',
          url: `${origin}/wholesale`,
          priceCurrency: 'INR',
          price: '2550',
          priceValidUntil,
          availability: 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          shippingDetails: MERCHANT_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
        },
      ],
    });
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is the Minimum Order Quantity (MOQ) for wholesale Kashmiri saffron?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Our wholesale Minimum Order Quantity (MOQ) is either 20g bulk pack or 20 retail jars/bottles across our three flagship saffron grades: Mogra Saffron, Premium Kashmiri Saffron, and Kashmiri Lachha Saffron.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do wholesale shipments include ISO-3632 lab certificates and GST invoices?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, every B2B wholesale shipment includes batch-wise ISO-3632 certificates, FSSAI documentation, and GST invoices.',
          },
        },
      ],
    });
  } else if (rawPath === '/kashmiri-saffron') {
    title = 'Buy Kashmiri Saffron(Kesar) Online at best price | Kashmir Ayurveda';
    description =
      'Buy 100% original Kashmiri Saffron, From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood from Pampore. Free delivery · 7-day returns.';
    keywords =
      'Buy Kashmiri Saffron(Kesar) Online at best price, Buy 100% original Kashmiri Saffron, 100% Pure Organic Superfood, Kashmiri saffron, Kashmiri kesar, Pampore saffron, pure saffron price, GI tagged Kashmiri saffron';
    canonicalUrl = 'https://kashmirayurveda.in/kashmiri-saffron';
    ogType = 'product';
    ogImage = toAbsoluteUrl(origin, '/src/assets/images/cat_saffron_1795009090608.jpg');
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'Buy Kashmiri Saffron(Kesar) Online at best price',
      image: ogImage,
      brand: { '@type': 'Brand', name: 'Kashmir Ayurveda' },
      description:
        'Buy 100% original Kashmiri Saffron, From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood from Gundbal, Pampore. Free delivery · 7-day returns.',
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: 'INR',
        price: '499.00',
        priceValidUntil,
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: '599.00',
          priceCurrency: 'INR',
          priceType: 'https://schema.org/StrikethroughPrice',
        },
        shippingDetails: MERCHANT_SHIPPING_DETAILS,
        hasMerchantReturnPolicy: MERCHANT_RETURN_POLICY,
        seller: {
          '@type': 'Organization',
          name: 'Kashmir Ayurveda',
        },
      },
    });
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is Kashmiri saffron?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Kashmiri saffron (kesar) is GI-tagged saffron grown in Pampore, Kashmir—a 100% Pure Organic Superfood known for deep red colour and strong aroma.',
          },
        },
        {
          '@type': 'Question',
          name: 'What is the cost of 1 kg Kashmiri kesar?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '1 kg Kashmiri saffron rates are Rs. 1,30,000/kg for Kashmiri Premium Kesar (Lacha), Rs. 3,50,000/kg for Kashmiri Mongra Kesar, and Rs. 3,60,000/kg for Certified Organic Kesar. Retail packs start from Rs. 499.00 (Regular price Rs. 599.00) and 1g at Rs. 749.',
          },
        },
        {
          '@type': 'Question',
          name: 'How to identify real Kashmiri saffron?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Real threads are deep red with a lighter tip and release colour slowly in warm water while the thread stays red.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is Kashmiri saffron the best?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Kashmiri saffron from Pampore is widely valued for its deep colour, rich aroma, and high crocin strength.',
          },
        },
        {
          '@type': 'Question',
          name: 'How much does 1 g of saffron cost?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Our Kashmiri saffron is Rs. 749 for 1 g, with 0.5 g trial vials starting from Rs. 499.00 (Regular price Rs. 599.00) with Free delivery and 7-day returns.',
          },
        },
        {
          '@type': 'Question',
          name: 'How to use saffron?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Soak 4 to 6 threads in 2 tablespoons of warm milk or water for 10 to 15 minutes, then add to your dish.',
          },
        },
      ],
    });
  } else if (rawPath === '/contact') {
    title = `Contact Kashmir Ayurveda — Pampore, Jammu & Kashmir`;
    description =
      'Reach Kashmir Ayurveda in Gundbal, Pampore (+91 9055369177) for saffron dosage guidance, NABL lab reports, wholesale orders & customer support.';
  }

  // Always include Website + Store schema on root / fallback
  if (jsonLdBlocks.length === 0) {
    const featured = db
      .prepare('SELECT name, slug FROM products WHERE is_active = 1 ORDER BY is_best_seller DESC, is_featured DESC LIMIT 12')
      .all();
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'Store',
      name: brandName,
      url: origin,
      logo: toAbsoluteUrl(origin, '/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg'),
      image: defaultImg,
      telephone: settings.phone || '+91 9055369177',
      email: settings.supportEmail || 'care@kashmirayurveda.in',
      description,
      priceRange: '₹369 - ₹3,250',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Gundbal, Pampore',
        addressLocality: 'Pulwama',
        addressRegion: 'Jammu & Kashmir',
        postalCode: '191103',
        addressCountry: 'IN',
      },
    });
    jsonLdBlocks.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: brandName,
      url: origin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/shop?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    });
    if (featured.length > 0) {
      jsonLdBlocks.push({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Kashmir Ayurveda Flagship Botanicals',
        itemListElement: featured.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${origin}/product/${encodeURIComponent(p.slug)}`,
          name: p.name,
        })),
      });
    }
  }

  return {
    title,
    description,
    keywords,
    canonicalUrl,
    ogType,
    ogImage,
    robots,
    brandName,
    origin,
    jsonLdBlocks,
    googleVerification: settings.googleSearchConsoleTag || '',
  };
}

export function injectRouteSeoIntoHtml(html, req) {
  try {
    const seo = resolveRouteSeoPayload(req);
    const metaTags = [
      `<title data-rh="true">${escapeHtmlAttr(seo.title)}</title>`,
      `<meta data-rh="true" name="description" content="${escapeHtmlAttr(seo.description)}" />`,
      `<meta data-rh="true" name="keywords" content="${escapeHtmlAttr(seo.keywords)}" />`,
      `<meta data-rh="true" name="robots" content="${escapeHtmlAttr(seo.robots)}" />`,
      `<link data-rh="true" rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
      `<link data-rh="true" rel="alternate" hreflang="en-IN" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
      `<link data-rh="true" rel="alternate" hreflang="hi-IN" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
      `<link data-rh="true" rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
      `<meta data-rh="true" property="og:type" content="${escapeHtmlAttr(seo.ogType)}" />`,
      `<meta data-rh="true" property="og:site_name" content="${escapeHtmlAttr(seo.brandName)}" />`,
      `<meta data-rh="true" property="og:locale" content="en_IN" />`,
      `<meta data-rh="true" property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
      `<meta data-rh="true" property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
      `<meta data-rh="true" property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
      `<meta data-rh="true" property="og:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
      `<meta data-rh="true" name="twitter:card" content="summary_large_image" />`,
      `<meta data-rh="true" name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
      `<meta data-rh="true" name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
      `<meta data-rh="true" name="twitter:image" content="${escapeHtmlAttr(seo.ogImage)}" />`,
      ...(seo.googleVerification
        ? [`<meta data-rh="true" name="google-site-verification" content="${escapeHtmlAttr(seo.googleVerification)}" />`]
        : []),
      ...seo.jsonLdBlocks.map(
        (block) => `<script data-rh="true" type="application/ld+json">${safeJsonLd(block)}</script>`
      ),
    ].join('\n    ');

    // Replace existing static head SEO block cleanly so there are never duplicate titles/tags
    let output = html
      .replace(/<title[\s\S]*?<\/title>/i, '')
      .replace(/<meta[^>]*name=["'](?:description|keywords|robots)["'][^>]*>/gi, '')
      .replace(/<meta[^>]*property=["']og:[^"']+["'][^>]*>/gi, '')
      .replace(/<meta[^>]*name=["']twitter:[^"']+["'][^>]*>/gi, '')
      .replace(/<link[^>]*rel=["']canonical["'][^>]*>/gi, '')
      .replace(/<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, '');

    return output.replace('</head>', `    ${metaTags}\n  </head>`);
  } catch {
    return html;
  }
}
