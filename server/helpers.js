import { db } from './db.js';

function safeJson(raw, fallback) {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function mapUser(row) {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone ?? ''),
    role: row.role === 'admin' ? 'admin' : 'customer',
    referralCode: String(row.referral_code),
    referredBy: row.referred_by ? String(row.referred_by) : null,
    createdAt: String(row.created_at),
  };
}

export function mapAddress(row) {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    label: String(row.label),
    fullName: String(row.full_name),
    phone: String(row.phone),
    line1: String(row.line1),
    line2: String(row.line2 ?? ''),
    city: String(row.city),
    state: String(row.state),
    pincode: String(row.pincode),
    isDefault: Boolean(row.is_default),
  };
}

export function mapCategory(row) {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ''),
    imageUrl: String(row.image_url),
    sortOrder: Number(row.sort_order ?? 0),
    isActive: Boolean(row.is_active),
    seoTitle: String(row.seo_title ?? ''),
    seoDescription: String(row.seo_description ?? ''),
    productCount: row.product_count !== undefined ? Number(row.product_count) : undefined,
  };
}

export function mapProduct(row) {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    shortDescription: String(row.short_description ?? ''),
    description: String(row.description ?? ''),
    mrp: Number(row.mrp),
    sellingPrice: Number(row.selling_price),
    discountPercent: Number(row.discount_percent ?? 0),
    sku: String(row.sku),
    stockQuantity: Number(row.stock_quantity ?? 0),
    lowStockThreshold: Number(row.low_stock_threshold ?? 10),
    categoryId: String(row.category_id),
    categoryName: row.category_name ? String(row.category_name) : undefined,
    categorySlug: row.category_slug ? String(row.category_slug) : undefined,
    weight: String(row.weight ?? ''),
    variants: safeJson(row.variants_json, []),
    images: safeJson(row.images_json, []),
    videos: safeJson(row.videos_json, []),
    ingredients: String(row.ingredients ?? ''),
    usageInstructions: String(row.usage_instructions ?? ''),
    benefits: safeJson(row.benefits_json, []),
    specifications: safeJson(row.specifications_json, []),
    ratingAvg: Number(row.rating_avg ?? 5.0),
    reviewCount: Number(row.review_count ?? 0),
    seoTitle: String(row.seo_title ?? ''),
    seoDescription: String(row.seo_description ?? ''),
    relatedIds: safeJson(row.related_ids_json, []),
    isFeatured: Boolean(row.is_featured),
    isBestSeller: Boolean(row.is_best_seller),
    isNewArrival: Boolean(row.is_new_arrival),
    isSpecialOffer: Boolean(row.is_special_offer),
    isActive: Boolean(row.is_active),
    createdAt: String(row.created_at),
  };
}

export function mapOrder(row) {
  const orderNumber = String(row.order_number);
  return {
    id: String(row.id),
    orderNumber,
    invoiceNumber: row.invoice_number ? String(row.invoice_number) : `INV-${orderNumber}`,
    invoiceGeneratedAt: row.invoice_generated_at
      ? String(row.invoice_generated_at)
      : String(row.created_at),
    userId: row.user_id ? String(row.user_id) : null,
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    shippingAddress: safeJson(row.shipping_address_json, {
      fullName: '',
      phone: '',
      email: '',
      line1: '',
      city: '',
      state: '',
      pincode: '',
    }),
    items: safeJson(row.items_json, []),
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount ?? 0),
    couponCode: row.coupon_code ? String(row.coupon_code) : null,
    shippingCharge: Number(row.shipping_charge ?? 0),
    gstAmount: Number(row.gst_amount ?? 0),
    totalAmount: Number(row.total_amount),
    paymentMethod: String(row.payment_method),
    paymentStatus: String(row.payment_status),
    razorpayOrderId: row.razorpay_order_id ? String(row.razorpay_order_id) : null,
    razorpayPaymentId: row.razorpay_payment_id ? String(row.razorpay_payment_id) : null,
    orderStatus: String(row.order_status),
    trackingNumber: row.tracking_number ? String(row.tracking_number) : null,
    shippingPartner: row.shipping_partner ? String(row.shipping_partner) : null,
    returnReason: row.return_reason ? String(row.return_reason) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapReview(row) {
  return {
    id: String(row.id),
    productId: String(row.product_id),
    productName: row.product_name ? String(row.product_name) : undefined,
    userId: row.user_id ? String(row.user_id) : null,
    customerName: String(row.customer_name),
    rating: Number(row.rating),
    title: String(row.title),
    comment: String(row.comment),
    isApproved: Boolean(row.is_approved),
    createdAt: String(row.created_at),
  };
}

export function mapCoupon(row) {
  return {
    id: String(row.id),
    code: String(row.code),
    discountType: row.discount_type === 'flat' ? 'flat' : 'percent',
    discountValue: Number(row.discount_value),
    minOrderAmount: Number(row.min_order_amount ?? 0),
    maxDiscount: Number(row.max_discount ?? 0),
    usageLimit: Number(row.usage_limit ?? 100),
    usedCount: Number(row.used_count ?? 0),
    expiresAt: String(row.expires_at),
    isActive: Boolean(row.is_active),
  };
}

export function mapBanner(row) {
  return {
    id: String(row.id),
    title: String(row.title),
    subtitle: String(row.subtitle),
    ctaText: String(row.cta_text),
    ctaLink: String(row.cta_link),
    imageUrl: String(row.image_url),
    videoUrl: String(row.video_url ?? ''),
    placement: String(row.placement) || 'hero',
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export function mapStorefrontVideo(row) {
  return {
    id: String(row.id),
    title: String(row.title),
    region: String(row.region ?? 'Pampore, Kashmir'),
    caption: String(row.caption ?? ''),
    videoUrl: String(row.video_url),
    posterUrl: String(row.poster_url ?? ''),
    placement: String(row.placement ?? 'gallery'),
    productLabel: String(row.product_label ?? 'Shop Now'),
    productLink: String(row.product_link ?? '/shop'),
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at ?? ''),
  };
}

export function mapWholesale(row) {
  return {
    id: String(row.id),
    enquiryType: String(row.enquiry_type),
    businessName: String(row.business_name),
    contactName: String(row.contact_name),
    phone: String(row.phone),
    email: String(row.email),
    requiredProducts: String(row.required_products),
    requiredQuantity: String(row.required_quantity),
    message: String(row.message ?? ''),
    status: String(row.status),
    adminNotes: String(row.admin_notes ?? ''),
    createdAt: String(row.created_at),
  };
}

export function mapContact(row) {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone ?? ''),
    subject: String(row.subject),
    message: String(row.message),
    status: String(row.status),
    createdAt: String(row.created_at),
  };
}

export function mapBlog(row) {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    excerpt: String(row.excerpt),
    content: String(row.content),
    imageUrl: String(row.image_url),
    author: String(row.author),
    publishedAt: String(row.published_at),
    isPublished: Boolean(row.is_published),
  };
}

export function mapPincode(row) {
  return {
    pincodePrefix: String(row.pincode_prefix),
    regionName: String(row.region_name),
    serviceable: Boolean(row.serviceable),
    codAvailable: Boolean(row.cod_available),
    estimatedDays: String(row.estimated_days),
    shippingCharge: Number(row.shipping_charge),
  };
}

export function mapNotificationLog(row) {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    orderNumber: String(row.order_number),
    previousStatus: String(row.previous_status),
    newStatus: String(row.new_status),
    channel: String(row.channel),
    recipient: String(row.recipient),
    status: String(row.status),
    detail: String(row.detail ?? ''),
    messagePreview: String(row.message_preview),
    actionUrl: String(row.action_url ?? ''),
    createdAt: String(row.created_at),
  };
}

export function maskSecret(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  if (trimmed.length <= 8) return '••••••••';
  return `${trimmed.slice(0, 4)}••••••••${trimmed.slice(-4)}`;
}

export const DEFAULT_NOTIFICATION_SETTINGS = {
  emailEnabled: true,
  whatsappEnabled: true,
  webhookEnabled: true,
  notificationFromEmail: 'Kashmir Ayurveda <onboarding@resend.dev>',
  notificationReplyTo: 'care@kashmirayurveda.in',
  whatsappPhoneNumberId: '',
  whatsappSenderPhone: '+91 9055369177',
  webhookUrl: '',
  events: {
    placed: { email: false, whatsapp: false },
    confirmed: { email: false, whatsapp: false },
    processing: { email: false, whatsapp: false },
    shipped: { email: true, whatsapp: true },
    delivered: { email: true, whatsapp: true },
    cancelled: { email: false, whatsapp: false },
  },
};

export function getStoredNotificationCredentials() {
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = 'notification_credentials'")
    .get();
  const parsed = safeJson(row?.value, {});
  return {
    resendApiKey: String(parsed.resendApiKey ?? ''),
    notificationFromEmail: String(parsed.notificationFromEmail ?? ''),
    notificationReplyTo: String(parsed.notificationReplyTo ?? ''),
    whatsappAccessToken: String(parsed.whatsappAccessToken ?? ''),
    whatsappPhoneNumberId: String(parsed.whatsappPhoneNumberId ?? ''),
    whatsappSenderPhone: String(parsed.whatsappSenderPhone ?? ''),
    webhookUrl: String(parsed.webhookUrl ?? ''),
  };
}

export function getEffectiveNotificationCredentials() {
  const stored = getStoredNotificationCredentials();
  return {
    resendApiKey: stored.resendApiKey || process.env.RESEND_API_KEY || '',
    notificationFromEmail:
      stored.notificationFromEmail ||
      process.env.NOTIFICATION_FROM_EMAIL ||
      DEFAULT_NOTIFICATION_SETTINGS.notificationFromEmail,
    notificationReplyTo:
      stored.notificationReplyTo || DEFAULT_NOTIFICATION_SETTINGS.notificationReplyTo,
    whatsappAccessToken: stored.whatsappAccessToken || process.env.WHATSAPP_ACCESS_TOKEN || '',
    whatsappPhoneNumberId:
      stored.whatsappPhoneNumberId || process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    whatsappSenderPhone:
      stored.whatsappSenderPhone || DEFAULT_NOTIFICATION_SETTINGS.whatsappSenderPhone,
    webhookUrl: stored.webhookUrl || process.env.ORDER_NOTIFICATION_WEBHOOK_URL || '',
  };
}

export function saveNotificationCredentials(patch) {
  if (!patch) return;
  const existing = getStoredNotificationCredentials();
  let nextResendKey = existing.resendApiKey;
  if (patch.clearResendApiKey) {
    nextResendKey = '';
  } else if (typeof patch.resendApiKey === 'string' && patch.resendApiKey.trim()) {
    nextResendKey = patch.resendApiKey.trim();
  }

  let nextWaToken = existing.whatsappAccessToken;
  if (patch.clearWhatsappAccessToken) {
    nextWaToken = '';
  } else if (typeof patch.whatsappAccessToken === 'string' && patch.whatsappAccessToken.trim()) {
    nextWaToken = patch.whatsappAccessToken.trim();
  }

  const nextRecord = {
    resendApiKey: nextResendKey,
    notificationFromEmail:
      patch.notificationFromEmail !== undefined
        ? patch.notificationFromEmail.trim()
        : existing.notificationFromEmail,
    notificationReplyTo:
      patch.notificationReplyTo !== undefined
        ? patch.notificationReplyTo.trim()
        : existing.notificationReplyTo,
    whatsappAccessToken: nextWaToken,
    whatsappPhoneNumberId:
      patch.whatsappPhoneNumberId !== undefined
        ? patch.whatsappPhoneNumberId.trim()
        : existing.whatsappPhoneNumberId,
    whatsappSenderPhone:
      patch.whatsappSenderPhone !== undefined
        ? patch.whatsappSenderPhone.trim()
        : existing.whatsappSenderPhone,
    webhookUrl:
      patch.webhookUrl !== undefined ? patch.webhookUrl.trim() : existing.webhookUrl,
  };

  db.prepare(`
    INSERT INTO site_settings (key, value) VALUES ('notification_credentials', ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(JSON.stringify(nextRecord));
}

export function mergeNotificationSettings(raw) {
  const effective = getEffectiveNotificationCredentials();
  const stored = getStoredNotificationCredentials();
  const effectiveResend = effective.resendApiKey;
  const effectiveWaToken = effective.whatsappAccessToken;

  const events = {
    placed: { ...DEFAULT_NOTIFICATION_SETTINGS.events.placed, ...(raw?.events?.placed || {}) },
    confirmed: {
      ...DEFAULT_NOTIFICATION_SETTINGS.events.confirmed,
      ...(raw?.events?.confirmed || {}),
    },
    processing: {
      ...DEFAULT_NOTIFICATION_SETTINGS.events.processing,
      ...(raw?.events?.processing || {}),
    },
    shipped: { ...DEFAULT_NOTIFICATION_SETTINGS.events.shipped, ...(raw?.events?.shipped || {}) },
    delivered: {
      ...DEFAULT_NOTIFICATION_SETTINGS.events.delivered,
      ...(raw?.events?.delivered || {}),
    },
    cancelled: {
      ...DEFAULT_NOTIFICATION_SETTINGS.events.cancelled,
      ...(raw?.events?.cancelled || {}),
    },
  };

  return {
    emailEnabled: raw?.emailEnabled ?? DEFAULT_NOTIFICATION_SETTINGS.emailEnabled,
    whatsappEnabled: raw?.whatsappEnabled ?? DEFAULT_NOTIFICATION_SETTINGS.whatsappEnabled,
    webhookEnabled: raw?.webhookEnabled ?? DEFAULT_NOTIFICATION_SETTINGS.webhookEnabled,
    notificationFromEmail:
      stored.notificationFromEmail ||
      raw?.notificationFromEmail ||
      effective.notificationFromEmail,
    notificationReplyTo:
      stored.notificationReplyTo || raw?.notificationReplyTo || effective.notificationReplyTo,
    whatsappPhoneNumberId:
      stored.whatsappPhoneNumberId ||
      raw?.whatsappPhoneNumberId ||
      effective.whatsappPhoneNumberId,
    whatsappSenderPhone:
      stored.whatsappSenderPhone || raw?.whatsappSenderPhone || effective.whatsappSenderPhone,
    webhookUrl: stored.webhookUrl || raw?.webhookUrl || effective.webhookUrl,
    hasResendApiKey: Boolean(effectiveResend),
    resendApiKeyMasked: effectiveResend ? maskSecret(effectiveResend) : '',
    hasWhatsappAccessToken: Boolean(effectiveWaToken),
    whatsappAccessTokenMasked: effectiveWaToken ? maskSecret(effectiveWaToken) : '',
    events,
  };
}

export const DEFAULT_PAYMENT_INTEGRATIONS = {
  codEnabled: true,
  codLimitEnabled: true,
  codMinOrderAmount: 0,
  codMaxOrderAmount: 25000,
  razorpay: {
    enabled: true,
    mode: 'test',
    keyId: '',
    upiEnabled: true,
    cardEnabled: true,
    netbankingEnabled: true,
    walletEnabled: true,
  },
  cashfree: {
    enabled: false,
    mode: 'sandbox',
    appId: '',
  },
  phonepe: {
    enabled: false,
    merchantId: '',
    saltIndex: '1',
  },
  paytm: {
    enabled: false,
    merchantId: '',
    website: 'DEFAULT',
  },
  customGateways: [],
};

function sanitizeCustomGatewayId(rawId, fallbackIndex) {
  const clean = String(rawId || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 48);
  return clean || `gw_${fallbackIndex + 1}`;
}

function sanitizeSafeUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim().slice(0, 500);
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

export function getStoredPaymentCredentials() {
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = 'payment_credentials'")
    .get();
  const parsed = safeJson(row?.value, {});
  const customSecrets = {};
  if (parsed.customGatewaySecrets && typeof parsed.customGatewaySecrets === 'object') {
    for (const [gwId, entry] of Object.entries(parsed.customGatewaySecrets)) {
      if (entry && typeof entry === 'object') {
        customSecrets[gwId] = {
          secretKey: String(entry.secretKey ?? ''),
          webhookSecret: String(entry.webhookSecret ?? ''),
        };
      }
    }
  }
  return {
    razorpayKeyId: String(parsed.razorpayKeyId ?? ''),
    razorpayKeySecret: String(parsed.razorpayKeySecret ?? ''),
    razorpayWebhookSecret: String(parsed.razorpayWebhookSecret ?? ''),
    cashfreeAppId: String(parsed.cashfreeAppId ?? ''),
    cashfreeSecretKey: String(parsed.cashfreeSecretKey ?? ''),
    phonepeMerchantId: String(parsed.phonepeMerchantId ?? ''),
    phonepeSaltKey: String(parsed.phonepeSaltKey ?? ''),
    paytmMerchantId: String(parsed.paytmMerchantId ?? ''),
    paytmMerchantKey: String(parsed.paytmMerchantKey ?? ''),
    customGatewaySecrets: customSecrets,
  };
}

export function getEffectivePaymentCredentials() {
  const stored = getStoredPaymentCredentials();
  const mainRow = db.prepare("SELECT value FROM site_settings WHERE key = 'main'").get();
  const mainParsed = safeJson(mainRow?.value, {});
  const cfg = mainParsed.paymentIntegrations || {};
  const rzpEnabled = cfg?.razorpay?.enabled ?? true;
  const keyId = stored.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '';
  const keySecret = stored.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '';
  const webhookSecret = stored.razorpayWebhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET || '';
  const codMinRaw = Number(cfg?.codMinOrderAmount ?? 0);
  const codMaxRaw = Number(cfg?.codMaxOrderAmount ?? 25000);
  return {
    razorpayEnabled: Boolean(rzpEnabled),
    razorpayMode: cfg?.razorpay?.mode === 'live' ? 'live' : 'test',
    razorpayKeyId: keyId,
    razorpayKeySecret: keySecret,
    razorpayWebhookSecret: webhookSecret,
    razorpayReady: Boolean(rzpEnabled && keyId && keySecret),
    codEnabled: cfg?.codEnabled ?? true,
    codLimitEnabled: cfg?.codLimitEnabled ?? true,
    codMinOrderAmount: Number.isFinite(codMinRaw) && codMinRaw >= 0 ? Math.round(codMinRaw) : 0,
    codMaxOrderAmount: Number.isFinite(codMaxRaw) && codMaxRaw >= 0 ? Math.round(codMaxRaw) : 25000,
    upiEnabled: cfg?.razorpay?.upiEnabled ?? true,
    cardEnabled: cfg?.razorpay?.cardEnabled ?? true,
    netbankingEnabled: cfg?.razorpay?.netbankingEnabled ?? true,
    walletEnabled: cfg?.razorpay?.walletEnabled ?? true,
    cashfreeEnabled: Boolean(cfg?.cashfree?.enabled),
    cashfreeMode: cfg?.cashfree?.mode === 'production' ? 'production' : 'sandbox',
    cashfreeAppId: stored.cashfreeAppId || cfg?.cashfree?.appId || '',
    cashfreeSecretKey: stored.cashfreeSecretKey || '',
    phonepeEnabled: Boolean(cfg?.phonepe?.enabled),
    phonepeMerchantId: stored.phonepeMerchantId || cfg?.phonepe?.merchantId || '',
    phonepeSaltKey: stored.phonepeSaltKey || '',
    paytmEnabled: Boolean(cfg?.paytm?.enabled),
    paytmMerchantId: stored.paytmMerchantId || cfg?.paytm?.merchantId || '',
    paytmMerchantKey: stored.paytmMerchantKey || '',
    customGateways: Array.isArray(cfg?.customGateways) ? cfg.customGateways : [],
    customGatewaySecrets: stored.customGatewaySecrets,
  };
}

export function savePaymentCredentials(patch) {
  if (!patch) return;
  const existing = getStoredPaymentCredentials();
  const rzp = patch.razorpay || {};
  const cf = patch.cashfree || {};
  const pp = patch.phonepe || {};
  const ptm = patch.paytm || {};

  const resolveSecret = (prev, nextVal, clearFlag) => {
    if (clearFlag) return '';
    if (typeof nextVal === 'string' && nextVal.trim()) return nextVal.trim();
    return prev;
  };

  let nextCustomSecrets = { ...existing.customGatewaySecrets };
  if (Array.isArray(patch.customGateways)) {
    const preserved = {};
    patch.customGateways.forEach((gw, idx) => {
      if (!gw || typeof gw !== 'object') return;
      const gwId = sanitizeCustomGatewayId(gw.id, idx);
      const prevEntry = existing.customGatewaySecrets[gwId] || { secretKey: '', webhookSecret: '' };
      preserved[gwId] = {
        secretKey: resolveSecret(prevEntry.secretKey, gw.secretKey, gw.clearSecretKey),
        webhookSecret: resolveSecret(prevEntry.webhookSecret, gw.webhookSecret, gw.clearWebhookSecret),
      };
    });
    nextCustomSecrets = preserved;
  }

  const nextRecord = {
    razorpayKeyId:
      typeof rzp.keyId === 'string' ? rzp.keyId.trim() : existing.razorpayKeyId,
    razorpayKeySecret: resolveSecret(
      existing.razorpayKeySecret,
      rzp.keySecret,
      rzp.clearKeySecret
    ),
    razorpayWebhookSecret: resolveSecret(
      existing.razorpayWebhookSecret,
      rzp.webhookSecret,
      rzp.clearWebhookSecret
    ),
    cashfreeAppId:
      typeof cf.appId === 'string' ? cf.appId.trim() : existing.cashfreeAppId,
    cashfreeSecretKey: resolveSecret(
      existing.cashfreeSecretKey,
      cf.secretKey,
      cf.clearSecretKey
    ),
    phonepeMerchantId:
      typeof pp.merchantId === 'string' ? pp.merchantId.trim() : existing.phonepeMerchantId,
    phonepeSaltKey: resolveSecret(
      existing.phonepeSaltKey,
      pp.saltKey,
      pp.clearSaltKey
    ),
    paytmMerchantId:
      typeof ptm.merchantId === 'string' ? ptm.merchantId.trim() : existing.paytmMerchantId,
    paytmMerchantKey: resolveSecret(
      existing.paytmMerchantKey,
      ptm.merchantKey,
      ptm.clearMerchantKey
    ),
    customGatewaySecrets: nextCustomSecrets,
  };

  db.prepare(`
    INSERT INTO site_settings (key, value) VALUES ('payment_credentials', ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(JSON.stringify(nextRecord));
}

export function sanitizeCustomGatewaysList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const out = [];
  rawList.forEach((gw, idx) => {
    if (!gw || typeof gw !== 'object') return;
    const name = String(gw.name || '').trim().slice(0, 80);
    if (!name) return;
    const id = sanitizeCustomGatewayId(gw.id, idx);
    if (seen.has(id)) return;
    seen.add(id);
    out.push({
      id,
      name,
      providerCode: String(gw.providerCode || slugify(name) || 'custom')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '_')
        .slice(0, 40),
      mode: gw.mode === 'live' ? 'live' : 'test',
      enabled: Boolean(gw.enabled),
      isDefault: Boolean(gw.isDefault),
      publicKey: String(gw.publicKey || '').trim().slice(0, 180),
      description: String(gw.description || '').trim().slice(0, 220),
      checkoutUrl: sanitizeSafeUrl(gw.checkoutUrl),
      supportsUpi: gw.supportsUpi !== false,
      supportsCard: gw.supportsCard !== false,
      supportsNetbanking: gw.supportsNetbanking !== false,
      supportsWallet: Boolean(gw.supportsWallet),
    });
  });
  return out;
}

export function mergePaymentSettings(raw) {
  const stored = getStoredPaymentCredentials();
  const effectiveRzpId = stored.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '';
  const effectiveRzpSecret = stored.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '';
  const effectiveRzpWebhook =
    stored.razorpayWebhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET || '';

  const customList = sanitizeCustomGatewaysList(raw?.customGateways).map((gw) => {
    const sec = stored.customGatewaySecrets[gw.id] || { secretKey: '', webhookSecret: '' };
    return {
      ...gw,
      hasSecretKey: Boolean(sec.secretKey),
      secretKeyMasked: sec.secretKey ? maskSecret(sec.secretKey) : '',
      hasWebhookSecret: Boolean(sec.webhookSecret),
      webhookSecretMasked: sec.webhookSecret ? maskSecret(sec.webhookSecret) : '',
    };
  });

  const minAmt = Number(raw?.codMinOrderAmount ?? DEFAULT_PAYMENT_INTEGRATIONS.codMinOrderAmount);
  const maxAmt = Number(raw?.codMaxOrderAmount ?? DEFAULT_PAYMENT_INTEGRATIONS.codMaxOrderAmount);

  return {
    codEnabled: raw?.codEnabled ?? DEFAULT_PAYMENT_INTEGRATIONS.codEnabled,
    codLimitEnabled: raw?.codLimitEnabled ?? DEFAULT_PAYMENT_INTEGRATIONS.codLimitEnabled,
    codMinOrderAmount: Number.isFinite(minAmt) && minAmt >= 0 ? Math.round(minAmt) : 0,
    codMaxOrderAmount: Number.isFinite(maxAmt) && maxAmt >= 0 ? Math.round(maxAmt) : 25000,
    razorpay: {
      enabled: raw?.razorpay?.enabled ?? DEFAULT_PAYMENT_INTEGRATIONS.razorpay.enabled,
      mode: raw?.razorpay?.mode === 'live' ? 'live' : 'test',
      keyId: effectiveRzpId,
      hasKeySecret: Boolean(effectiveRzpSecret),
      keySecretMasked: effectiveRzpSecret ? maskSecret(effectiveRzpSecret) : '',
      hasWebhookSecret: Boolean(effectiveRzpWebhook),
      webhookSecretMasked: effectiveRzpWebhook ? maskSecret(effectiveRzpWebhook) : '',
      upiEnabled: raw?.razorpay?.upiEnabled ?? true,
      cardEnabled: raw?.razorpay?.cardEnabled ?? true,
      netbankingEnabled: raw?.razorpay?.netbankingEnabled ?? true,
      walletEnabled: raw?.razorpay?.walletEnabled ?? true,
    },
    cashfree: {
      enabled: Boolean(raw?.cashfree?.enabled),
      mode: raw?.cashfree?.mode === 'production' ? 'production' : 'sandbox',
      appId: stored.cashfreeAppId || String(raw?.cashfree?.appId ?? ''),
      hasSecretKey: Boolean(stored.cashfreeSecretKey),
      secretKeyMasked: stored.cashfreeSecretKey ? maskSecret(stored.cashfreeSecretKey) : '',
    },
    phonepe: {
      enabled: Boolean(raw?.phonepe?.enabled),
      merchantId: stored.phonepeMerchantId || String(raw?.phonepe?.merchantId ?? ''),
      saltIndex: String(raw?.phonepe?.saltIndex ?? '1'),
      hasSaltKey: Boolean(stored.phonepeSaltKey),
      saltKeyMasked: stored.phonepeSaltKey ? maskSecret(stored.phonepeSaltKey) : '',
    },
    paytm: {
      enabled: Boolean(raw?.paytm?.enabled),
      merchantId: stored.paytmMerchantId || String(raw?.paytm?.merchantId ?? ''),
      website: String(raw?.paytm?.website ?? 'DEFAULT'),
      hasMerchantKey: Boolean(stored.paytmMerchantKey),
      merchantKeyMasked: stored.paytmMerchantKey ? maskSecret(stored.paytmMerchantKey) : '',
    },
    customGateways: customList,
  };
}

export function buildActivePublicGateways(effectivePay, paymentIntegrations) {
  const active = [];
  if (effectivePay.razorpayReady) {
    const methods = [];
    if (effectivePay.upiEnabled) methods.push('UPI / QR');
    if (effectivePay.cardEnabled) methods.push('Cards');
    if (effectivePay.netbankingEnabled) methods.push('NetBanking');
    if (effectivePay.walletEnabled) methods.push('Wallets');
    active.push({
      id: 'razorpay',
      name: 'Razorpay Checkout',
      providerCode: 'razorpay',
      mode: effectivePay.razorpayMode,
      description: 'Instant UPI, Credit/Debit Cards, NetBanking & Wallets via Razorpay',
      isDefault: true,
      kind: 'razorpay',
      methods: methods.length > 0 ? methods : ['UPI / QR', 'Cards'],
    });
  }
  if (paymentIntegrations?.cashfree?.enabled) {
    active.push({
      id: 'cashfree',
      name: 'Cashfree Payments',
      providerCode: 'cashfree',
      mode: paymentIntegrations.cashfree.mode === 'production' ? 'live' : 'test',
      description: 'UPI, RuPay, Credit/Debit Cards & NetBanking powered by Cashfree',
      isDefault: !effectivePay.razorpayReady,
      kind: 'builtin',
      methods: ['UPI', 'Cards', 'NetBanking'],
    });
  }
  if (paymentIntegrations?.phonepe?.enabled) {
    active.push({
      id: 'phonepe',
      name: 'PhonePe Business Gateway',
      providerCode: 'phonepe',
      mode: 'live',
      description: 'Pay directly via PhonePe UPI, BHIM, Cards & Wallets',
      isDefault: false,
      kind: 'builtin',
      methods: ['PhonePe UPI', 'Cards'],
    });
  }
  if (paymentIntegrations?.paytm?.enabled) {
    active.push({
      id: 'paytm',
      name: 'Paytm Payment Gateway',
      providerCode: 'paytm',
      mode: 'live',
      description: 'Paytm UPI, Wallet, Postpaid & Debit/Credit Cards',
      isDefault: false,
      kind: 'builtin',
      methods: ['Paytm UPI', 'Wallet', 'Cards'],
    });
  }
  const customs = Array.isArray(paymentIntegrations?.customGateways)
    ? paymentIntegrations.customGateways
    : [];
  for (const gw of customs) {
    if (!gw || !gw.enabled) continue;
    const methods = [];
    if (gw.supportsUpi !== false) methods.push('UPI');
    if (gw.supportsCard !== false) methods.push('Cards');
    if (gw.supportsNetbanking !== false) methods.push('NetBanking');
    if (gw.supportsWallet) methods.push('Wallets');
    active.push({
      id: gw.id,
      name: gw.name,
      providerCode: gw.providerCode || 'custom',
      mode: gw.mode === 'live' ? 'live' : 'test',
      description:
        gw.description ||
        (gw.providerCode === 'upi_direct' && gw.publicKey
          ? `Direct UPI transfer to ${gw.publicKey}`
          : `Secure online payment via ${gw.name}`),
      isDefault: Boolean(gw.isDefault),
      kind: 'custom',
      methods: methods.length > 0 ? methods : ['Online Pay'],
      checkoutUrl: gw.checkoutUrl || undefined,
    });
  }
  return active;
}

export const DEFAULT_SHIPPING_INTEGRATIONS = {
  shiprocket: {
    enabled: false,
    apiEmail: '',
    pickupLocation: 'Pampore Primary Hub',
    channelId: '',
  },
  dtdc: {
    enabled: false,
    customerCode: '',
    serviceType: 'EXPRESS',
  },
  vrl: {
    enabled: false,
    customerCode: '',
    branchCode: '',
  },
  delhivery: {
    enabled: false,
    clientName: '',
    warehouseName: 'Kashmir Ayurveda Pampore',
  },
  bluedart: {
    enabled: true,
    loginId: '',
    customerCode: '',
    areaCode: 'SXR',
  },
  indiapost: {
    enabled: false,
    customerId: '',
    contractNumber: '',
  },
  customCouriers: [],
};

function sanitizeCustomCourierId(rawId, fallbackIndex) {
  const clean = String(rawId || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 48);
  return clean || `cour_${fallbackIndex + 1}`;
}

export function getStoredShippingCredentials() {
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = 'shipping_credentials'")
    .get();
  const parsed = safeJson(row?.value, {});
  const customSecrets = {};
  if (parsed.customCourierSecrets && typeof parsed.customCourierSecrets === 'object') {
    for (const [courId, keyVal] of Object.entries(parsed.customCourierSecrets)) {
      customSecrets[courId] = String(keyVal ?? '');
    }
  }
  return {
    shiprocketEmail: String(parsed.shiprocketEmail ?? ''),
    shiprocketPassword: String(parsed.shiprocketPassword ?? ''),
    shiprocketToken: String(parsed.shiprocketToken ?? ''),
    dtdcApiKey: String(parsed.dtdcApiKey ?? ''),
    vrlApiKey: String(parsed.vrlApiKey ?? ''),
    delhiveryApiToken: String(parsed.delhiveryApiToken ?? ''),
    bluedartLicenceKey: String(parsed.bluedartLicenceKey ?? ''),
    customCourierSecrets: customSecrets,
  };
}

export function getEffectiveShippingCredentials() {
  const stored = getStoredShippingCredentials();
  return {
    shiprocketEmail: stored.shiprocketEmail || process.env.SHIPROCKET_EMAIL || '',
    shiprocketPassword: stored.shiprocketPassword || process.env.SHIPROCKET_PASSWORD || '',
    shiprocketToken: stored.shiprocketToken || '',
    dtdcApiKey: stored.dtdcApiKey || process.env.DTDC_API_KEY || '',
    vrlApiKey: stored.vrlApiKey || process.env.VRL_API_KEY || '',
    delhiveryApiToken: stored.delhiveryApiToken || process.env.DELHIVERY_API_TOKEN || '',
    bluedartLicenceKey: stored.bluedartLicenceKey || process.env.BLUEDART_LICENCE_KEY || '',
    customCourierSecrets: stored.customCourierSecrets,
  };
}

export function saveShippingCredentials(patch) {
  if (!patch) return;
  const existing = getStoredShippingCredentials();
  const sr = patch.shiprocket || {};
  const dtdc = patch.dtdc || {};
  const vrl = patch.vrl || {};
  const dlv = patch.delhivery || {};
  const bd = patch.bluedart || {};

  const resolveSecret = (prev, nextVal, clearFlag) => {
    if (clearFlag) return '';
    if (typeof nextVal === 'string' && nextVal.trim()) return nextVal.trim();
    return prev;
  };

  let nextCustomSecrets = { ...existing.customCourierSecrets };
  if (Array.isArray(patch.customCouriers)) {
    const preserved = {};
    patch.customCouriers.forEach((c, idx) => {
      if (!c || typeof c !== 'object') return;
      const cid = sanitizeCustomCourierId(c.id, idx);
      preserved[cid] = resolveSecret(
        existing.customCourierSecrets[cid] || '',
        c.apiKey,
        c.clearApiKey
      );
    });
    nextCustomSecrets = preserved;
  }

  const nextRecord = {
    shiprocketEmail:
      typeof sr.apiEmail === 'string' ? sr.apiEmail.trim() : existing.shiprocketEmail,
    shiprocketPassword: resolveSecret(
      existing.shiprocketPassword,
      sr.apiPassword,
      sr.clearPassword
    ),
    shiprocketToken: resolveSecret(existing.shiprocketToken, sr.apiToken, sr.clearToken),
    dtdcApiKey: resolveSecret(existing.dtdcApiKey, dtdc.apiKey, dtdc.clearApiKey),
    vrlApiKey: resolveSecret(existing.vrlApiKey, vrl.apiKey, vrl.clearApiKey),
    delhiveryApiToken: resolveSecret(
      existing.delhiveryApiToken,
      dlv.apiToken,
      dlv.clearApiToken
    ),
    bluedartLicenceKey: resolveSecret(
      existing.bluedartLicenceKey,
      bd.licenceKey,
      bd.clearLicenceKey
    ),
    customCourierSecrets: nextCustomSecrets,
  };

  db.prepare(`
    INSERT INTO site_settings (key, value) VALUES ('shipping_credentials', ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(JSON.stringify(nextRecord));
}

export function sanitizeCustomCouriersList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const out = [];
  rawList.forEach((c, idx) => {
    if (!c || typeof c !== 'object') return;
    const name = String(c.name || '').trim().slice(0, 80);
    if (!name) return;
    const id = sanitizeCustomCourierId(c.id, idx);
    if (seen.has(id)) return;
    seen.add(id);
    out.push({
      id,
      name,
      code: String(c.code || slugify(name) || 'courier')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '_')
        .slice(0, 40),
      coverage: String(c.coverage || 'Pan-India Express').trim().slice(0, 140),
      specialty: String(c.specialty || '').trim().slice(0, 140),
      trackingUrlTemplate: sanitizeSafeUrl(c.trackingUrlTemplate),
      estimatedDays: String(c.estimatedDays || '3–5 Business Days').trim().slice(0, 60),
      codSupported: c.codSupported !== false,
      enabled: Boolean(c.enabled),
    });
  });
  return out;
}

export function mergeShippingIntegrations(raw) {
  const effective = getEffectiveShippingCredentials();
  const customCouriers = sanitizeCustomCouriersList(raw?.customCouriers).map((c) => {
    const apiKey = effective.customCourierSecrets[c.id] || '';
    return {
      ...c,
      hasApiKey: Boolean(apiKey),
      apiKeyMasked: apiKey ? maskSecret(apiKey) : '',
    };
  });

  return {
    shiprocket: {
      enabled: Boolean(raw?.shiprocket?.enabled),
      apiEmail: effective.shiprocketEmail || String(raw?.shiprocket?.apiEmail ?? ''),
      pickupLocation: String(
        raw?.shiprocket?.pickupLocation ?? DEFAULT_SHIPPING_INTEGRATIONS.shiprocket.pickupLocation
      ),
      channelId: String(raw?.shiprocket?.channelId ?? ''),
      hasPassword: Boolean(effective.shiprocketPassword),
      passwordMasked: effective.shiprocketPassword
        ? maskSecret(effective.shiprocketPassword)
        : '',
      hasToken: Boolean(effective.shiprocketToken),
      tokenMasked: effective.shiprocketToken ? maskSecret(effective.shiprocketToken) : '',
    },
    dtdc: {
      enabled: Boolean(raw?.dtdc?.enabled),
      customerCode: String(raw?.dtdc?.customerCode ?? ''),
      serviceType: String(raw?.dtdc?.serviceType ?? 'EXPRESS'),
      hasApiKey: Boolean(effective.dtdcApiKey),
      apiKeyMasked: effective.dtdcApiKey ? maskSecret(effective.dtdcApiKey) : '',
    },
    vrl: {
      enabled: Boolean(raw?.vrl?.enabled),
      customerCode: String(raw?.vrl?.customerCode ?? ''),
      branchCode: String(raw?.vrl?.branchCode ?? ''),
      hasApiKey: Boolean(effective.vrlApiKey),
      apiKeyMasked: effective.vrlApiKey ? maskSecret(effective.vrlApiKey) : '',
    },
    delhivery: {
      enabled: Boolean(raw?.delhivery?.enabled),
      clientName: String(raw?.delhivery?.clientName ?? ''),
      warehouseName: String(
        raw?.delhivery?.warehouseName ?? DEFAULT_SHIPPING_INTEGRATIONS.delhivery.warehouseName
      ),
      hasApiToken: Boolean(effective.delhiveryApiToken),
      apiTokenMasked: effective.delhiveryApiToken ? maskSecret(effective.delhiveryApiToken) : '',
    },
    bluedart: {
      enabled: raw?.bluedart?.enabled ?? true,
      loginId: String(raw?.bluedart?.loginId ?? ''),
      customerCode: String(raw?.bluedart?.customerCode ?? ''),
      areaCode: String(raw?.bluedart?.areaCode ?? 'SXR'),
      hasLicenceKey: Boolean(effective.bluedartLicenceKey),
      licenceKeyMasked: effective.bluedartLicenceKey
        ? maskSecret(effective.bluedartLicenceKey)
        : '',
    },
    indiapost: {
      enabled: Boolean(raw?.indiapost?.enabled),
      customerId: String(raw?.indiapost?.customerId ?? ''),
      contractNumber: String(raw?.indiapost?.contractNumber ?? ''),
    },
    customCouriers,
  };
}

export function getPublicShippingPartners(shippingIntegrations) {
  const list = [];
  if (shippingIntegrations?.shiprocket?.enabled) list.push('Shiprocket');
  if (shippingIntegrations?.dtdc?.enabled) list.push('DTDC Courier');
  if (shippingIntegrations?.vrl?.enabled) list.push('VRL Logistics');
  if (shippingIntegrations?.delhivery?.enabled) list.push('Delhivery');
  if (shippingIntegrations?.bluedart?.enabled) list.push('Blue Dart Express');
  if (shippingIntegrations?.indiapost?.enabled) list.push('India Post Speed Post');
  const customs = Array.isArray(shippingIntegrations?.customCouriers)
    ? shippingIntegrations.customCouriers
    : [];
  for (const c of customs) {
    if (c?.enabled && c?.name && !list.includes(c.name)) {
      list.push(c.name);
    }
  }
  return list.length > 0 ? list : ['Blue Dart Express'];
}

export function getPublicCourierDetails(shippingIntegrations) {
  const out = [];
  if (shippingIntegrations?.shiprocket?.enabled) {
    out.push({
      id: 'shiprocket',
      name: 'Shiprocket',
      code: 'shiprocket',
      coverage: 'Multi-Courier Pan-India Network',
      estimatedDays: '3–5 Business Days',
      codSupported: true,
      trackingUrlTemplate: 'https://shiprocket.co/tracking/{awb}',
    });
  }
  if (shippingIntegrations?.dtdc?.enabled) {
    out.push({
      id: 'dtdc',
      name: 'DTDC Courier',
      code: 'dtdc',
      coverage: 'Pan-India Air & Surface',
      estimatedDays: '3–5 Business Days',
      codSupported: true,
      trackingUrlTemplate: 'https://www.dtdc.in/tracking.asp?strCnno={awb}',
    });
  }
  if (shippingIntegrations?.vrl?.enabled) {
    out.push({
      id: 'vrl',
      name: 'VRL Logistics',
      code: 'vrl',
      coverage: 'Surface Cargo & Bulk India',
      estimatedDays: '4–7 Business Days',
      codSupported: true,
    });
  }
  if (shippingIntegrations?.delhivery?.enabled) {
    out.push({
      id: 'delhivery',
      name: 'Delhivery',
      code: 'delhivery',
      coverage: 'D2C Express Across 18,500+ Pincodes',
      estimatedDays: '3–5 Business Days',
      codSupported: true,
      trackingUrlTemplate: 'https://www.delhivery.com/track/package/{awb}',
    });
  }
  if (shippingIntegrations?.bluedart?.enabled) {
    out.push({
      id: 'bluedart',
      name: 'Blue Dart Express',
      code: 'bluedart',
      coverage: 'Priority Air Dispatch from Srinagar',
      estimatedDays: '2–4 Business Days',
      codSupported: true,
      trackingUrlTemplate: 'https://www.bluedart.com/tracking?trackFor=0&trackNo={awb}',
    });
  }
  if (shippingIntegrations?.indiapost?.enabled) {
    out.push({
      id: 'indiapost',
      name: 'India Post Speed Post',
      code: 'indiapost',
      coverage: 'All Indian & Rural PIN Codes',
      estimatedDays: '5–8 Business Days',
      codSupported: true,
      trackingUrlTemplate: 'https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx',
    });
  }
  const customs = Array.isArray(shippingIntegrations?.customCouriers)
    ? shippingIntegrations.customCouriers
    : [];
  for (const c of customs) {
    if (!c?.enabled || !c?.name) continue;
    out.push({
      id: c.id,
      name: c.name,
      code: c.code || 'custom',
      coverage: c.coverage || 'Pan-India',
      estimatedDays: c.estimatedDays || '3–5 Business Days',
      codSupported: c.codSupported !== false,
      trackingUrlTemplate: c.trackingUrlTemplate || undefined,
    });
  }
  return out;
}

export function getSiteSettings() {
  const row = db.prepare("SELECT value FROM site_settings WHERE key = 'main'").get();
  const parsed = safeJson(row?.value, {
    brandName: 'Kashmir Ayurveda',
    tagline: 'Tradition • Purity • Trust',
    announcementText: '',
    announcementEnabled: true,
    address: 'Gundbal, Pampore, Pulwama, Jammu & Kashmir, India – 191103',
    phone: '+91 9055369177',
    whatsappNumber: '919419011223',
    supportEmail: 'care@kashmirayurveda.in',
    gstin: '01BWKPJ3264J1ZL',
    defaultShippingCharge: 79,
    freeShippingThreshold: 1499,
    defaultShippingPartner: 'Blue Dart Express',
    gstRatePercent: 12,
    heroEyebrow: 'Gundbal, Pampore',
    storyTitle: 'Rooted in Pampore',
    storySubtitle: '',
    storyBody: '',
    storyImageUrl: '/src/assets/images/story_pampore_valley_1795009090173.jpg',
    whyChooseItems: [],
    instagramHandle: '@kashmirayurveda.in',
    seoTitle: 'Kashmir Ayurveda',
    seoDescription: '',
    googleAnalyticsId: '',
    metaPixelId: '',
    googleSearchConsoleTag: '',
  });
  return {
    ...parsed,
    notificationSettings: mergeNotificationSettings(parsed.notificationSettings),
    paymentIntegrations: mergePaymentSettings(parsed.paymentIntegrations),
    shippingIntegrations: mergeShippingIntegrations(parsed.shippingIntegrations),
  };
}

export function getPublicSiteSettings() {
  const settings = getSiteSettings();
  const {
    notificationSettings: _omittedNotif,
    paymentIntegrations,
    shippingIntegrations,
    ...publicOnly
  } = settings;
  const effectivePay = getEffectivePaymentCredentials();
  return {
    ...publicOnly,
    activeShippingPartners: getPublicShippingPartners(shippingIntegrations),
    activeCourierDetails: getPublicCourierDetails(shippingIntegrations),
    publicPaymentConfig: {
      codEnabled: effectivePay.codEnabled,
      codLimitEnabled: effectivePay.codLimitEnabled,
      codMinOrderAmount: effectivePay.codMinOrderAmount,
      codMaxOrderAmount: effectivePay.codMaxOrderAmount,
      razorpayReady: effectivePay.razorpayReady,
      razorpayMode: effectivePay.razorpayMode,
      upiEnabled: effectivePay.upiEnabled,
      cardEnabled: effectivePay.cardEnabled,
      netbankingEnabled: effectivePay.netbankingEnabled,
      walletEnabled: effectivePay.walletEnabled,
      cashfreeEnabled: Boolean(paymentIntegrations?.cashfree?.enabled),
      phonepeEnabled: Boolean(paymentIntegrations?.phonepe?.enabled),
      paytmEnabled: Boolean(paymentIntegrations?.paytm?.enabled),
      activeGateways: buildActivePublicGateways(effectivePay, paymentIntegrations),
    },
  };
}

export function isNotifiableEventKey(status) {
  return ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(
    status
  );
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
