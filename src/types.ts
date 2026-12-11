export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  seoTitle: string;
  seoDescription: string;
  productCount?: number;
}

export interface ProductVariant {
  label: string;
  weight: string;
  mrp: number;
  sellingPrice: number;
  sku: string;
  stock: number;
}

export interface ProductSpecification {
  key: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  mrp: number;
  sellingPrice: number;
  discountPercent: number;
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  weight: string;
  variants: ProductVariant[];
  images: string[];
  videos?: string[];
  ingredients: string;
  usageInstructions: string;
  benefits?: string[];
  specifications: ProductSpecification[];
  ratingAvg: number;
  reviewCount: number;
  seoTitle: string;
  seoDescription: string;
  relatedIds: string[];
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isSpecialOffer: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  referralCode: string;
  referredBy?: string | null;
  createdAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  variantLabel: string;
  sku: string;
  mrp: number;
  price: number;
  quantity: number;
  maxStock: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  variantLabel: string;
  price: number;
  quantity: number;
  image: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentMethod =
  | 'razorpay'
  | 'upi'
  | 'card'
  | 'netbanking'
  | 'cod'
  | 'cashfree'
  | 'phonepe'
  | 'paytm'
  | (string & {});
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'refunded';

export interface Order {
  id: string;
  orderNumber: string;
  invoiceNumber?: string | null;
  invoiceGeneratedAt?: string | null;
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string | null;
  shippingCharge: number;
  gstAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  orderStatus: OrderStatus;
  trackingNumber?: string | null;
  shippingPartner?: string | null;
  returnReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingCheckpoint {
  id: string;
  stage: string;
  title: string;
  location: string;
  detail: string;
  timestamp: string;
  completed: boolean;
  current: boolean;
}

export interface OrderTrackingInfo {
  orderNumber: string;
  courierPartner: string;
  trackingNumber: string;
  currentLocation: string;
  estimatedDelivery: string;
  progressPercent: number;
  lastSyncedAt: string;
  providerCode?: string;
  carrierStatus?: string;
  liveProviderSynced?: boolean;
  providerMessage?: string;
  trackingUrl?: string;
  checkpoints: TrackingCheckpoint[];
}

export interface Review {
  id: string;
  productId: string;
  productName?: string;
  userId?: string | null;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
  videoUrl?: string;
  placement: 'hero' | 'offer' | 'promo';
  isActive: boolean;
  sortOrder: number;
}

export interface StorefrontVideo {
  id: string;
  title: string;
  region: string;
  caption: string;
  videoUrl: string;
  posterUrl: string;
  placement: 'hero' | 'gallery' | 'spotlight';
  productLabel: string;
  productLink: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
}

export interface WholesaleEnquiry {
  id: string;
  enquiryType: 'wholesale' | 'bulk' | 'quotation' | 'distributor' | 'private_label';
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  requiredProducts: string;
  requiredQuantity: string;
  message: string;
  status: 'new' | 'reviewed' | 'quoted' | 'closed';
  adminNotes: string;
  createdAt: string;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'closed';
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  author: string;
  publishedAt: string;
  isPublished: boolean;
}

export interface PincodeRule {
  pincodePrefix: string;
  regionName: string;
  serviceable: boolean;
  codAvailable: boolean;
  estimatedDays: string;
  shippingCharge: number;
}

export type NotifiableOrderEvent =
  | 'placed'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface NotificationEventPreference {
  email: boolean;
  whatsapp: boolean;
}

export interface NotificationSettings {
  emailEnabled: boolean;
  whatsappEnabled: boolean;
  webhookEnabled: boolean;
  notificationFromEmail: string;
  notificationReplyTo: string;
  whatsappPhoneNumberId: string;
  whatsappSenderPhone: string;
  webhookUrl: string;
  hasResendApiKey?: boolean;
  resendApiKeyMasked?: string;
  hasWhatsappAccessToken?: boolean;
  whatsappAccessTokenMasked?: string;
  resendApiKey?: string;
  whatsappAccessToken?: string;
  clearResendApiKey?: boolean;
  clearWhatsappAccessToken?: boolean;
  events: Record<NotifiableOrderEvent, NotificationEventPreference>;
}

export interface CustomPaymentGateway {
  id: string;
  name: string;
  providerCode: string;
  mode: 'test' | 'live';
  enabled: boolean;
  isDefault?: boolean;
  publicKey: string;
  description?: string;
  checkoutUrl?: string;
  supportsUpi?: boolean;
  supportsCard?: boolean;
  supportsNetbanking?: boolean;
  supportsWallet?: boolean;
  hasSecretKey?: boolean;
  secretKeyMasked?: string;
  secretKey?: string;
  clearSecretKey?: boolean;
  hasWebhookSecret?: boolean;
  webhookSecretMasked?: string;
  webhookSecret?: string;
  clearWebhookSecret?: boolean;
}

export interface CustomCourierPartner {
  id: string;
  name: string;
  code: string;
  coverage: string;
  specialty?: string;
  trackingUrlTemplate?: string;
  estimatedDays?: string;
  codSupported: boolean;
  enabled: boolean;
  hasApiKey?: boolean;
  apiKeyMasked?: string;
  apiKey?: string;
  clearApiKey?: boolean;
}

export interface PublicPaymentGatewayOption {
  id: string;
  name: string;
  providerCode: string;
  mode: 'test' | 'live';
  description: string;
  isDefault: boolean;
  kind: 'razorpay' | 'builtin' | 'custom';
  methods: string[];
  checkoutUrl?: string;
}

export interface PublicCourierPartnerDetail {
  id: string;
  name: string;
  code: string;
  coverage: string;
  estimatedDays: string;
  codSupported: boolean;
  trackingUrlTemplate?: string;
}

export interface PaymentIntegrationsSettings {
  codEnabled: boolean;
  codLimitEnabled: boolean;
  codMinOrderAmount: number;
  codMaxOrderAmount: number;
  razorpay: {
    enabled: boolean;
    mode: 'test' | 'live';
    keyId: string;
    hasKeySecret?: boolean;
    keySecretMasked?: string;
    keySecret?: string;
    clearKeySecret?: boolean;
    hasWebhookSecret?: boolean;
    webhookSecretMasked?: string;
    webhookSecret?: string;
    clearWebhookSecret?: boolean;
    upiEnabled: boolean;
    cardEnabled: boolean;
    netbankingEnabled: boolean;
    walletEnabled: boolean;
  };
  cashfree: {
    enabled: boolean;
    mode: 'sandbox' | 'production';
    appId: string;
    hasSecretKey?: boolean;
    secretKeyMasked?: string;
    secretKey?: string;
    clearSecretKey?: boolean;
  };
  phonepe: {
    enabled: boolean;
    merchantId: string;
    saltIndex: string;
    hasSaltKey?: boolean;
    saltKeyMasked?: string;
    saltKey?: string;
    clearSaltKey?: boolean;
  };
  paytm: {
    enabled: boolean;
    merchantId: string;
    website: string;
    hasMerchantKey?: boolean;
    merchantKeyMasked?: string;
    merchantKey?: string;
    clearMerchantKey?: boolean;
  };
  customGateways?: CustomPaymentGateway[];
}

export interface ShippingIntegrationsSettings {
  shiprocket: {
    enabled: boolean;
    apiEmail: string;
    pickupLocation: string;
    channelId: string;
    hasPassword?: boolean;
    passwordMasked?: string;
    apiPassword?: string;
    clearPassword?: boolean;
    hasToken?: boolean;
    tokenMasked?: string;
    apiToken?: string;
    clearToken?: boolean;
  };
  dtdc: {
    enabled: boolean;
    customerCode: string;
    serviceType: string;
    hasApiKey?: boolean;
    apiKeyMasked?: string;
    apiKey?: string;
    clearApiKey?: boolean;
  };
  vrl: {
    enabled: boolean;
    customerCode: string;
    branchCode: string;
    hasApiKey?: boolean;
    apiKeyMasked?: string;
    apiKey?: string;
    clearApiKey?: boolean;
  };
  delhivery: {
    enabled: boolean;
    clientName: string;
    warehouseName: string;
    hasApiToken?: boolean;
    apiTokenMasked?: string;
    apiToken?: string;
    clearApiToken?: boolean;
  };
  bluedart: {
    enabled: boolean;
    loginId: string;
    customerCode: string;
    areaCode: string;
    hasLicenceKey?: boolean;
    licenceKeyMasked?: string;
    licenceKey?: string;
    clearLicenceKey?: boolean;
  };
  indiapost: {
    enabled: boolean;
    customerId: string;
    contractNumber: string;
  };
  customCouriers?: CustomCourierPartner[];
}

export interface PublicPaymentConfigSummary {
  codEnabled: boolean;
  codLimitEnabled: boolean;
  codMinOrderAmount: number;
  codMaxOrderAmount: number;
  razorpayReady: boolean;
  razorpayMode: 'test' | 'live';
  upiEnabled: boolean;
  cardEnabled: boolean;
  netbankingEnabled: boolean;
  walletEnabled: boolean;
  cashfreeEnabled: boolean;
  phonepeEnabled: boolean;
  paytmEnabled: boolean;
  activeGateways?: PublicPaymentGatewayOption[];
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  announcementText: string;
  announcementEnabled: boolean;
  address: string;
  phone: string;
  whatsappNumber: string;
  supportEmail: string;
  gstin: string;
  defaultShippingCharge: number;
  freeShippingThreshold: number;
  defaultShippingPartner: string;
  gstRatePercent: number;
  heroEyebrow: string;
  storyTitle: string;
  storySubtitle: string;
  storyBody: string;
  storyImageUrl: string;
  whyChooseItems: { title: string; detail: string }[];
  instagramHandle: string;
  seoTitle: string;
  seoDescription: string;
  googleAnalyticsId: string;
  metaPixelId: string;
  googleSearchConsoleTag: string;
  notificationSettings?: NotificationSettings;
  paymentIntegrations?: PaymentIntegrationsSettings;
  shippingIntegrations?: ShippingIntegrationsSettings;
  activeShippingPartners?: string[];
  activeCourierDetails?: PublicCourierPartnerDetail[];
  publicPaymentConfig?: PublicPaymentConfigSummary;
}

export interface AdminDashboardData {
  kpis: {
    totalSales: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    pendingOrders: number;
    lowStockCount: number;
  };
  salesByDay: { date: string; revenue: number; orders: number }[];
  salesByCategory: { category: string; revenue: number }[];
  lowStockProducts: Product[];
  recentOrders: Order[];
}

export interface NotificationLog {
  id: string;
  orderId: string;
  orderNumber: string;
  previousStatus: string;
  newStatus: string;
  channel: 'email' | 'whatsapp' | 'webhook';
  recipient: string;
  status: 'sent' | 'manual_ready' | 'failed';
  detail: string;
  messagePreview: string;
  actionUrl: string;
  createdAt: string;
}

