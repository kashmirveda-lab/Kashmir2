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
    placement: String(row.placement) || 'hero',
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order ?? 0),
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
  };
}

export function getPublicSiteSettings() {
  const settings = getSiteSettings();
  const { notificationSettings: _omitted, ...publicOnly } = settings;
  return publicOnly;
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
