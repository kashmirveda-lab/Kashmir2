import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import express from 'express';
import dotenv from 'dotenv';
import { db, initDatabase, uid } from './server/db.js';
import {
  attachSession,
  clearSessionCookie,
  hashPassword,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  signGatewaySessionToken,
  signSessionToken,
  verifyGatewaySessionToken,
  verifyPassword,
} from './server/auth.js';
import {
  buildActivePublicGateways,
  getEffectivePaymentCredentials,
  getEffectiveShippingCredentials,
  getPublicCourierDetails,
  getPublicSiteSettings,
  getSiteSettings,
  mapAddress,
  mapBanner,
  mapBlog,
  mapCategory,
  mapContact,
  mapCoupon,
  mapNotificationLog,
  mapOrder,
  mapPincode,
  mapProduct,
  mapReview,
  mapStorefrontVideo,
  mapUser,
  mapWholesale,
  mergeNotificationSettings,
  mergePaymentSettings,
  mergeShippingIntegrations,
  sanitizeCustomCouriersList,
  sanitizeCustomGatewaysList,
  saveNotificationCredentials,
  savePaymentCredentials,
  saveShippingCredentials,
  slugify,
} from './server/helpers.js';
import {
  getNotificationChannelStatus,
  triggerOrderStatusNotificationHook,
} from './server/notifications.js';
import {
  getSeasonalContextSnapshot,
  resolveAutoFestivalCoupon,
} from './server/kashmirSeasons.js';
import {
  buildRobotsTxt,
  buildSitemapXml,
  expandSearchTerms,
  injectRouteSeoIntoHtml,
  resolveSiteOrigin,
} from './server/seo.js';

dotenv.config();
initDatabase();

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Lightweight native Brotli / Gzip response compression for fast initial load
app.use((req, res, next) => {
  if (req.headers.range || req.method === 'HEAD') return next();
  const acceptEnc = String(req.headers['accept-encoding'] || '');
  const enc = acceptEnc.includes('br') ? 'br' : acceptEnc.includes('gzip') ? 'gzip' : '';
  if (!enc) return next();

  const origSend = res.send.bind(res);
  res.send = (body) => {
    const contentType = String(res.getHeader('Content-Type') || '');
    const isCompressible =
      typeof body === 'string' ||
      Buffer.isBuffer(body)
        ? /text\/|application\/(?:javascript|json|xml)|image\/svg\+xml/i.test(contentType) ||
          typeof body === 'string'
        : false;
    if (!isCompressible || res.headersSent || res.getHeader('Content-Encoding')) {
      return origSend(body);
    }
    const rawBuf = Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf-8');
    if (rawBuf.length < 1024) {
      return origSend(body);
    }
    try {
      const compressed =
        enc === 'br'
          ? zlib.brotliCompressSync(rawBuf, {
              params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
            })
          : zlib.gzipSync(rawBuf, { level: 6 });
      res.setHeader('Content-Encoding', enc);
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', String(compressed.length));
      return origSend(compressed);
    } catch {
      return origSend(body);
    }
  };
  next();
});

app.use('/api/admin/upload', express.json({ limit: '60mb' }));
app.use(express.json({ limit: '10mb' }));
app.use(attachSession);
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '30d', etag: true }));
app.use('/assets', express.static(path.resolve(process.cwd(), 'public', 'assets'), { dotfiles: 'allow', maxAge: '30d', etag: true }));
app.use('/src/assets', express.static(path.resolve(process.cwd(), 'src', 'assets'), { maxAge: '30d', dotfiles: 'allow', etag: true }));

// ==================== HEALTH & SEO ====================
app.get('/api/health', (_req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({ ok: true, service: 'kashmir-ayurveda-api' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Database error' });
  }
});

const DEPRECATED_SAFFRON_SLUG_REDIRECTS = {
  'organic-mogra-kashmiri-saffron': 'pampore-grade-a1-mongra-saffron',
  'prod_organic_mogra_kashmiri_saffron': 'pampore-grade-a1-mongra-saffron',
  'pure-red-fresh-saffron': 'pampore-grade-a1-mongra-saffron',
  'prod_pure_red_fresh_saffron': 'pampore-grade-a1-mongra-saffron',
  'buy-now-kashmiri-saffron': 'premium-kashmiri-saffron-reserve',
  'prod_buy_now_kashmiri_saffron': 'premium-kashmiri-saffron-reserve',
  'kashmiri-gi-tag-saffron': 'premium-kashmiri-saffron-reserve',
  'prod_kashmiri_gi_tag_saffron': 'premium-kashmiri-saffron-reserve',
  'natural-kashmiri-saffron': 'premium-kashmiri-saffron-reserve',
  'prod_natural_kashmiri_saffron': 'premium-kashmiri-saffron-reserve',
  'kashmir-ayurveda-premium-pure-kesari': 'premium-kashmiri-saffron-reserve',
  'prod_ka_premium_pure_kesari': 'premium-kashmiri-saffron-reserve',
  'organic-premium-kashmiri-saffron': 'premium-kashmiri-saffron-reserve',
  'prod_organic_premium_kashmiri_saffron': 'premium-kashmiri-saffron-reserve',
};

app.get('/product/:slug', (req, res, next) => {
  const targetSlug = DEPRECATED_SAFFRON_SLUG_REDIRECTS[req.params.slug];
  if (targetSlug) {
    res.redirect(301, `/product/${targetSlug}`);
    return;
  }
  next();
});

app.get('/robots.txt', (req, res) => {
  const origin = resolveSiteOrigin(req);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(buildRobotsTxt(origin));
});

app.get('/sitemap.xml', (req, res) => {
  try {
    const origin = resolveSiteOrigin(req);
    const xml = buildSitemapXml(origin);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=1800');
    res.send(xml);
  } catch (err) {
    res.status(500).send('Unable to generate sitemap');
  }
});

app.get('/api/seasonal-context', (req, res) => {
  const dateParam = typeof req.query.date === 'string' ? req.query.date : '';
  const targetDate = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
    ? new Date(`${dateParam}T12:00:00`)
    : new Date();
  const safeDate = Number.isNaN(targetDate.getTime()) ? new Date() : targetDate;
  res.json(getSeasonalContextSnapshot(safeDate));
});

// ==================== AUTH & PROFILE ====================
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password, referredBy } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }
  const userId = uid('usr_');
  const referralCode =
    name.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5) +
    crypto.randomBytes(2).toString('hex').toUpperCase();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO users (id, name, email, phone, password_hash, role, referral_code, referred_by, created_at)
    VALUES (?, ?, ?, ?, ?, 'customer', ?, ?, ?)
  `).run(
    userId,
    name.trim(),
    normalizedEmail,
    (phone || '').trim(),
    hashPassword(password),
    referralCode,
    referredBy?.trim() || null,
    now
  );

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const token = signSessionToken({ userId, role: 'customer' });
  setSessionCookie(res, token, req);
  res.status(201).json({ user: mapUser(userRow) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password, adminOnly } = req.body || {};
  if (!email?.trim() || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }
  const row = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(email.trim().toLowerCase());

  if (!row || !verifyPassword(password, String(row.password_hash))) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  if (adminOnly && row.role !== 'admin') {
    res.status(403).json({ error: 'This portal is restricted to Kashmir Ayurveda administrators.' });
    return;
  }
  const role = row.role === 'admin' ? 'admin' : 'customer';
  const token = signSessionToken({ userId: String(row.id), role });
  setSessionCookie(res, token, req);
  res.json({ user: mapUser(row) });
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(res, req);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  if (!req.session) {
    res.json({ user: null });
    return;
  }
  const row = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(req.session.userId);
  if (!row) {
    clearSessionCookie(res, req);
    res.json({ user: null });
    return;
  }
  res.json({ user: mapUser(row) });
});

app.put('/api/auth/profile', requireAuth, (req, res) => {
  const { name, phone, currentPassword, newPassword } = req.body || {};
  const row = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(req.session.userId);
  if (!row) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  let nextHash = String(row.password_hash);
  if (newPassword) {
    if (!currentPassword || !verifyPassword(currentPassword, nextHash)) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }
    nextHash = hashPassword(newPassword);
  }

  db.prepare('UPDATE users SET name = ?, phone = ?, password_hash = ? WHERE id = ?').run(
    name?.trim() || String(row.name),
    phone !== undefined ? phone.trim() : String(row.phone),
    nextHash,
    req.session.userId
  );

  const updated = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(req.session.userId);
  res.json({ user: mapUser(updated) });
});

// ==================== CUSTOMER ACCOUNT ====================
app.get('/api/account/addresses', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC')
    .all(req.session.userId);
  res.json({ addresses: rows.map(mapAddress) });
});

app.post('/api/account/addresses', requireAuth, (req, res) => {
  const { label, fullName, phone, line1, line2, city, state, pincode, isDefault } = req.body || {};
  if (!fullName || !phone || !line1 || !city || !state || !pincode) {
    res.status(400).json({ error: 'All required address fields must be provided.' });
    return;
  }
  const id = uid('addr_');
  if (isDefault) {
    db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.session.userId);
  }
  db.prepare(`
    INSERT INTO addresses (id, user_id, label, full_name, phone, line1, line2, city, state, pincode, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    req.session.userId,
    label || 'Home',
    fullName,
    phone,
    line1,
    line2 || '',
    city,
    state,
    pincode,
    isDefault ? 1 : 0
  );
  const row = db.prepare('SELECT * FROM addresses WHERE id = ?').get(id);
  res.status(201).json({ address: mapAddress(row) });
});

app.delete('/api/account/addresses/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(
    req.params.id,
    req.session.userId
  );
  res.json({ ok: true });
});

app.get('/api/account/orders', requireAuth, (req, res) => {
  const user = db
    .prepare('SELECT email FROM users WHERE id = ?')
    .get(req.session.userId);
  const rows = db
    .prepare(
      'SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC'
    )
    .all(req.session.userId, user?.email || '');
  res.json({ orders: rows.map(mapOrder) });
});

app.get('/api/account/orders/:orderNumber/live-tracking', requireAuth, async (req, res) => {
  const user = db
    .prepare('SELECT id, email, role FROM users WHERE id = ?')
    .get(req.session.userId);
  const row = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)')
    .get(req.params.orderNumber.trim());
  if (!row) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const isOwner =
    (row.user_id && row.user_id === req.session.userId) ||
    (user?.email && String(row.customer_email || '').toLowerCase() === String(user.email).toLowerCase()) ||
    user?.role === 'admin' ||
    req.session.role === 'admin';

  if (!isOwner) {
    res.status(403).json({ error: 'Not authorized to track this order.' });
    return;
  }

  const order = mapOrder(row);
  const tracking = await fetchLiveCarrierTracking(order);
  res.json({ order, tracking });
});

app.get('/api/account/wishlist', requireAuth, (req, res) => {
  const rows = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM wishlist w
      JOIN products p ON p.id = w.product_id
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE w.user_id = ? AND p.is_active = 1
      ORDER BY w.created_at DESC
    `)
    .all(req.session.userId);
  res.json({ products: rows.map(mapProduct) });
});

app.post('/api/account/wishlist/toggle', requireAuth, (req, res) => {
  const { productId } = req.body || {};
  if (!productId) {
    res.status(400).json({ error: 'productId is required.' });
    return;
  }
  const existing = db
    .prepare('SELECT 1 FROM wishlist WHERE user_id = ? AND product_id = ?')
    .get(req.session.userId, productId);
  if (existing) {
    db.prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?').run(
      req.session.userId,
      productId
    );
    res.json({ wishlisted: false });
  } else {
    db.prepare('INSERT INTO wishlist (user_id, product_id, created_at) VALUES (?, ?, ?)').run(
      req.session.userId,
      productId,
      new Date().toISOString()
    );
    res.json({ wishlisted: true });
  }
});

// ==================== PUBLIC STOREFRONT & CATALOG ====================
app.get('/api/storefront', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
  const categories = db
    .prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
      WHERE c.is_active = 1
      GROUP BY c.id
      ORDER BY c.sort_order ASC
    `)
    .all();

  const banners = db
    .prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC')
    .all();

  const allProducts = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1
      ORDER BY p.created_at DESC
    `)
    .all()
    .map(mapProduct);

  const reviews = db
    .prepare(`
      SELECT r.*, p.name as product_name
      FROM reviews r
      JOIN products p ON p.id = r.product_id
      WHERE r.is_approved = 1
      ORDER BY r.created_at DESC
      LIMIT 6
    `)
    .all();

  const blogs = db
    .prepare('SELECT * FROM blog_posts WHERE is_published = 1 ORDER BY published_at DESC')
    .all();

  const videos = db
    .prepare('SELECT * FROM storefront_videos WHERE is_active = 1 ORDER BY sort_order ASC, created_at DESC')
    .all();

  res.json({
    settings: getPublicSiteSettings(),
    categories: categories.map(mapCategory),
    banners: banners.map(mapBanner),
    products: allProducts,
    reviews: reviews.map(mapReview),
    blogs: blogs.map(mapBlog),
    videos: videos.map(mapStorefrontVideo),
  });
});

app.get('/api/products', (req, res) => {
  const { category, search, minPrice, maxPrice, sort, tag } = req.query || {};
  const clauses = ['p.is_active = 1'];
  const params = [];

  if (category && category !== 'all') {
    clauses.push('(c.slug = ? OR p.category_id = ?)');
    params.push(category, category);
  }
  if (typeof search === 'string' && search.trim()) {
    const expanded = expandSearchTerms(search);
    const termClauses = [];
    for (const term of expanded) {
      const q = `%${term}%`;
      termClauses.push(
        '(LOWER(p.name) LIKE ? OR LOWER(p.short_description) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(p.ingredients) LIKE ? OR LOWER(p.seo_title) LIKE ? OR LOWER(p.seo_description) LIKE ? OR LOWER(c.name) LIKE ?)'
      );
      params.push(q, q, q, q, q, q, q);
    }
    if (termClauses.length > 0) {
      clauses.push(`(${termClauses.join(' OR ')})`);
    }
  }
  if (minPrice && !Number.isNaN(Number(minPrice))) {
    clauses.push('p.selling_price >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    clauses.push('p.selling_price <= ?');
    params.push(Number(maxPrice));
  }
  if (tag === 'featured') clauses.push('p.is_featured = 1');
  if (tag === 'bestseller') clauses.push('p.is_best_seller = 1');
  if (tag === 'new') clauses.push('p.is_new_arrival = 1');
  if (tag === 'offer') clauses.push('p.is_special_offer = 1');

  let orderBy = 'p.is_best_seller DESC, p.created_at DESC';
  if (sort === 'price_asc') orderBy = 'p.selling_price ASC';
  if (sort === 'price_desc') orderBy = 'p.selling_price DESC';
  if (sort === 'rating') orderBy = 'p.rating_avg DESC';
  if (sort === 'newest') orderBy = 'p.created_at DESC';

  const sql = `
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE ${clauses.join(' AND ')}
    ORDER BY ${orderBy}
  `;
  const rows = db.prepare(sql).all(...params);
  res.json({ products: rows.map(mapProduct) });
});

app.get('/api/products/:slug', (req, res) => {
  const resolvedLookup = DEPRECATED_SAFFRON_SLUG_REDIRECTS[req.params.slug] || req.params.slug;
  const row = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE (p.slug = ? OR p.id = ?) AND p.is_active = 1
    `)
    .get(resolvedLookup, resolvedLookup);

  if (!row) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const product = mapProduct(row);
  const reviews = db
    .prepare(
      'SELECT * FROM reviews WHERE product_id = ? AND is_approved = 1 ORDER BY created_at DESC'
    )
    .all(product.id);

  const relatedRows = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1 AND p.id != ? AND (p.category_id = ? OR p.id IN (SELECT value FROM json_each(?)))
      LIMIT 4
    `)
    .all(product.id, product.categoryId, JSON.stringify(product.relatedIds));

  res.json({
    product,
    reviews: reviews.map(mapReview),
    relatedProducts: relatedRows.map(mapProduct),
  });
});

app.post('/api/products/:id/reviews', (req, res) => {
  if (!req.session?.userId) {
    res.status(401).json({ error: 'Please sign in to submit a product review.' });
    return;
  }

  const { customerName, rating, title, comment } = req.body || {};
  const displayName = (customerName || req.session.name || '').trim();
  if (!displayName || !title?.trim() || !comment?.trim() || !rating) {
    res.status(400).json({ error: 'Name, rating, title, and review comment are required.' });
    return;
  }
  const prod = db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
  if (!prod) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
  const id = uid('rev_');
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO reviews (id, product_id, user_id, customer_name, rating, title, comment, is_approved, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
  `).run(
    id,
    req.params.id,
    req.session.userId,
    displayName,
    cleanRating,
    title.trim(),
    comment.trim(),
    now
  );

  const stats = db
    .prepare(
      'SELECT AVG(rating) as avg_r, COUNT(*) as cnt FROM reviews WHERE product_id = ? AND is_approved = 1'
    )
    .get(req.params.id);

  const ratingAvg = Number((stats.avg_r || 5).toFixed(1));
  const reviewCount = stats.cnt || 1;

  db.prepare('UPDATE products SET rating_avg = ?, review_count = ? WHERE id = ?').run(
    ratingAvg,
    reviewCount,
    req.params.id
  );

  const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
  res.status(201).json({ review: mapReview(created), ratingAvg, reviewCount });
});

app.put('/api/reviews/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  if (existing.user_id !== req.session.userId && req.session.role !== 'admin') {
    res.status(403).json({ error: 'You can only edit your own reviews.' });
    return;
  }

  const { rating, title, comment } = req.body || {};
  const cleanTitle = String(title || '').trim();
  const cleanComment = String(comment || '').trim();
  if (cleanTitle.length < 3 || cleanComment.length < 10) {
    res.status(400).json({ error: 'Headline (3+ chars) and review comment (10+ chars) are required.' });
    return;
  }
  const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || existing.rating)));

  db.prepare('UPDATE reviews SET rating = ?, title = ?, comment = ? WHERE id = ?').run(
    cleanRating,
    cleanTitle.slice(0, 160),
    cleanComment.slice(0, 2000),
    req.params.id
  );

  const stats = db
    .prepare(
      'SELECT AVG(rating) as avg_r, COUNT(*) as cnt FROM reviews WHERE product_id = ? AND is_approved = 1'
    )
    .get(existing.product_id);
  const ratingAvg = stats.cnt > 0 ? Number((stats.avg_r || 5).toFixed(1)) : 5.0;
  db.prepare('UPDATE products SET rating_avg = ?, review_count = ? WHERE id = ?').run(
    ratingAvg,
    stats.cnt || 0,
    existing.product_id
  );

  res.json({ rating: cleanRating, title: cleanTitle, comment: cleanComment, ratingAvg, reviewCount: stats.cnt || 0 });
});

app.delete('/api/reviews/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  if (existing.user_id !== req.session.userId && req.session.role !== 'admin') {
    res.status(403).json({ error: 'You can only delete your own reviews.' });
    return;
  }

  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);

  const stats = db
    .prepare(
      'SELECT AVG(rating) as avg_r, COUNT(*) as cnt FROM reviews WHERE product_id = ? AND is_approved = 1'
    )
    .get(existing.product_id);
  const ratingAvg = stats.cnt > 0 ? Number((stats.avg_r || 5).toFixed(1)) : 5.0;
  db.prepare('UPDATE products SET rating_avg = ?, review_count = ? WHERE id = ?').run(
    ratingAvg,
    stats.cnt || 0,
    existing.product_id
  );

  res.json({ ok: true, ratingAvg, reviewCount: stats.cnt || 0 });
});

app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body || {};
  if (!code?.trim()) {
    res.status(400).json({ error: 'Please enter a coupon code.' });
    return;
  }
  const cleanCode = code.trim();
  const row = db
    .prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) AND is_active = 1')
    .get(cleanCode);

  if (!row) {
    const festivalRes = resolveAutoFestivalCoupon(cleanCode, Number(subtotal || 0), new Date());
    if (festivalRes?.found) {
      if (!festivalRes.valid) {
        res.status(400).json({ error: festivalRes.error || 'Festival coupon is not valid for this order.' });
        return;
      }
      res.json({
        coupon: festivalRes.coupon,
        discountAmount: festivalRes.discountAmount,
        festival: festivalRes.festival || null,
      });
      return;
    }
    res.status(404).json({ error: 'Invalid or inactive coupon code.' });
    return;
  }
  const cpn = mapCoupon(row);
  if (cpn.usedCount >= cpn.usageLimit) {
    res.status(400).json({ error: 'This coupon has reached its redemption limit.' });
    return;
  }
  if (new Date(cpn.expiresAt).getTime() < Date.now()) {
    res.status(400).json({ error: 'This coupon has expired.' });
    return;
  }
  const orderSubtotal = Number(subtotal || 0);
  if (orderSubtotal < cpn.minOrderAmount) {
    res.status(400).json({
      error: `Minimum order value of ₹${cpn.minOrderAmount.toLocaleString('en-IN')} required for ${cpn.code}.`,
    });
    return;
  }

  let discount =
    cpn.discountType === 'percent'
      ? Math.round((orderSubtotal * cpn.discountValue) / 100)
      : cpn.discountValue;
  if (cpn.maxDiscount > 0) {
    discount = Math.min(discount, cpn.maxDiscount);
  }
  discount = Math.min(discount, orderSubtotal);

  res.json({ coupon: cpn, discountAmount: discount });
});

app.get('/api/pincode/:code', (req, res) => {
  const pin = req.params.code.replace(/\D/g, '');
  if (pin.length !== 6) {
    res.status(400).json({ error: 'Please enter a valid 6-digit Indian pincode.' });
    return;
  }
  const prefix = pin.slice(0, 2);
  const row = db
    .prepare('SELECT * FROM pincode_rates WHERE pincode_prefix = ?')
    .get(prefix);
  const settings = getSiteSettings();

  if (row) {
    const rule = mapPincode(row);
    res.json({
      pincode: pin,
      serviceable: rule.serviceable,
      codAvailable: rule.codAvailable,
      regionName: rule.regionName,
      estimatedDays: rule.estimatedDays,
      shippingCharge: rule.shippingCharge,
      freeShippingThreshold: settings.freeShippingThreshold,
      shippingPartner: settings.defaultShippingPartner,
    });
    return;
  }

  // Standard Pan-India pincode coverage (Indian pincodes start with 1–8)
  const firstDigit = Number(pin[0]);
  if (firstDigit >= 1 && firstDigit <= 8) {
    res.json({
      pincode: pin,
      serviceable: true,
      codAvailable: true,
      regionName: 'Pan-India Express Zone',
      estimatedDays: '4–6 Business Days',
      shippingCharge: settings.defaultShippingCharge,
      freeShippingThreshold: settings.freeShippingThreshold,
      shippingPartner: settings.defaultShippingPartner,
    });
    return;
  }

  res.json({
    pincode: pin,
    serviceable: false,
    codAvailable: false,
    regionName: 'Unserviceable Postal Zone',
    estimatedDays: 'N/A',
    shippingCharge: 0,
    freeShippingThreshold: settings.freeShippingThreshold,
    shippingPartner: settings.defaultShippingPartner,
  });
});

app.post('/api/cart/abandoned', (req, res) => {
  const { sessionId, email, phone, items, subtotal } = req.body || {};
  if (!sessionId || (!email && !phone) || !items?.length) {
    res.json({ ok: false });
    return;
  }
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO abandoned_carts (id, session_id, customer_email, customer_phone, items_json, subtotal, recovered, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    ON CONFLICT(session_id) DO UPDATE SET
      customer_email = excluded.customer_email,
      customer_phone = excluded.customer_phone,
      items_json = excluded.items_json,
      subtotal = excluded.subtotal,
      updated_at = excluded.updated_at
  `).run(
    uid('abc_'),
    sessionId,
    email || '',
    phone || '',
    JSON.stringify(items),
    Number(subtotal || 0),
    now
  );
  res.json({ ok: true });
});

// ==================== ORDERS & SECURE PAYMENTS ====================
function computeOrderTotals(items, couponCode, pincode) {
  if (!items || items.length === 0) {
    throw new Error('Your shopping cart is empty.');
  }
  const settings = getSiteSettings();
  const validatedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const prodRow = db
      .prepare('SELECT * FROM products WHERE id = ? AND is_active = 1')
      .get(item.productId);
    if (!prodRow) {
      throw new Error(`Product ${item.productId} is no longer available.`);
    }
    const prod = mapProduct(prodRow);
    const qty = Math.max(1, Math.floor(Number(item.quantity)));
    const matchedVariant = prod.variants.find((v) => v.label === item.variantLabel);
    const unitPrice = matchedVariant ? matchedVariant.sellingPrice : prod.sellingPrice;
    const sku = matchedVariant ? matchedVariant.sku : prod.sku;
    const availableStock = matchedVariant ? matchedVariant.stock : prod.stockQuantity;

    if (prod.stockQuantity < qty || availableStock < qty) {
      throw new Error(`Insufficient stock for ${prod.name} (${item.variantLabel}).`);
    }

    subtotal += unitPrice * qty;
    validatedItems.push({
      productId: prod.id,
      name: prod.name,
      sku,
      variantLabel: item.variantLabel || prod.weight,
      price: unitPrice,
      quantity: qty,
      image: prod.images[0] || '',
    });
  }

  let discountAmount = 0;
  let validCouponCode = null;
  if (couponCode?.trim()) {
    const cleanCode = couponCode.trim();
    const cpnRow = db
      .prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) AND is_active = 1')
      .get(cleanCode);
    if (cpnRow) {
      const cpn = mapCoupon(cpnRow);
      if (
        cpn.usedCount < cpn.usageLimit &&
        new Date(cpn.expiresAt).getTime() >= Date.now() &&
        subtotal >= cpn.minOrderAmount
      ) {
        discountAmount =
          cpn.discountType === 'percent'
            ? Math.round((subtotal * cpn.discountValue) / 100)
            : cpn.discountValue;
        if (cpn.maxDiscount > 0) discountAmount = Math.min(discountAmount, cpn.maxDiscount);
        discountAmount = Math.min(discountAmount, subtotal);
        validCouponCode = cpn.code;
      }
    } else {
      const festRes = resolveAutoFestivalCoupon(cleanCode, subtotal, new Date());
      if (festRes?.found && festRes.valid && festRes.coupon) {
        discountAmount = festRes.discountAmount;
        validCouponCode = festRes.coupon.code;
      }
    }
  }

  let shippingCharge = settings.defaultShippingCharge;
  if (pincode && pincode.length >= 2) {
    const pinRow = db
      .prepare('SELECT * FROM pincode_rates WHERE pincode_prefix = ?')
      .get(pincode.slice(0, 2));
    if (pinRow) {
      shippingCharge = Number(pinRow.shipping_charge);
    }
  }
  if (subtotal - discountAmount >= settings.freeShippingThreshold) {
    shippingCharge = 0;
  }

  const taxableNet = Math.max(0, subtotal - discountAmount);
  // Bills are currently generated without GST
  const gstAmount = 0;
  const totalAmount = taxableNet + shippingCharge;

  return {
    validatedItems,
    subtotal,
    discountAmount,
    validCouponCode,
    shippingCharge,
    gstAmount,
    totalAmount,
    settings,
  };
}

function createOrderRecord(params) {
  const {
    validatedItems,
    subtotal,
    discountAmount,
    validCouponCode,
    shippingCharge,
    gstAmount,
    totalAmount,
    settings,
  } = computeOrderTotals(params.items, params.couponCode, params.shippingAddress.pincode);

  const customId =
    typeof params.orderId === 'string' && /^[a-zA-Z0-9_-]{4,128}$/.test(params.orderId.trim())
      ? params.orderId.trim()
      : '';
  const customNum =
    typeof params.orderNumber === 'string' && /^[A-Z0-9-]{4,40}$/.test(params.orderNumber.trim().toUpperCase())
      ? params.orderNumber.trim().toUpperCase()
      : '';

  if (customId || customNum) {
    const existing = db
      .prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?')
      .get(customId || '__none__', customNum || '__none__');
    if (existing) {
      return mapOrder(existing);
    }
  }

  const orderId = customId || uid('ord_');
  const orderNumber = customNum || `KA-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
  const now = new Date().toISOString();
  const invoiceNumber = `BILL-${orderNumber}`;
  const invoiceGeneratedAt = now;

  db.exec('BEGIN TRANSACTION');
  try {
    db.prepare(`
      INSERT INTO orders (
        id, order_number, invoice_number, invoice_generated_at, user_id, customer_name, customer_email, customer_phone,
        shipping_address_json, items_json, subtotal, discount_amount, coupon_code,
        shipping_charge, gst_amount, total_amount, payment_method, payment_status,
        razorpay_order_id, razorpay_payment_id, order_status, shipping_partner,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId,
      orderNumber,
      invoiceNumber,
      invoiceGeneratedAt,
      params.userId || null,
      params.shippingAddress.fullName,
      params.shippingAddress.email,
      params.shippingAddress.phone,
      JSON.stringify(params.shippingAddress),
      JSON.stringify(validatedItems),
      subtotal,
      discountAmount,
      validCouponCode,
      shippingCharge,
      gstAmount,
      totalAmount,
      params.paymentMethod,
      params.paymentStatus,
      params.razorpayOrderId || null,
      params.razorpayPaymentId || null,
      'placed',
      settings.defaultShippingPartner,
      now,
      now
    );

    // Atomic stock deduction
    for (const item of validatedItems) {
      const prodRow = db
        .prepare('SELECT stock_quantity, variants_json FROM products WHERE id = ?')
        .get(item.productId);
      const nextStock = Math.max(0, Number(prodRow.stock_quantity) - item.quantity);
      const variants = JSON.parse(prodRow.variants_json || '[]');
      const nextVariants = variants.map((v) =>
        v.label === item.variantLabel
          ? { ...v, stock: Math.max(0, Number(v.stock) - item.quantity) }
          : v
      );
      db.prepare('UPDATE products SET stock_quantity = ?, variants_json = ? WHERE id = ?').run(
        nextStock,
        JSON.stringify(nextVariants),
        item.productId
      );
    }

    if (validCouponCode) {
      db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?').run(
        validCouponCode
      );
    }

    if (params.sessionId) {
      db.prepare('UPDATE abandoned_carts SET recovered = 1 WHERE session_id = ?').run(
        params.sessionId
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const saved = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  return mapOrder(saved);
}

app.get('/api/payments/config', (_req, res) => {
  const pay = getEffectivePaymentCredentials();
  const settings = getSiteSettings();
  const activeGateways = buildActivePublicGateways(pay, settings.paymentIntegrations);
  res.json({
    razorpayConfigured: pay.razorpayReady,
    razorpayMode: pay.razorpayMode,
    keyId: pay.razorpayReady ? pay.razorpayKeyId : null,
    codEnabled: pay.codEnabled,
    codLimitEnabled: pay.codLimitEnabled,
    codMinOrderAmount: pay.codMinOrderAmount,
    codMaxOrderAmount: pay.codMaxOrderAmount,
    enabledMethods: {
      cod: pay.codEnabled,
      upi: pay.razorpayReady && pay.upiEnabled,
      card: pay.razorpayReady && pay.cardEnabled,
      netbanking: pay.razorpayReady && pay.netbankingEnabled,
      wallet: pay.razorpayReady && pay.walletEnabled,
    },
    activeGateways,
  });
});

app.post('/api/payments/gateway/create-session', (req, res) => {
  try {
    const { gatewayId, items, couponCode, shippingAddress } = req.body || {};
    const cleanGatewayId = String(gatewayId || '').trim();
    if (!cleanGatewayId) {
      res.status(400).json({ error: 'Select a valid payment gateway.' });
      return;
    }

    const pay = getEffectivePaymentCredentials();
    const settings = getSiteSettings();
    const activeGateways = buildActivePublicGateways(pay, settings.paymentIntegrations);
    const chosen = activeGateways.find((g) => g.id === cleanGatewayId);
    if (!chosen || chosen.kind === 'razorpay') {
      res.status(400).json({ error: 'Selected payment gateway is inactive or unavailable.' });
      return;
    }

    const { totalAmount, validatedItems } = computeOrderTotals(
      items,
      couponCode,
      shippingAddress?.pincode
    );

    const gatewayOrderId = `GW-${chosen.providerCode.toUpperCase()}-${Date.now()}`;
    const itemsHash = crypto
      .createHash('sha256')
      .update(
        JSON.stringify(
          validatedItems.map((i) => ({ id: i.productId, v: i.variantLabel, q: i.quantity }))
        )
      )
      .digest('hex')
      .slice(0, 16);

    const customCfg = (settings.paymentIntegrations?.customGateways || []).find(
      (g) => g.id === chosen.id
    );

    const sessionToken = signGatewaySessionToken({
      gatewayId: chosen.id,
      gatewayName: chosen.name,
      providerCode: chosen.providerCode,
      gatewayOrderId,
      amount: totalAmount,
      itemsHash,
    });

    res.json({
      gatewayId: chosen.id,
      gatewayName: chosen.name,
      providerCode: chosen.providerCode,
      mode: chosen.mode,
      gatewayOrderId,
      amount: totalAmount,
      currency: 'INR',
      sessionToken,
      checkoutUrl: chosen.checkoutUrl || null,
      publicKey: customCfg?.publicKey || null,
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to start payment session.' });
  }
});

app.post('/api/payments/gateway/verify', (req, res) => {
  const {
    sessionToken,
    gatewayOrderId,
    gatewayTransactionId,
    shippingAddress,
    items,
    couponCode,
    sessionId,
  } = req.body || {};

  if (!sessionToken || !gatewayOrderId || !gatewayTransactionId) {
    res.status(400).json({ error: 'Missing payment verification details.' });
    return;
  }

  if (
    !shippingAddress?.fullName ||
    !shippingAddress?.email ||
    !shippingAddress?.phone ||
    !shippingAddress?.line1 ||
    !shippingAddress?.city ||
    !shippingAddress?.state ||
    !shippingAddress?.pincode
  ) {
    res.status(400).json({ error: 'Complete shipping address and contact details are required.' });
    return;
  }

  const parsedToken = verifyGatewaySessionToken(sessionToken);
  if (!parsedToken || parsedToken.gatewayOrderId !== String(gatewayOrderId)) {
    res.status(400).json({ error: 'Invalid or expired payment gateway verification token.' });
    return;
  }

  const pay = getEffectivePaymentCredentials();
  const settings = getSiteSettings();
  const activeGateways = buildActivePublicGateways(pay, settings.paymentIntegrations);
  const chosen = activeGateways.find((g) => g.id === parsedToken.gatewayId);
  if (!chosen) {
    res.status(400).json({ error: 'This payment gateway was disabled before verification completed.' });
    return;
  }

  try {
    const { totalAmount, validatedItems } = computeOrderTotals(
      items || [],
      couponCode,
      shippingAddress.pincode
    );
    const itemsHash = crypto
      .createHash('sha256')
      .update(
        JSON.stringify(
          validatedItems.map((i) => ({ id: i.productId, v: i.variantLabel, q: i.quantity }))
        )
      )
      .digest('hex')
      .slice(0, 16);

    if (Number(parsedToken.amount) !== Number(totalAmount) || parsedToken.itemsHash !== itemsHash) {
      res.status(400).json({ error: 'Cart items or order total changed during payment. Please retry.' });
      return;
    }

    const cleanTxId = String(gatewayTransactionId).trim().slice(0, 120);
    if (cleanTxId.length < 4) {
      res.status(400).json({ error: 'Enter a valid gateway / UPI transaction reference.' });
      return;
    }

    const order = createOrderRecord({
      userId: req.session?.userId || null,
      shippingAddress,
      items: items || [],
      couponCode,
      paymentMethod: chosen.providerCode || chosen.id,
      paymentStatus: 'paid',
      razorpayOrderId: String(gatewayOrderId),
      razorpayPaymentId: cleanTxId,
      sessionId,
    });
    void triggerOrderStatusNotificationHook({
      order,
      previousStatus: 'new',
      newStatus: order.orderStatus,
    });
    res.status(201).json({ order });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Order creation failed.' });
  }
});

app.post('/api/payments/razorpay/create-order', async (req, res) => {
  const pay = getEffectivePaymentCredentials();
  const keyId = pay.razorpayKeyId;
  const keySecret = pay.razorpayKeySecret;
  if (!pay.razorpayEnabled || !keyId || !keySecret) {
    res.status(503).json({
      error:
        'Razorpay is not active or credentials (Key ID & Key Secret) are not configured yet. Configure Razorpay in Admin Console -> Payments & Shipping or complete checkout via Cash on Delivery.',
    });
    return;
  }

  try {
    const { items, couponCode, shippingAddress } = req.body || {};
    const { totalAmount } = computeOrderTotals(items, couponCode, shippingAddress?.pincode);
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(totalAmount * 100),
        currency: 'INR',
        receipt: `ka_rcpt_${Date.now()}`,
      }),
    });

    const data = await rzpRes.json();
    if (!rzpRes.ok || !data.id) {
      res.status(502).json({
        error: data.error?.description || 'Failed to initialize Razorpay order on payment gateway.',
      });
      return;
    }
    res.json({ razorpayOrderId: data.id, amount: Math.round(totalAmount * 100), keyId });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid checkout payload.' });
  }
});

app.post('/api/payments/razorpay/verify', (req, res) => {
  const pay = getEffectivePaymentCredentials();
  const keySecret = pay.razorpayKeySecret;
  if (!keySecret) {
    res.status(503).json({ error: 'Razorpay secret key is not configured on the server.' });
    return;
  }

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    shippingAddress,
    items,
    couponCode,
    paymentMethod,
    sessionId,
  } = req.body || {};

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    res.status(400).json({ error: 'Missing payment verification parameters.' });
    return;
  }

  const expectedSig = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const sigBuf = Buffer.from(razorpay_signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    res.status(400).json({ error: 'Payment signature verification failed. Payment rejected.' });
    return;
  }

  try {
    const order = createOrderRecord({
      userId: req.session?.userId || null,
      shippingAddress,
      items,
      couponCode,
      paymentMethod: paymentMethod || 'razorpay',
      paymentStatus: 'paid',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      sessionId,
    });
    void triggerOrderStatusNotificationHook({
      order,
      previousStatus: 'new',
      newStatus: order.orderStatus,
    });
    res.status(201).json({ order });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Order creation failed.' });
  }
});

app.post('/api/orders', (req, res) => {
  const { shippingAddress, items, couponCode, paymentMethod, sessionId, orderId, orderNumber } =
    req.body || {};

  if (
    !shippingAddress?.fullName ||
    !shippingAddress?.email ||
    !shippingAddress?.phone ||
    !shippingAddress?.line1 ||
    !shippingAddress?.city ||
    !shippingAddress?.state ||
    !shippingAddress?.pincode
  ) {
    res.status(400).json({ error: 'Complete shipping address and contact details are required.' });
    return;
  }

  if (paymentMethod !== 'cod') {
    res.status(400).json({
      error:
        'Online payments must be completed and cryptographically verified via /api/payments/razorpay/verify.',
    });
    return;
  }

  try {
    const pay = getEffectivePaymentCredentials();
    if (!pay.codEnabled) {
      res.status(400).json({
        error: 'Cash on Delivery (COD) is currently disabled. Please complete payment online.',
      });
      return;
    }

    const { totalAmount } = computeOrderTotals(items || [], couponCode, shippingAddress.pincode);
    if (pay.codLimitEnabled) {
      if (pay.codMinOrderAmount > 0 && totalAmount < pay.codMinOrderAmount) {
        res.status(400).json({
          error: `Cash on Delivery is available on orders of ₹${pay.codMinOrderAmount.toLocaleString('en-IN')} or above. Please pay online or add more items.`,
        });
        return;
      }
      if (pay.codMaxOrderAmount > 0 && totalAmount > pay.codMaxOrderAmount) {
        res.status(400).json({
          error: `Cash on Delivery is available only for orders up to ₹${pay.codMaxOrderAmount.toLocaleString('en-IN')}. Please pay online for higher-value orders.`,
        });
        return;
      }
    }

    const order = createOrderRecord({
      orderId,
      orderNumber,
      userId: req.session?.userId || null,
      shippingAddress,
      items: items || [],
      couponCode,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      sessionId,
    });
    void triggerOrderStatusNotificationHook({
      order,
      previousStatus: 'new',
      newStatus: order.orderStatus,
    });
    res.status(201).json({ order });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Could not place order.' });
  }
});

function buildOrderTracking(order) {
  const createdMs = new Date(order.createdAt).getTime() || Date.now();
  const fmtIso = (offsetHours) => new Date(createdMs + offsetHours * 3600 * 1000).toISOString();
  const destCity = order.shippingAddress?.city || 'Destination City';
  const destState = order.shippingAddress?.state || 'India';
  const partner = order.shippingPartner || 'Blue Dart Express';
  const awb = order.trackingNumber || `KA-AWB-${order.orderNumber.replace(/[^0-9]/g, '').slice(-6) || '408921'}`;

  const statusOrder = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];
  let idx = statusOrder.indexOf(order.orderStatus);
  if (idx < 0) {
    idx = order.orderStatus === 'return_requested' || order.orderStatus === 'refunded' ? 4 : 0;
  }

  const etaDate = new Date(createdMs + 4 * 86400 * 1000).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const milestones = [
    {
      id: 'placed',
      stage: 'placed',
      title: 'Order Placed',
      location: 'Kashmir Ayurveda Online Desk',
      detail: `Order ${order.orderNumber} received via ${order.paymentMethod.toUpperCase()}.`,
      timestamp: order.createdAt,
    },
    {
      id: 'confirmed',
      stage: 'confirmed',
      title: 'Order Verified & Batch Assigned',
      location: 'Gundbal, Pampore, J&K',
      detail: 'Purity batch allocated and sealed for tamper-evident dispatch.',
      timestamp: fmtIso(2),
    },
    {
      id: 'processing',
      stage: 'processing',
      title: 'Packed at Pampore Facility',
      location: 'Pampore Fulfillment Hub, 191103',
      detail: `Labelled for ${partner} with order bill & cold-chain cushioning.`,
      timestamp: fmtIso(8),
    },
    {
      id: 'shipped',
      stage: 'shipped',
      title: 'In Transit to Regional Hub',
      location: `Srinagar Cargo Terminal → ${destCity}, ${destState}`,
      detail: `Handed over to ${partner} (AWB: ${awb}).`,
      timestamp: fmtIso(24),
    },
    {
      id: 'delivered',
      stage: 'delivered',
      title: order.orderStatus === 'delivered' ? 'Delivered Successfully' : 'Scheduled Delivery',
      location: `${destCity}, ${destState}`,
      detail:
        order.orderStatus === 'delivered'
          ? `Parcel delivered to ${order.shippingAddress?.fullName || order.customerName}.`
          : `Expected delivery at pincode ${order.shippingAddress?.pincode || ''}.`,
      timestamp: order.orderStatus === 'delivered' ? order.updatedAt : fmtIso(96),
    },
  ];

  const checkpoints = milestones.map((m, mIdx) => ({
    ...m,
    completed: mIdx <= idx,
    current: mIdx === idx,
  }));

  const currentLocation =
    idx === 4
      ? `${destCity}, ${destState} (Delivered)`
      : idx === 3
      ? `In Transit to ${destCity}, ${destState}`
      : idx >= 1
      ? 'Gundbal Dispatch Facility, Pampore, J&K'
      : 'Order Verification Queue, Pampore';

  const settings = getSiteSettings();
  const courierDetails = getPublicCourierDetails(settings.shippingIntegrations);
  const matchingCourier = courierDetails.find(
    (c) =>
      c.name.toLowerCase() === partner.toLowerCase() ||
      partner.toLowerCase().includes(c.name.toLowerCase())
  );
  const trackingUrl =
    matchingCourier?.trackingUrlTemplate && order.trackingNumber
      ? matchingCourier.trackingUrlTemplate.replace(/\{awb\}/gi, encodeURIComponent(order.trackingNumber))
      : undefined;

  return {
    orderNumber: order.orderNumber,
    courierPartner: partner,
    trackingNumber: awb,
    currentLocation,
    estimatedDelivery: order.orderStatus === 'delivered' ? 'Delivered' : `By ${etaDate}`,
    progressPercent: Math.round(((idx + 1) / milestones.length) * 100),
    lastSyncedAt: new Date().toISOString(),
    providerCode: matchingCourier?.code || (partner.toLowerCase().includes('shiprocket')
      ? 'shiprocket'
      : partner.toLowerCase().includes('dtdc')
      ? 'dtdc'
      : partner.toLowerCase().includes('vrl')
      ? 'vrl'
      : partner.toLowerCase().includes('delhivery')
      ? 'delhivery'
      : 'standard'),
    carrierStatus: order.orderStatus.replace(/_/g, ' ').toUpperCase(),
    liveProviderSynced: false,
    trackingUrl,
    providerMessage: 'Showing Pampore dispatch timeline. Live carrier scans sync automatically once AWB & courier API keys are active.',
    checkpoints,
  };
}

async function fetchLiveCarrierTracking(order) {
  const baseTracking = buildOrderTracking(order);
  const partnerLower = String(order.shippingPartner || '').toLowerCase();
  const awb = String(order.trackingNumber || '').trim();
  const creds = getEffectiveShippingCredentials();
  const shipCfg = getSiteSettings()?.shippingIntegrations || {};

  if (!awb) {
    return {
      ...baseTracking,
      providerMessage: 'Awaiting AWB / LR docket assignment from courier dispatch.',
    };
  }

  // 1. Shiprocket Live Tracking API
  if (
    partnerLower.includes('shiprocket') ||
    (shipCfg.shiprocket?.enabled && !partnerLower.includes('dtdc') && !partnerLower.includes('vrl'))
  ) {
    let token = creds.shiprocketToken;
    if (!token && creds.shiprocketEmail && creds.shiprocketPassword) {
      try {
        const authRes = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: creds.shiprocketEmail,
            password: creds.shiprocketPassword,
          }),
          signal: AbortSignal.timeout(4500),
        });
        const authData = await authRes.json().catch(() => ({}));
        if (authRes.ok && authData.token) {
          token = String(authData.token);
        }
      } catch {
        // fallback below
      }
    }

    if (token) {
      try {
        const srRes = await fetch(
          `https://apiv2.shiprocket.in/v1/external/courier/track/awb/${encodeURIComponent(awb)}`,
          {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
            signal: AbortSignal.timeout(5000),
          }
        );
        const srData = await srRes.json().catch(() => ({}));
        const trackRoot = srData?.tracking_data;
        const summary = Array.isArray(trackRoot?.shipment_track) ? trackRoot.shipment_track[0] : null;
        const activities = Array.isArray(trackRoot?.shipment_track_activities)
          ? trackRoot.shipment_track_activities
          : [];

        if (srRes.ok && (summary || activities.length > 0)) {
          const checkpoints = activities.slice(0, 8).map((act, idx) => ({
            id: `sr-${idx}`,
            stage: String(act['sr-status-label'] || act.activity || 'transit').toLowerCase(),
            title: String(act.activity || act['sr-status-label'] || 'Carrier Checkpoint'),
            location: String(act.location || 'Transit Hub'),
            detail: String(act['sr-status'] ? `Shiprocket Code ${act['sr-status']}` : 'Live Shiprocket Scan'),
            timestamp: String(act.date || new Date().toISOString()),
            completed: true,
            current: idx === 0,
          }));
          const statusStr = String(summary?.current_status || baseTracking.carrierStatus || 'IN TRANSIT');
          const delivered = statusStr.toLowerCase().includes('delivered');
          return {
            ...baseTracking,
            providerCode: 'shiprocket',
            courierPartner: String(summary?.courier_name || order.shippingPartner || 'Shiprocket'),
            trackingNumber: awb,
            carrierStatus: statusStr,
            currentLocation: String(summary?.destination || activities[0]?.location || baseTracking.currentLocation),
            estimatedDelivery: delivered
              ? 'Delivered'
              : String(summary?.edd || baseTracking.estimatedDelivery),
            progressPercent: delivered ? 100 : Math.max(baseTracking.progressPercent, 75),
            lastSyncedAt: new Date().toISOString(),
            liveProviderSynced: true,
            providerMessage: 'Live status fetched from Shiprocket Tracking API.',
            trackingUrl: typeof trackRoot?.track_url === 'string' ? trackRoot.track_url : undefined,
            checkpoints: checkpoints.length > 0 ? checkpoints : baseTracking.checkpoints,
          };
        }
      } catch {
        // gracefully fall back to dispatch timeline with clear carrier status note
      }
    }

    return {
      ...baseTracking,
      providerCode: 'shiprocket',
      liveProviderSynced: false,
      providerMessage: token
        ? `Shiprocket AWB ${awb} awaiting first carrier scan update.`
        : 'Shiprocket selected — verify Shiprocket API credentials in Admin Console for live AWB scans.',
    };
  }

  // 2. DTDC Live Tracking API
  if (partnerLower.includes('dtdc') || (shipCfg.dtdc?.enabled && !partnerLower.includes('vrl'))) {
    if (creds.dtdcApiKey) {
      try {
        const dtdcRes = await fetch(
          'https://blktracksvc.dtdc.com/dtdc-api/rest/JSONCnTrk/getTrackDetails',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Access-Token': creds.dtdcApiKey,
            },
            body: JSON.stringify({
              trkType: 'cnno',
              strcnno: awb,
              addtnlDtl: 'Y',
            }),
            signal: AbortSignal.timeout(5000),
          }
        );
        const dtdcData = await dtdcRes.json().catch(() => ({}));
        const header = dtdcData?.trackHeader || {};
        const scans = Array.isArray(dtdcData?.trackDetails) ? dtdcData.trackDetails : [];
        if (dtdcRes.ok && (header.strStatus || scans.length > 0)) {
          const checkpoints = scans.slice(0, 8).map((sc, idx) => ({
            id: `dtdc-${idx}`,
            stage: String(sc.strAction || 'scan').toLowerCase(),
            title: String(sc.strAction || 'DTDC Scan Event'),
            location: String(sc.strDestination || sc.strOrigin || 'DTDC Hub'),
            detail: String(sc.sTrRemarks || 'Live DTDC Express Scan'),
            timestamp: String(`${sc.strActionDate || ''} ${sc.strActionTime || ''}`.trim() || new Date().toISOString()),
            completed: true,
            current: idx === 0,
          }));
          const statusStr = String(header.strStatus || 'IN TRANSIT');
          const delivered = statusStr.toLowerCase().includes('delivered');
          return {
            ...baseTracking,
            providerCode: 'dtdc',
            courierPartner: 'DTDC Courier',
            trackingNumber: awb,
            carrierStatus: statusStr,
            currentLocation: String(scans[0]?.strDestination || header.strDestination || baseTracking.currentLocation),
            estimatedDelivery: delivered
              ? 'Delivered'
              : String(header.strExpectedDeliveryDate || baseTracking.estimatedDelivery),
            progressPercent: delivered ? 100 : Math.max(baseTracking.progressPercent, 75),
            lastSyncedAt: new Date().toISOString(),
            liveProviderSynced: true,
            providerMessage: 'Live status fetched from DTDC Tracking API.',
            checkpoints: checkpoints.length > 0 ? checkpoints : baseTracking.checkpoints,
          };
        }
      } catch {
        // fallback below
      }
    }

    return {
      ...baseTracking,
      providerCode: 'dtdc',
      liveProviderSynced: false,
      providerMessage: creds.dtdcApiKey
        ? `DTDC consignment ${awb} awaiting carrier hub scan update.`
        : 'DTDC Courier selected — add DTDC Tracking API Key in Admin Console for live scans.',
    };
  }

  // 3. VRL Logistics Live Tracking API
  if (partnerLower.includes('vrl') || shipCfg.vrl?.enabled) {
    if (creds.vrlApiKey) {
      try {
        const vrlRes = await fetch('https://api.vrllogistics.com/api/TrackLR', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': creds.vrlApiKey,
          },
          body: JSON.stringify({
            lrno: awb,
            custcode: shipCfg.vrl?.customerCode || '',
          }),
          signal: AbortSignal.timeout(5000),
        });
        const vrlData = await vrlRes.json().catch(() => ({}));
        const lrInfo = Array.isArray(vrlData?.data) ? vrlData.data[0] : vrlData?.data || vrlData;
        if (vrlRes.ok && lrInfo && (lrInfo.CurrentStatus || lrInfo.LRStatus)) {
          const statusStr = String(lrInfo.CurrentStatus || lrInfo.LRStatus || 'IN TRANSIT');
          const delivered = statusStr.toLowerCase().includes('delivered');
          const currentLoc = String(lrInfo.CurrentBranch || lrInfo.ToBranch || baseTracking.currentLocation);
          return {
            ...baseTracking,
            providerCode: 'vrl',
            courierPartner: 'VRL Logistics',
            trackingNumber: awb,
            carrierStatus: statusStr,
            currentLocation: currentLoc,
            estimatedDelivery: delivered ? 'Delivered' : String(lrInfo.EDD || baseTracking.estimatedDelivery),
            progressPercent: delivered ? 100 : Math.max(baseTracking.progressPercent, 75),
            lastSyncedAt: new Date().toISOString(),
            liveProviderSynced: true,
            providerMessage: 'Live status fetched from VRL Logistics LR Tracking API.',
          };
        }
      } catch {
        // fallback below
      }
    }

    return {
      ...baseTracking,
      providerCode: 'vrl',
      liveProviderSynced: false,
      providerMessage: creds.vrlApiKey
        ? `VRL Logistics LR ${awb} awaiting transit hub update.`
        : 'VRL Logistics selected — add VRL API Key in Admin Console for live LR status.',
    };
  }

  // 4. Delhivery Live Tracking API
  if (partnerLower.includes('delhivery') && creds.delhiveryApiToken) {
    try {
      const dlvRes = await fetch(
        `https://track.delhivery.com/api/v1/packages/json/?waybill=${encodeURIComponent(awb)}`,
        {
          method: 'GET',
          headers: { Authorization: `Token ${creds.delhiveryApiToken}` },
          signal: AbortSignal.timeout(5000),
        }
      );
      const dlvData = await dlvRes.json().catch(() => ({}));
      const pkg = dlvData?.ShipmentData?.[0]?.Shipment;
      if (dlvRes.ok && pkg) {
        const scans = Array.isArray(pkg.Scans) ? pkg.Scans : [];
        const checkpoints = scans.slice(0, 8).map((s, idx) => {
          const d = s.ScanDetail || {};
          return {
            id: `dlv-${idx}`,
            stage: String(d.Scan || 'scan').toLowerCase(),
            title: String(d.Scan || 'Delhivery Scan'),
            location: String(d.ScannedLocation || 'Transit Center'),
            detail: String(d.Instructions || 'Live Delhivery Hub Scan'),
            timestamp: String(d.ScanDateTime || new Date().toISOString()),
            completed: true,
            current: idx === 0,
          };
        });
        const statusStr = String(pkg.Status?.Status || 'IN TRANSIT');
        const delivered = statusStr.toLowerCase().includes('delivered');
        return {
          ...baseTracking,
          providerCode: 'delhivery',
          courierPartner: 'Delhivery Surface & Air',
          trackingNumber: awb,
          carrierStatus: statusStr,
          currentLocation: String(pkg.Status?.StatusLocation || baseTracking.currentLocation),
          estimatedDelivery: delivered ? 'Delivered' : String(pkg.ExpectedDeliveryDate || baseTracking.estimatedDelivery),
          progressPercent: delivered ? 100 : Math.max(baseTracking.progressPercent, 75),
          lastSyncedAt: new Date().toISOString(),
          liveProviderSynced: true,
          providerMessage: 'Live status fetched from Delhivery Tracking API.',
          checkpoints: checkpoints.length > 0 ? checkpoints : baseTracking.checkpoints,
        };
      }
    } catch {
      // fallback below
    }
  }

  return baseTracking;
}

app.get('/api/orders/track/:orderNumber', async (req, res) => {
  const row = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)')
    .get(req.params.orderNumber.trim());
  if (!row) {
    res.status(404).json({ error: 'No order found with that order number.' });
    return;
  }
  const order = mapOrder(row);
  const tracking = await fetchLiveCarrierTracking(order);
  res.json({ order, tracking });
});

app.post('/api/orders/:orderNumber/return', (req, res) => {
  const { reason, email } = req.body || {};
  if (!reason?.trim()) {
    res.status(400).json({ error: 'Please specify a reason for your return/refund request.' });
    return;
  }
  const row = db
    .prepare('SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)')
    .get(req.params.orderNumber.trim());
  if (!row) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (email && String(row.customer_email).toLowerCase() !== email.trim().toLowerCase()) {
    res.status(403).json({ error: 'Email does not match the order record.' });
    return;
  }
  db.prepare(`
    UPDATE orders SET order_status = 'return_requested', return_reason = ?, updated_at = ?
    WHERE id = ?
  `).run(reason.trim(), new Date().toISOString(), String(row.id));

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(String(row.id));
  res.json({ order: mapOrder(updated) });
});

// ==================== ENQUIRIES & NEWSLETTER ====================
app.post('/api/wholesale', (req, res) => {
  const {
    enquiryType,
    businessName,
    contactName,
    phone,
    email,
    requiredProducts,
    requiredQuantity,
    message,
  } = req.body || {};
  if (!businessName || !contactName || !phone || !email || !requiredProducts || !requiredQuantity) {
    res.status(400).json({ error: 'Please complete all required B2B wholesale fields.' });
    return;
  }
  const id = uid('whs_');
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO wholesale_enquiries (
      id, enquiry_type, business_name, contact_name, phone, email,
      required_products, required_quantity, message, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
  `).run(
    id,
    enquiryType || 'wholesale',
    businessName,
    contactName,
    phone,
    email,
    requiredProducts,
    requiredQuantity,
    message || '',
    now
  );
  res.status(201).json({ ok: true, id });
});

app.post('/api/contact', (req, res) => {
  const { name, email, phone, subject, message } = req.body || {};
  if (!name || !email || !subject || !message) {
    res.status(400).json({ error: 'Name, email, subject, and message are required.' });
    return;
  }
  const id = uid('cnt_');
  db.prepare(`
    INSERT INTO contact_enquiries (id, name, email, phone, subject, message, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'new', ?)
  `).run(id, name, email, phone || '', subject, message, new Date().toISOString());
  res.status(201).json({ ok: true, id });
});

app.post('/api/newsletter', (req, res) => {
  const { email } = req.body || {};
  const normalized = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  const exists = db.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?').get(normalized);
  if (!exists) {
    db.prepare('INSERT INTO newsletter_subscribers (id, email, created_at) VALUES (?, ?, ?)').run(
      uid('nws_'),
      normalized,
      new Date().toISOString()
    );
  }
  res.json({ ok: true, message: 'Subscribed to Kashmir Ayurveda harvest notes.' });
});

// ==================== ADMIN PANEL APIs ====================
app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const { fileName, dataUrl } = req.body || {};
  if (!dataUrl || (!dataUrl.startsWith('data:image/') && !dataUrl.startsWith('data:video/'))) {
    res.status(400).json({ error: 'Valid base64 image or video dataUrl is required.' });
    return;
  }
  const imgMatch = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
  const vidMatch = dataUrl.match(/^data:video\/(mp4|webm|quicktime);base64,(.+)$/);
  if (!imgMatch && !vidMatch) {
    res.status(400).json({ error: 'Only PNG/JPG/WebP images or MP4/WebM/MOV videos are allowed.' });
    return;
  }
  const isVideo = Boolean(vidMatch);
  const rawExt = isVideo ? vidMatch[1] : imgMatch[1];
  const ext = rawExt === 'jpeg' ? 'jpg' : rawExt === 'quicktime' ? 'mov' : rawExt;
  const buffer = Buffer.from((isVideo ? vidMatch[2] : imgMatch[2]), 'base64');
  const maxBytes = isVideo ? 45 * 1024 * 1024 : 15 * 1024 * 1024;
  if (buffer.byteLength > maxBytes) {
    res.status(400).json({
      error: isVideo ? 'Video size must be under 45 MB.' : 'Image size must be under 15 MB.',
    });
    return;
  }
  const safeBase = slugify(fileName || (isVideo ? 'product-video' : 'product-image')).slice(0, 40) || 'asset';
  const outName = `${safeBase}-${Date.now()}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, outName), buffer);
  res.status(201).json({ url: `/uploads/${outName}`, mediaType: isVideo ? 'video' : 'image' });
});

app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  const salesRow = db
    .prepare(
      "SELECT COALESCE(SUM(total_amount), 0) as total_sales, COUNT(*) as total_orders FROM orders WHERE order_status != 'cancelled'"
    )
    .get();
  const custRow = db
    .prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'")
    .get();
  const prodRow = db.prepare('SELECT COUNT(*) as c FROM products').get();
  const pendingRow = db
    .prepare("SELECT COUNT(*) as c FROM orders WHERE order_status IN ('placed', 'confirmed', 'processing')")
    .get();

  const lowStockRows = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.stock_quantity <= p.low_stock_threshold
      ORDER BY p.stock_quantity ASC
    `)
    .all();

  const recentOrderRows = db
    .prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 8')
    .all();

  const allOrders = db
    .prepare("SELECT created_at, total_amount, items_json FROM orders WHERE order_status != 'cancelled'")
    .all();

  // Build 7-day sales chart
  const salesMap = new Map();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400 * 1000).toISOString().slice(0, 10);
    salesMap.set(d, { revenue: 0, orders: 0 });
  }
  for (const o of allOrders) {
    const day = o.created_at.slice(0, 10);
    if (salesMap.has(day)) {
      const curr = salesMap.get(day);
      curr.revenue += Number(o.total_amount);
      curr.orders += 1;
    }
  }
  const salesByDay = Array.from(salesMap.entries()).map(([date, val]) => ({
    date,
    revenue: val.revenue,
    orders: val.orders,
  }));

  // Sales by Category
  const catMap = new Map();
  const prodCatLookup = new Map();
  const prodCatRows = db
    .prepare(
      'SELECT p.id, c.name as cat_name FROM products p JOIN categories c ON c.id = p.category_id'
    )
    .all();
  for (const r of prodCatRows) prodCatLookup.set(r.id, r.cat_name);

  for (const o of allOrders) {
    const items = JSON.parse(o.items_json || '[]');
    for (const it of items) {
      const cat = prodCatLookup.get(it.productId) || 'Other';
      catMap.set(cat, (catMap.get(cat) || 0) + it.price * it.quantity);
    }
  }
  const salesByCategory = Array.from(catMap.entries())
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue);

  res.json({
    kpis: {
      totalSales: salesRow.total_sales,
      totalOrders: salesRow.total_orders,
      totalCustomers: custRow.c,
      totalProducts: prodRow.c,
      pendingOrders: pendingRow.c,
      lowStockCount: lowStockRows.length,
    },
    salesByDay,
    salesByCategory,
    lowStockProducts: lowStockRows.map(mapProduct),
    recentOrders: recentOrderRows.map(mapOrder),
  });
});

// Admin Products CRUD
app.get('/api/admin/products', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ORDER BY p.created_at DESC
    `)
    .all();
  res.json({ products: rows.map(mapProduct) });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.mrp || !b.sellingPrice || !b.sku || !b.categoryId) {
    res.status(400).json({ error: 'Name, MRP, Selling Price, SKU, and Category are required.' });
    return;
  }
  const id = uid('prod_');
  const slug = slugify(String(b.slug || b.name)) + '-' + id.slice(-4);
  const mrp = Number(b.mrp);
  const price = Number(b.sellingPrice);
  const discount = mrp > 0 ? Math.max(0, Math.round(((mrp - price) / mrp) * 100)) : 0;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO products (
      id, name, slug, short_description, description, mrp, selling_price, discount_percent,
      sku, stock_quantity, low_stock_threshold, category_id, weight, variants_json, images_json, videos_json,
      ingredients, usage_instructions, benefits_json, specifications_json, rating_avg, review_count,
      seo_title, seo_description, related_ids_json,
      is_featured, is_best_seller, is_new_arrival, is_special_offer, is_active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(b.name),
    slug,
    String(b.shortDescription || ''),
    String(b.description || ''),
    mrp,
    price,
    discount,
    String(b.sku),
    Number(b.stockQuantity ?? 20),
    Number(b.lowStockThreshold ?? 10),
    String(b.categoryId),
    String(b.weight || ''),
    JSON.stringify(b.variants || []),
    JSON.stringify(b.images || ['/src/assets/images/cat_saffron_1795009090608.jpg']),
    JSON.stringify(Array.isArray(b.videos) ? b.videos : []),
    String(b.ingredients || ''),
    String(b.usageInstructions || ''),
    JSON.stringify(Array.isArray(b.benefits) ? b.benefits : []),
    JSON.stringify(b.specifications || []),
    String(b.seoTitle || `${b.name} | Kashmir Ayurveda`),
    String(b.seoDescription || b.shortDescription || ''),
    JSON.stringify(b.relatedIds || []),
    b.isFeatured ? 1 : 0,
    b.isBestSeller ? 1 : 0,
    b.isNewArrival ? 1 : 0,
    b.isSpecialOffer ? 1 : 0,
    b.isActive !== false ? 1 : 0,
    now
  );
  const created = db
    .prepare(
      'SELECT p.*, c.name as category_name, c.slug as category_slug FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE p.id = ?'
    )
    .get(id);
  res.status(201).json({ product: mapProduct(created) });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const b = req.body || {};
  const mrp = Number(b.mrp);
  const price = Number(b.sellingPrice);
  const discount = mrp > 0 ? Math.max(0, Math.round(((mrp - price) / mrp) * 100)) : 0;

  db.prepare(`
    UPDATE products SET
      name = ?, short_description = ?, description = ?, mrp = ?, selling_price = ?, discount_percent = ?,
      sku = ?, stock_quantity = ?, low_stock_threshold = ?, category_id = ?, weight = ?,
      variants_json = ?, images_json = ?, videos_json = ?, ingredients = ?, usage_instructions = ?,
      benefits_json = ?, specifications_json = ?, seo_title = ?, seo_description = ?, related_ids_json = ?,
      is_featured = ?, is_best_seller = ?, is_new_arrival = ?, is_special_offer = ?, is_active = ?
    WHERE id = ?
  `).run(
    String(b.name),
    String(b.shortDescription || ''),
    String(b.description || ''),
    mrp,
    price,
    discount,
    String(b.sku),
    Number(b.stockQuantity ?? 0),
    Number(b.lowStockThreshold ?? 10),
    String(b.categoryId),
    String(b.weight || ''),
    JSON.stringify(b.variants || []),
    JSON.stringify(b.images || []),
    JSON.stringify(Array.isArray(b.videos) ? b.videos : []),
    String(b.ingredients || ''),
    String(b.usageInstructions || ''),
    JSON.stringify(Array.isArray(b.benefits) ? b.benefits : []),
    JSON.stringify(b.specifications || []),
    String(b.seoTitle || ''),
    String(b.seoDescription || ''),
    JSON.stringify(b.relatedIds || []),
    b.isFeatured ? 1 : 0,
    b.isBestSeller ? 1 : 0,
    b.isNewArrival ? 1 : 0,
    b.isSpecialOffer ? 1 : 0,
    b.isActive !== false ? 1 : 0,
    req.params.id
  );
  const updated = db
    .prepare(
      'SELECT p.*, c.name as category_name, c.slug as category_slug FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE p.id = ?'
    )
    .get(req.params.id);
  res.json({ product: mapProduct(updated) });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.post('/api/admin/products/import', requireAdmin, (req, res) => {
  const incoming = Array.isArray(req.body?.products) ? req.body.products : [];
  let importedCount = 0;
  const upsertStmt = db.prepare(`
    INSERT INTO products (
      id, name, slug, short_description, description, mrp, selling_price, discount_percent,
      sku, stock_quantity, low_stock_threshold, category_id, weight, variants_json, images_json, videos_json,
      ingredients, usage_instructions, benefits_json, specifications_json, rating_avg, review_count,
      seo_title, seo_description, related_ids_json,
      is_featured, is_best_seller, is_new_arrival, is_special_offer, is_active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      short_description = excluded.short_description,
      description = excluded.description,
      mrp = excluded.mrp,
      selling_price = excluded.selling_price,
      discount_percent = excluded.discount_percent,
      sku = excluded.sku,
      stock_quantity = excluded.stock_quantity,
      low_stock_threshold = excluded.low_stock_threshold,
      category_id = excluded.category_id,
      weight = excluded.weight,
      variants_json = excluded.variants_json,
      images_json = excluded.images_json,
      videos_json = excluded.videos_json,
      ingredients = excluded.ingredients,
      usage_instructions = excluded.usage_instructions,
      benefits_json = excluded.benefits_json,
      specifications_json = excluded.specifications_json,
      seo_title = excluded.seo_title,
      seo_description = excluded.seo_description,
      related_ids_json = excluded.related_ids_json,
      is_featured = excluded.is_featured,
      is_best_seller = excluded.is_best_seller,
      is_new_arrival = excluded.is_new_arrival,
      is_special_offer = excluded.is_special_offer,
      is_active = excluded.is_active
  `);

  for (const b of incoming) {
    if (!b?.id || !b?.name || !b?.sku || !b?.categoryId) continue;
    const mrp = Number(b.mrp || b.sellingPrice || 1);
    const price = Number(b.sellingPrice || mrp);
    const discount = mrp > 0 ? Math.max(0, Math.round(((mrp - price) / mrp) * 100)) : 0;
    const safeSlug = slugify(String(b.slug || b.name)) || `product-${String(b.id).slice(-6)}`;
    upsertStmt.run(
      String(b.id),
      String(b.name),
      safeSlug,
      String(b.shortDescription || ''),
      String(b.description || ''),
      mrp,
      price,
      discount,
      String(b.sku),
      Number(b.stockQuantity ?? 20),
      Number(b.lowStockThreshold ?? 10),
      String(b.categoryId),
      String(b.weight || ''),
      JSON.stringify(Array.isArray(b.variants) ? b.variants : []),
      JSON.stringify(Array.isArray(b.images) && b.images.length > 0 ? b.images : ['/src/assets/images/cat_saffron_1795009090608.jpg']),
      JSON.stringify(Array.isArray(b.videos) ? b.videos : []),
      String(b.ingredients || ''),
      String(b.usageInstructions || ''),
      JSON.stringify(Array.isArray(b.benefits) ? b.benefits : []),
      JSON.stringify(Array.isArray(b.specifications) ? b.specifications : []),
      Number(b.ratingAvg ?? 4.9),
      Number(b.reviewCount ?? 0),
      String(b.seoTitle || `${b.name} | Kashmir Ayurveda`),
      String(b.seoDescription || b.shortDescription || ''),
      JSON.stringify(Array.isArray(b.relatedIds) ? b.relatedIds : []),
      b.isFeatured ? 1 : 0,
      b.isBestSeller ? 1 : 0,
      b.isNewArrival ? 1 : 0,
      b.isSpecialOffer ? 1 : 0,
      b.isActive !== false ? 1 : 0,
      String(b.createdAt || new Date().toISOString())
    );
    importedCount++;
  }
  res.json({ ok: true, importedCount });
});

// Admin Categories CRUD
app.get('/api/admin/categories', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.sort_order ASC
    `)
    .all();
  res.json({ categories: rows.map(mapCategory) });
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!b.name) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  const id = uid('cat_');
  const slug = slugify(String(b.slug || b.name));
  db.prepare(`
    INSERT INTO categories (id, name, slug, description, image_url, sort_order, is_active, seo_title, seo_description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(b.name),
    slug,
    String(b.description || ''),
    String(b.imageUrl || '/src/assets/images/cat_herbs_1795009092952.jpg'),
    Number(b.sortOrder ?? 10),
    b.isActive !== false ? 1 : 0,
    String(b.seoTitle || `${b.name} | Kashmir Ayurveda`),
    String(b.seoDescription || b.description || '')
  );
  const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  res.status(201).json({ category: mapCategory(created) });
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const b = req.body || {};
  db.prepare(`
    UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ?, sort_order = ?, is_active = ?, seo_title = ?, seo_description = ?
    WHERE id = ?
  `).run(
    String(b.name),
    slugify(String(b.slug || b.name)),
    String(b.description || ''),
    String(b.imageUrl || ''),
    Number(b.sortOrder ?? 0),
    b.isActive !== false ? 1 : 0,
    String(b.seoTitle || ''),
    String(b.seoDescription || ''),
    req.params.id
  );
  const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
  res.json({ category: mapCategory(updated) });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const count = db
    .prepare('SELECT COUNT(*) as c FROM products WHERE category_id = ?')
    .get(req.params.id);
  if (count.c > 0) {
    res.status(400).json({ error: 'Cannot delete category with active products. Reassign products first.' });
    return;
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Admin Orders Management
app.get('/api/admin/orders', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json({ orders: rows.map(mapOrder) });
});

app.put('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  const { orderStatus, paymentStatus, trackingNumber, shippingPartner } = req.body || {};
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const previousStatus = String(existing.order_status);

  // Restore stock if cancelling an order that wasn't already cancelled/refunded
  if (
    orderStatus === 'cancelled' &&
    existing.order_status !== 'cancelled' &&
    existing.order_status !== 'refunded'
  ) {
    const items = JSON.parse(String(existing.items_json || '[]'));
    for (const item of items) {
      db.prepare('UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?').run(
        item.quantity,
        item.productId
      );
    }
  }

  db.prepare(`
    UPDATE orders SET
      order_status = ?,
      payment_status = ?,
      tracking_number = ?,
      shipping_partner = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    orderStatus || String(existing.order_status),
    paymentStatus || String(existing.payment_status),
    trackingNumber !== undefined
      ? trackingNumber
      : existing.tracking_number
      ? String(existing.tracking_number)
      : null,
    shippingPartner !== undefined
      ? shippingPartner
      : existing.shipping_partner
      ? String(existing.shipping_partner)
      : null,
    new Date().toISOString(),
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  const updatedOrder = mapOrder(updated);

  // Trigger Email & WhatsApp customer notification hook when transitioning from pending states to shipped/delivered
  const notifications = await triggerOrderStatusNotificationHook({
    order: updatedOrder,
    previousStatus,
    newStatus: updatedOrder.orderStatus,
  });

  res.json({ order: updatedOrder, notifications });
});

app.post('/api/admin/orders/:id/accept', requireAdmin, async (req, res) => {
  const { trackingNumber, shippingPartner } = req.body || {};
  const existing = db
    .prepare('SELECT * FROM orders WHERE id = ? OR order_number = ?')
    .get(req.params.id, req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const previousStatus = String(existing.order_status);
  const nextStatus = previousStatus === 'placed' ? 'confirmed' : previousStatus;
  const settings = getSiteSettings();
  const nextPartner =
    shippingPartner !== undefined && String(shippingPartner).trim()
      ? String(shippingPartner).trim()
      : existing.shipping_partner
      ? String(existing.shipping_partner)
      : settings.defaultShippingPartner;
  const nextTracking =
    trackingNumber !== undefined
      ? trackingNumber || null
      : existing.tracking_number
      ? String(existing.tracking_number)
      : null;

  db.prepare(`
    UPDATE orders SET
      order_status = ?,
      tracking_number = ?,
      shipping_partner = ?,
      updated_at = ?
    WHERE id = ?
  `).run(nextStatus, nextTracking, nextPartner, new Date().toISOString(), String(existing.id));

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(String(existing.id));
  const updatedOrder = mapOrder(updated);

  const notifications = await triggerOrderStatusNotificationHook({
    order: updatedOrder,
    previousStatus,
    newStatus: updatedOrder.orderStatus,
  });

  res.json({ order: updatedOrder, notifications });
});

// Admin Order Notification Logs & Manual Re-Trigger
app.get('/api/admin/notifications', requireAdmin, (req, res) => {
  const orderId = typeof req.query.orderId === 'string' ? req.query.orderId.trim() : '';
  const rows = orderId
    ? db
        .prepare('SELECT * FROM notification_logs WHERE order_id = ? ORDER BY created_at DESC LIMIT 50')
        .all(orderId)
    : db
        .prepare('SELECT * FROM notification_logs ORDER BY created_at DESC LIMIT 100')
        .all();
  res.json({
    notifications: rows.map(mapNotificationLog),
    channels: getNotificationChannelStatus(),
  });
});

app.post('/api/admin/orders/:id/notify', requireAdmin, async (req, res) => {
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  const order = mapOrder(existing);
  const notifications = await triggerOrderStatusNotificationHook({
    order,
    previousStatus: order.orderStatus,
    newStatus: order.orderStatus,
    force: true,
  });
  res.json({ notifications });
});

// Admin Customers
app.get('/api/admin/customers', requireAdmin, (_req, res) => {
  const rows = db
    .prepare("SELECT * FROM users WHERE role = 'customer' ORDER BY created_at DESC")
    .all();
  const customers = rows.map((r) => {
    const u = mapUser(r);
    const stats = db
      .prepare(
        "SELECT COUNT(*) as cnt, COALESCE(SUM(total_amount), 0) as spent FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?)"
      )
      .get(u.id, u.email);
    return { ...u, orderCount: stats.cnt, totalSpent: stats.spent };
  });
  res.json({ customers });
});

// Admin Coupons
app.get('/api/admin/coupons', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM coupons ORDER BY code ASC').all();
  res.json({ coupons: rows.map(mapCoupon) });
});

app.post('/api/admin/coupons', requireAdmin, (req, res) => {
  const b = req.body || {};
  const id = uid('cpn_');
  db.prepare(`
    INSERT INTO coupons (id, code, discount_type, discount_value, min_order_amount, max_discount, usage_limit, used_count, expires_at, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `).run(
    id,
    String(b.code).toUpperCase().trim(),
    b.discountType === 'flat' ? 'flat' : 'percent',
    Number(b.discountValue),
    Number(b.minOrderAmount ?? 0),
    Number(b.maxDiscount ?? 0),
    Number(b.usageLimit ?? 500),
    String(b.expiresAt || '2027-12-31'),
    b.isActive !== false ? 1 : 0
  );
  const created = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
  res.status(201).json({ coupon: mapCoupon(created) });
});

app.put('/api/admin/coupons/:id', requireAdmin, (req, res) => {
  const b = req.body || {};
  db.prepare(`
    UPDATE coupons SET code = ?, discount_type = ?, discount_value = ?, min_order_amount = ?, max_discount = ?, usage_limit = ?, expires_at = ?, is_active = ?
    WHERE id = ?
  `).run(
    String(b.code).toUpperCase().trim(),
    b.discountType === 'flat' ? 'flat' : 'percent',
    Number(b.discountValue),
    Number(b.minOrderAmount ?? 0),
    Number(b.maxDiscount ?? 0),
    Number(b.usageLimit ?? 500),
    String(b.expiresAt),
    b.isActive !== false ? 1 : 0,
    req.params.id
  );
  const updated = db.prepare('SELECT * FROM coupons WHERE id = ?').get(req.params.id);
  res.json({ coupon: mapCoupon(updated) });
});

app.delete('/api/admin/coupons/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM coupons WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Admin Banners
app.get('/api/admin/banners', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM banners ORDER BY sort_order ASC').all();
  res.json({ banners: rows.map(mapBanner) });
});

app.post('/api/admin/banners', requireAdmin, (req, res) => {
  const b = req.body || {};
  const id = uid('ban_');
  db.prepare(`
    INSERT INTO banners (id, title, subtitle, cta_text, cta_link, image_url, video_url, placement, is_active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(b.title),
    String(b.subtitle || ''),
    String(b.ctaText || 'Shop Now'),
    String(b.ctaLink || '/shop'),
    String(b.imageUrl || '/src/assets/images/hero_kashmir_saffron_1795009089993.jpg'),
    String(b.videoUrl || '').trim(),
    String(b.placement || 'hero'),
    b.isActive !== false ? 1 : 0,
    Number(b.sortOrder ?? 1)
  );
  const created = db.prepare('SELECT * FROM banners WHERE id = ?').get(id);
  res.status(201).json({ banner: mapBanner(created) });
});

app.put('/api/admin/banners/:id', requireAdmin, (req, res) => {
  const b = req.body || {};
  db.prepare(`
    UPDATE banners SET title = ?, subtitle = ?, cta_text = ?, cta_link = ?, image_url = ?, video_url = ?, placement = ?, is_active = ?, sort_order = ?
    WHERE id = ?
  `).run(
    String(b.title),
    String(b.subtitle || ''),
    String(b.ctaText || 'Shop Now'),
    String(b.ctaLink || '/shop'),
    String(b.imageUrl),
    String(b.videoUrl || '').trim(),
    String(b.placement || 'hero'),
    b.isActive !== false ? 1 : 0,
    Number(b.sortOrder ?? 1),
    req.params.id
  );
  const updated = db.prepare('SELECT * FROM banners WHERE id = ?').get(req.params.id);
  res.json({ banner: mapBanner(updated) });
});

app.delete('/api/admin/banners/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM banners WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Admin Storefront Videos CRUD
app.get('/api/admin/videos', requireAdmin, (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM storefront_videos ORDER BY sort_order ASC, created_at DESC')
    .all();
  res.json({ videos: rows.map(mapStorefrontVideo) });
});

app.post('/api/admin/videos', requireAdmin, (req, res) => {
  const b = req.body || {};
  const title = String(b.title || '').trim();
  const videoUrl = String(b.videoUrl || '').trim();
  if (!title || !videoUrl) {
    res.status(400).json({ error: 'Video title and video URL or uploaded file are required.' });
    return;
  }
  const id = uid('vid_');
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO storefront_videos (
      id, title, region, caption, video_url, poster_url, placement, product_label, product_link, is_active, sort_order, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    title.slice(0, 160),
    String(b.region || 'Pampore, Kashmir').trim().slice(0, 140),
    String(b.caption || '').trim().slice(0, 500),
    videoUrl.slice(0, 500),
    String(b.posterUrl || '/src/assets/images/story_pampore_valley_1795009090173.jpg').trim().slice(0, 500),
    ['hero', 'gallery', 'spotlight'].includes(b.placement) ? b.placement : 'gallery',
    String(b.productLabel || 'Shop Formulation').trim().slice(0, 80),
    String(b.productLink || '/shop').trim().slice(0, 240),
    b.isActive !== false ? 1 : 0,
    Number(b.sortOrder ?? 1),
    now
  );
  const created = db.prepare('SELECT * FROM storefront_videos WHERE id = ?').get(id);
  res.status(201).json({ video: mapStorefrontVideo(created) });
});

app.put('/api/admin/videos/:id', requireAdmin, (req, res) => {
  const b = req.body || {};
  const existing = db.prepare('SELECT * FROM storefront_videos WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Video entry not found.' });
    return;
  }
  db.prepare(`
    UPDATE storefront_videos SET
      title = ?, region = ?, caption = ?, video_url = ?, poster_url = ?, placement = ?,
      product_label = ?, product_link = ?, is_active = ?, sort_order = ?
    WHERE id = ?
  `).run(
    String(b.title ?? existing.title).trim().slice(0, 160),
    String(b.region ?? existing.region).trim().slice(0, 140),
    String(b.caption ?? existing.caption).trim().slice(0, 500),
    String(b.videoUrl ?? existing.video_url).trim().slice(0, 500),
    String(b.posterUrl ?? existing.poster_url).trim().slice(0, 500),
    ['hero', 'gallery', 'spotlight'].includes(b.placement) ? b.placement : existing.placement,
    String(b.productLabel ?? existing.product_label).trim().slice(0, 80),
    String(b.productLink ?? existing.product_link).trim().slice(0, 240),
    b.isActive !== undefined ? (b.isActive ? 1 : 0) : existing.is_active,
    Number(b.sortOrder ?? existing.sort_order),
    req.params.id
  );
  const updated = db.prepare('SELECT * FROM storefront_videos WHERE id = ?').get(req.params.id);
  res.json({ video: mapStorefrontVideo(updated) });
});

app.delete('/api/admin/videos/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM storefront_videos WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Admin Reviews
app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT r.*, p.name as product_name
      FROM reviews r
      LEFT JOIN products p ON p.id = r.product_id
      ORDER BY r.created_at DESC
    `)
    .all();
  res.json({ reviews: rows.map(mapReview) });
});

app.put('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const { isApproved } = req.body || {};
  db.prepare('UPDATE reviews SET is_approved = ? WHERE id = ?').run(isApproved ? 1 : 0, req.params.id);
  const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
  res.json({ review: mapReview(updated) });
});

app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Admin Enquiries, Newsletter, Abandoned Carts
app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
  const wholesale = db
    .prepare('SELECT * FROM wholesale_enquiries ORDER BY created_at DESC')
    .all();
  const contact = db
    .prepare('SELECT * FROM contact_enquiries ORDER BY created_at DESC')
    .all();
  const newsletter = db
    .prepare('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC')
    .all();
  const abandoned = db
    .prepare('SELECT * FROM abandoned_carts ORDER BY updated_at DESC')
    .all();

  res.json({
    wholesale: wholesale.map(mapWholesale),
    contact: contact.map(mapContact),
    newsletter,
    abandonedCarts: abandoned.map((a) => ({
      id: String(a.id),
      sessionId: String(a.session_id),
      customerEmail: String(a.customer_email),
      customerPhone: String(a.customer_phone),
      items: JSON.parse(String(a.items_json || '[]')),
      subtotal: Number(a.subtotal),
      recovered: Boolean(a.recovered),
      updatedAt: String(a.updated_at),
    })),
  });
});

app.put('/api/admin/wholesale/:id', requireAdmin, (req, res) => {
  const { status, adminNotes } = req.body || {};
  db.prepare('UPDATE wholesale_enquiries SET status = ?, admin_notes = ? WHERE id = ?').run(
    status || 'reviewed',
    adminNotes || '',
    req.params.id
  );
  const updated = db
    .prepare('SELECT * FROM wholesale_enquiries WHERE id = ?')
    .get(req.params.id);
  res.json({ enquiry: mapWholesale(updated) });
});

app.put('/api/admin/contact/:id', requireAdmin, (req, res) => {
  const { status } = req.body || {};
  db.prepare('UPDATE contact_enquiries SET status = ? WHERE id = ?').run(
    status || 'replied',
    req.params.id
  );
  const updated = db
    .prepare('SELECT * FROM contact_enquiries WHERE id = ?')
    .get(req.params.id);
  res.json({ enquiry: mapContact(updated) });
});

// Admin Pincodes
app.get('/api/admin/pincodes', requireAdmin, (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM pincode_rates ORDER BY pincode_prefix ASC')
    .all();
  res.json({ pincodes: rows.map(mapPincode) });
});

app.post('/api/admin/pincodes', requireAdmin, (req, res) => {
  const b = req.body || {};
  const prefix = String(b.pincodePrefix || '').replace(/\D/g, '').slice(0, 2);
  if (prefix.length !== 2) {
    res.status(400).json({ error: 'Pincode prefix must be 2 digits (e.g. 19 for J&K).' });
    return;
  }
  db.prepare(`
    INSERT INTO pincode_rates (pincode_prefix, region_name, serviceable, cod_available, estimated_days, shipping_charge)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(pincode_prefix) DO UPDATE SET
      region_name = excluded.region_name,
      serviceable = excluded.serviceable,
      cod_available = excluded.cod_available,
      estimated_days = excluded.estimated_days,
      shipping_charge = excluded.shipping_charge
  `).run(
    prefix,
    String(b.regionName || 'India Zone'),
    b.serviceable !== false ? 1 : 0,
    b.codAvailable !== false ? 1 : 0,
    String(b.estimatedDays || '3–5 Business Days'),
    Number(b.shippingCharge ?? 79)
  );
  const row = db
    .prepare('SELECT * FROM pincode_rates WHERE pincode_prefix = ?')
    .get(prefix);
  res.json({ pincode: mapPincode(row) });
});

app.delete('/api/admin/pincodes/:prefix', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM pincode_rates WHERE pincode_prefix = ?').run(req.params.prefix);
  res.json({ ok: true });
});

// Admin Blog
app.get('/api/admin/blog', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM blog_posts ORDER BY published_at DESC').all();
  res.json({ posts: rows.map(mapBlog) });
});

app.post('/api/admin/blog', requireAdmin, (req, res) => {
  const b = req.body || {};
  const id = uid('blg_');
  db.prepare(`
    INSERT INTO blog_posts (id, title, slug, excerpt, content, image_url, author, published_at, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(b.title),
    slugify(String(b.slug || b.title)) + '-' + id.slice(-4),
    String(b.excerpt || ''),
    String(b.content || ''),
    String(b.imageUrl || '/src/assets/images/story_pampore_valley_1795009090173.jpg'),
    String(b.author || 'Kashmir Ayurveda Editorial'),
    new Date().toISOString(),
    b.isPublished !== false ? 1 : 0
  );
  const created = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(id);
  res.status(201).json({ post: mapBlog(created) });
});

app.delete('/api/admin/blog/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM blog_posts WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// Admin Settings
app.get('/api/admin/settings', requireAdmin, (_req, res) => {
  res.json({ settings: getSiteSettings() });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const current = getSiteSettings();
  const next = req.body || {};

  if (next.notificationSettings) {
    saveNotificationCredentials(next.notificationSettings);
  }
  if (next.paymentIntegrations) {
    savePaymentCredentials(next.paymentIntegrations);
  }
  if (next.shippingIntegrations) {
    saveShippingCredentials(next.shippingIntegrations);
  }

  const rawNotif = next.notificationSettings || current.notificationSettings;
  const sanitizedNotif = rawNotif
    ? {
        emailEnabled: rawNotif.emailEnabled,
        whatsappEnabled: rawNotif.whatsappEnabled,
        webhookEnabled: rawNotif.webhookEnabled,
        notificationFromEmail: rawNotif.notificationFromEmail,
        notificationReplyTo: rawNotif.notificationReplyTo,
        whatsappPhoneNumberId: rawNotif.whatsappPhoneNumberId,
        whatsappSenderPhone: rawNotif.whatsappSenderPhone,
        webhookUrl: rawNotif.webhookUrl,
        events: rawNotif.events,
      }
    : undefined;

  const rawPay = next.paymentIntegrations || current.paymentIntegrations;
  const sanitizedPay = rawPay
    ? {
        codEnabled: rawPay.codEnabled ?? true,
        codLimitEnabled: rawPay.codLimitEnabled ?? true,
        codMinOrderAmount: Math.max(0, Number(rawPay.codMinOrderAmount ?? 0) || 0),
        codMaxOrderAmount: Math.max(0, Number(rawPay.codMaxOrderAmount ?? 25000) || 0),
        razorpay: {
          enabled: rawPay.razorpay?.enabled ?? true,
          mode: rawPay.razorpay?.mode === 'live' ? 'live' : 'test',
          upiEnabled: rawPay.razorpay?.upiEnabled ?? true,
          cardEnabled: rawPay.razorpay?.cardEnabled ?? true,
          netbankingEnabled: rawPay.razorpay?.netbankingEnabled ?? true,
          walletEnabled: rawPay.razorpay?.walletEnabled ?? true,
        },
        cashfree: {
          enabled: Boolean(rawPay.cashfree?.enabled),
          mode: rawPay.cashfree?.mode === 'production' ? 'production' : 'sandbox',
          appId: String(rawPay.cashfree?.appId ?? ''),
        },
        phonepe: {
          enabled: Boolean(rawPay.phonepe?.enabled),
          merchantId: String(rawPay.phonepe?.merchantId ?? ''),
          saltIndex: String(rawPay.phonepe?.saltIndex ?? '1'),
        },
        paytm: {
          enabled: Boolean(rawPay.paytm?.enabled),
          merchantId: String(rawPay.paytm?.merchantId ?? ''),
          website: String(rawPay.paytm?.website ?? 'DEFAULT'),
        },
        customGateways: sanitizeCustomGatewaysList(rawPay.customGateways),
      }
    : undefined;

  const rawShip = next.shippingIntegrations || current.shippingIntegrations;
  const sanitizedShip = rawShip
    ? {
        shiprocket: {
          enabled: Boolean(rawShip.shiprocket?.enabled),
          apiEmail: String(rawShip.shiprocket?.apiEmail ?? ''),
          pickupLocation: String(rawShip.shiprocket?.pickupLocation ?? 'Pampore Primary Hub'),
          channelId: String(rawShip.shiprocket?.channelId ?? ''),
        },
        dtdc: {
          enabled: Boolean(rawShip.dtdc?.enabled),
          customerCode: String(rawShip.dtdc?.customerCode ?? ''),
          serviceType: String(rawShip.dtdc?.serviceType ?? 'EXPRESS'),
        },
        vrl: {
          enabled: Boolean(rawShip.vrl?.enabled),
          customerCode: String(rawShip.vrl?.customerCode ?? ''),
          branchCode: String(rawShip.vrl?.branchCode ?? ''),
        },
        delhivery: {
          enabled: Boolean(rawShip.delhivery?.enabled),
          clientName: String(rawShip.delhivery?.clientName ?? ''),
          warehouseName: String(rawShip.delhivery?.warehouseName ?? 'Kashmir Ayurveda Pampore'),
        },
        bluedart: {
          enabled: rawShip.bluedart?.enabled ?? true,
          loginId: String(rawShip.bluedart?.loginId ?? ''),
          customerCode: String(rawShip.bluedart?.customerCode ?? ''),
          areaCode: String(rawShip.bluedart?.areaCode ?? 'SXR'),
        },
        indiapost: {
          enabled: Boolean(rawShip.indiapost?.enabled),
          customerId: String(rawShip.indiapost?.customerId ?? ''),
          contractNumber: String(rawShip.indiapost?.contractNumber ?? ''),
        },
        customCouriers: sanitizeCustomCouriersList(rawShip.customCouriers),
      }
    : undefined;

  const merged = {
    ...current,
    ...next,
    notificationSettings: mergeNotificationSettings(sanitizedNotif),
    paymentIntegrations: mergePaymentSettings(sanitizedPay),
    shippingIntegrations: mergeShippingIntegrations(sanitizedShip),
  };
  db.prepare(`
    INSERT INTO site_settings (key, value) VALUES ('main', ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(JSON.stringify(merged));
  res.json({ settings: getSiteSettings() });
});

// Admin Integration Verification Endpoints
app.post('/api/admin/integrations/test-razorpay', requireAdmin, async (req, res) => {
  const effective = getEffectivePaymentCredentials();
  const keyId =
    typeof req.body?.keyId === 'string' && req.body.keyId.trim()
      ? req.body.keyId.trim()
      : effective.razorpayKeyId;
  const keySecret =
    typeof req.body?.keySecret === 'string' && req.body.keySecret.trim()
      ? req.body.keySecret.trim()
      : effective.razorpayKeySecret;

  if (!keyId || !keySecret) {
    res.status(400).json({ error: 'Enter both Razorpay Key ID and Key Secret to verify connection.' });
    return;
  }

  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders?count=1', {
      method: 'GET',
      headers: { Authorization: `Basic ${authHeader}` },
    });
    const payload = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok) {
      res.status(400).json({
        ok: false,
        error: payload?.error?.description || 'Razorpay rejected these API credentials.',
      });
      return;
    }
    res.json({
      ok: true,
      mode: keyId.startsWith('rzp_live_') ? 'live' : 'test',
      message: `Razorpay ${keyId.startsWith('rzp_live_') ? 'Live' : 'Test'} connection verified cleanly.`,
    });
  } catch (err) {
    res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach Razorpay API.',
    });
  }
});

app.post('/api/admin/integrations/test-shiprocket', requireAdmin, async (req, res) => {
  const effective = getEffectiveShippingCredentials();
  const email =
    typeof req.body?.apiEmail === 'string' && req.body.apiEmail.trim()
      ? req.body.apiEmail.trim()
      : effective.shiprocketEmail;
  const password =
    typeof req.body?.apiPassword === 'string' && req.body.apiPassword.trim()
      ? req.body.apiPassword.trim()
      : effective.shiprocketPassword;

  if (!email || !password) {
    res.status(400).json({ error: 'Enter Shiprocket API Email and API User Password to authenticate.' });
    return;
  }

  try {
    const srRes = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await srRes.json().catch(() => ({}));
    if (!srRes.ok || !data.token) {
      res.status(400).json({
        ok: false,
        error: data.message || 'Shiprocket authentication failed. Verify API user credentials.',
      });
      return;
    }
    saveShippingCredentials({
      shiprocket: { apiEmail: email, apiPassword: password, apiToken: String(data.token) },
    });
    res.json({
      ok: true,
      message: 'Shiprocket connected & Bearer token refreshed securely on server.',
    });
  } catch (err) {
    res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach Shiprocket API.',
    });
  }
});

app.get('/api/admin/php-website.zip', requireAdmin, (_req, res) => {
  const privateDir = path.resolve(process.cwd(), 'server', 'private');
  const zipPath = path.resolve(privateDir, 'kashmir-ayurveda-php-website.zip');
  if (!zipPath.startsWith(privateDir + path.sep) || !fs.existsSync(zipPath)) {
    res.status(404).json({ error: 'PHP website archive not found on server.' });
    return;
  }
  res.download(zipPath, 'kashmir-ayurveda-php-website.zip');
});

// ==================== VITE / STATIC SERVING ====================
async function startServer() {
  const PORT = Number(process.env.PORT || 3000);
  const HOST = process.env.HOST || '0.0.0.0';
  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const hasDistBuild = fs.existsSync(distIndex);
  const isDevRunner =
    process.env.npm_lifecycle_event === 'dev' ||
    process.execArgv.some((arg) => arg.includes('tsx'));
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (hasDistBuild && !isDevRunner && process.env.NODE_ENV !== 'development');

  const httpServer = http.createServer(app);

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        allowedHosts: true,
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        ws: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.get('*', async (req, res, next) => {
      const reqPath = req.path || '/';
      if (
        reqPath.startsWith('/api') ||
        reqPath.startsWith('/uploads') ||
        reqPath.startsWith('/assets') ||
        reqPath.startsWith('/src/') ||
        reqPath.startsWith('/@') ||
        /\.[a-z0-9]{2,6}$/i.test(reqPath)
      ) {
        return next();
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const enriched = injectRouteSeoIntoHtml(transformed, req);
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(enriched);
      } catch (err) {
        next(err);
      }
    });
  } else {
    if (!hasDistBuild) {
      console.error(
        'Production build not found at dist/index.html. Run "npm run build" before starting in production.'
      );
    }
    app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '365d', immutable: true }));
    app.use(express.static(distDir, { index: false, maxAge: '7d', dotfiles: 'allow' }));
    app.use('/src/assets', express.static(path.join(distDir, 'src', 'assets'), { maxAge: '30d', dotfiles: 'allow' }));
    app.use('/src/assets', express.static(path.resolve(process.cwd(), 'src', 'assets'), { maxAge: '30d', dotfiles: 'allow' }));
    app.get('*', (req, res) => {
      if (!fs.existsSync(distIndex)) {
        res.status(503).send('Application build missing. Please run npm run build.');
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      const rawHtml = fs.readFileSync(distIndex, 'utf-8');
      res.send(injectRouteSeoIntoHtml(rawHtml, req));
    });
  }

  httpServer.listen(PORT, HOST, () => {
    console.log(
      `Kashmir Ayurveda full-stack server running on http://localhost:${PORT} (${isProd ? 'production' : 'development'})`
    );
  });
}

startServer();
