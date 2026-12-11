import type {
  Address,
  AdminDashboardData,
  Banner,
  BlogPost,
  Category,
  ContactEnquiry,
  Coupon,
  NotificationLog,
  Order,
  OrderTrackingInfo,
  PincodeRule,
  Product,
  PublicPaymentGatewayOption,
  Review,
  ShippingAddress,
  SiteSettings,
  StorefrontVideo,
  User,
  WholesaleEnquiry,
} from '../types';
import { auth } from '../firebase';
import {
  addAddressInFirestore,
  createOrderInFirestore,
  deleteAddressInFirestore,
  deleteCategoryInFirestore,
  deleteProductInFirestore,
  deleteReviewInFirestore,
  fetchAddressesFromFirestore,
  fetchAdminOrdersFromFirestore,
  fetchAllAdminCategoriesFromFirestore,
  fetchAllAdminProductsFromFirestore,
  fetchFirestoreCatalogOverrides,
  fetchFirestoreReviewsForProduct,
  fetchMyOrdersFromFirestore,
  fetchOrderTrackingFromFirestore,
  fetchWishlistIdsFromFirestore,
  isBootstrappedAdmin,
  saveCategoryInFirestore,
  saveProductInFirestore,
  submitContactInFirestore,
  submitReviewInFirestore,
  submitWholesaleInFirestore,
  subscribeNewsletterInFirestore,
  syncCatalogToFirestore,
  toggleWishlistInFirestore,
  updateOrderInFirestore,
  updateReviewInFirestore,
} from './firestoreStore';
import { resolveAutoFestivalCoupon } from './kashmirSeasonsAndFestivals';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function buildWhatsAppLink(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '') || '919419011223';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function mergeAdminOrders(expressOrders: Order[], firestoreOrders: Order[]): Order[] {
  const byNumber = new Map<string, Order>();
  for (const ord of [...expressOrders, ...firestoreOrders]) {
    const key = (ord.orderNumber || ord.id).toUpperCase();
    const existing = byNumber.get(key);
    if (!existing) {
      byNumber.set(key, ord);
      continue;
    }
    const existingTime = new Date(existing.updatedAt || existing.createdAt).getTime();
    const nextTime = new Date(ord.updatedAt || ord.createdAt).getTime();
    if (nextTime >= existingTime) {
      byNumber.set(key, {
        ...existing,
        ...ord,
        items: ord.items.length > 0 ? ord.items : existing.items,
      });
    }
  }
  return Array.from(byNumber.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`API unavailable (${res.status})`);
  }
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function isBackendUnavailableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('API unavailable') ||
    msg.includes('Failed to fetch') ||
    msg.includes('NetworkError') ||
    msg.includes('Request failed (404)') ||
    msg.includes('Request failed (502)') ||
    msg.includes('Request failed (503)')
  );
}

const STATIC_GOOGLE_SIGNIN_MSG =
  'Please sign in with Google first to save your order or request.';

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'Kashmir Ayurveda',
  tagline: 'Pure Himalayan Saffron, Shilajit & Wild Botanicals',
  announcementText: 'GI-Tagged Pampore Saffron · Free Pan-India Shipping above ₹999',
  announcementEnabled: true,
  address: 'Gundbal, Pampore, District Pulwama, Jammu & Kashmir 191103',
  phone: '+91 9055369177',
  whatsappNumber: '+91 9055369177',
  supportEmail: 'kashmirveda@gmail.com',
  gstin: '01BWKPJ3264J1ZL',
  defaultShippingCharge: 79,
  freeShippingThreshold: 999,
  defaultShippingPartner: 'Blue Dart Express',
  gstRatePercent: 12,
  heroEyebrow: 'Direct From Gundbal, Pampore · Est. Heritage Harvest',
  storyTitle: 'Rooted in the Karewa Terraces of Pampore',
  storySubtitle: 'Small-batch Himalayan formulations harvested at peak potency.',
  storyBody:
    'Every batch is sourced directly from Pampore growers, Ladakh sea buckthorn harvesters, and high-altitude forest apiaries.',
  storyImageUrl: '/src/assets/images/story_pampore_valley_1795009090173.jpg',
  whyChooseItems: [],
  instagramHandle: '@kashmirayurveda.in',
  seoTitle: 'Kashmir Ayurveda | Pure Himalayan Saffron & Wellness',
  seoDescription:
    'Shop GI-tagged Kashmiri Mongra saffron, Himalayan Shilajit resin, raw Sulai honey, and wild botanical wellness.',
  googleAnalyticsId: '',
  metaPixelId: '',
  googleSearchConsoleTag: '',
};

function mergeCatalogCategories(
  expressCats: Category[],
  fsCats: Category[] | null | undefined
): Category[] {
  const byId = new Map<string, Category>();
  for (const c of expressCats) {
    byId.set(c.id, c);
  }
  for (const c of fsCats || []) {
    if (!byId.has(c.id)) {
      byId.set(c.id, c);
    }
  }
  return Array.from(byId.values()).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

function mergeCatalogProducts(
  expressProds: Product[],
  fsProds: Product[] | null | undefined,
  categories: Category[] = []
): Product[] {
  const catById = new Map(categories.map((c) => [c.id, c]));
  const byId = new Map<string, Product>();
  for (const p of expressProds) {
    byId.set(p.id, p);
  }
  for (const p of fsProds || []) {
    if (!byId.has(p.id)) {
      const cat = catById.get(p.categoryId);
      byId.set(p.id, {
        ...p,
        categoryName: p.categoryName || cat?.name,
        categorySlug: p.categorySlug || cat?.slug,
      });
    }
  }
  return Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function filterAndSortProducts(
  products: Product[],
  params: Record<string, string>
): Product[] {
  let filtered = [...products].filter((p) => p.isActive !== false);
  if (params.category && params.category !== 'all') {
    filtered = filtered.filter(
      (p) => p.categorySlug === params.category || p.categoryId === params.category
    );
  }
  if (params.search?.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.ingredients.toLowerCase().includes(q) ||
        (p.categoryName || '').toLowerCase().includes(q)
    );
  }
  if (params.minPrice && !Number.isNaN(Number(params.minPrice))) {
    const min = Number(params.minPrice);
    filtered = filtered.filter((p) => p.sellingPrice >= min);
  }
  if (params.maxPrice && !Number.isNaN(Number(params.maxPrice))) {
    const max = Number(params.maxPrice);
    filtered = filtered.filter((p) => p.sellingPrice <= max);
  }
  if (params.tag === 'featured') filtered = filtered.filter((p) => p.isFeatured);
  if (params.tag === 'bestseller') filtered = filtered.filter((p) => p.isBestSeller);
  if (params.tag === 'new') filtered = filtered.filter((p) => p.isNewArrival);
  if (params.tag === 'offer') filtered = filtered.filter((p) => p.isSpecialOffer);

  if (params.sort === 'price_asc') {
    filtered.sort((a, b) => a.sellingPrice - b.sellingPrice);
  } else if (params.sort === 'price_desc') {
    filtered.sort((a, b) => b.sellingPrice - a.sellingPrice);
  } else if (params.sort === 'rating') {
    filtered.sort((a, b) => b.ratingAvg - a.ratingAvg);
  } else if (params.sort === 'newest') {
    filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } else {
    filtered.sort(
      (a, b) =>
        Number(b.isBestSeller) - Number(a.isBestSeller) ||
        b.createdAt.localeCompare(a.createdAt)
    );
  }
  return filtered;
}

async function compressImageForCloudFallback(dataUrl: string): Promise<string> {
  if (dataUrl.length <= 160000) return dataUrl;
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Image compression context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const webp = canvas.toDataURL('image/webp', 0.8);
      if (webp.length <= 180000) {
        resolve(webp);
        return;
      }
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => reject(new Error('Could not process uploaded image'));
    img.src = dataUrl;
  });
}

async function getFallbackCatalog() {
  const overrides = await fetchFirestoreCatalogOverrides().catch(() => ({
    categories: null,
    products: null,
    reviews: null,
    settings: null,
  }));
  const categories = overrides.categories ?? [];
  const products = overrides.products ?? [];
  const reviews = overrides.reviews ?? [];
  const settings: SiteSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...(overrides.settings || {}),
  };
  return {
    settings,
    categories,
    banners: [] as Banner[],
    products,
    reviews,
    blogs: [] as BlogPost[],
    videos: [] as StorefrontVideo[],
  };
}

export const api = {
  // Storefront
  getStorefront: async () => {
    const [expressRes, fsOverrides] = await Promise.allSettled([
      request<{
        settings: SiteSettings;
        categories: Category[];
        banners: Banner[];
        products: Product[];
        reviews: Review[];
        blogs: BlogPost[];
        videos?: StorefrontVideo[];
      }>('/api/storefront'),
      fetchFirestoreCatalogOverrides(),
    ]);

    if (expressRes.status === 'fulfilled') {
      const data = expressRes.value;
      const fs = fsOverrides.status === 'fulfilled' ? fsOverrides.value : null;
      const mergedCategories = mergeCatalogCategories(data.categories, fs?.categories);
      const mergedProducts = mergeCatalogProducts(data.products, fs?.products, mergedCategories);
      return {
        ...data,
        categories: mergedCategories,
        products: mergedProducts,
      };
    }

    return getFallbackCatalog();
  },

  getProducts: async (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    const [expressRes, fsOverrides] = await Promise.allSettled([
      request<{ products: Product[] }>(`/api/products${qs ? `?${qs}` : ''}`),
      fetchFirestoreCatalogOverrides(),
    ]);

    if (expressRes.status === 'fulfilled') {
      const fs = fsOverrides.status === 'fulfilled' ? fsOverrides.value : null;
      const fsOnlyFiltered =
        fs?.products && fs.products.length > 0
          ? filterAndSortProducts(
              fs.products.filter((fp) => !expressRes.value.products.some((ep) => ep.id === fp.id)),
              params
            )
          : [];
      return {
        products:
          fsOnlyFiltered.length > 0
            ? [...fsOnlyFiltered, ...expressRes.value.products]
            : expressRes.value.products,
      };
    }

    const { products } = await getFallbackCatalog();
    return { products: filterAndSortProducts(products, params) };
  },

  getProductBySlug: async (slug: string) => {
    try {
      const expressRes = await request<{
        product: Product;
        reviews: Review[];
        relatedProducts: Product[];
      }>(`/api/products/${encodeURIComponent(slug)}`);

      const fsReviews = await fetchFirestoreReviewsForProduct(expressRes.product.id).catch(
        () => [] as Review[]
      );
      if (fsReviews.length === 0) {
        return expressRes;
      }

      const seenIds = new Set(fsReviews.map((r) => r.id));
      const seenKeys = new Set(
        fsReviews.map(
          (r) =>
            `${r.customerName.trim().toLowerCase()}::${r.title.trim().toLowerCase()}::${r.comment
              .trim()
              .slice(0, 60)
              .toLowerCase()}`
        )
      );

      const merged = [
        ...fsReviews,
        ...expressRes.reviews.filter((r) => {
          const sig = `${r.customerName.trim().toLowerCase()}::${r.title
            .trim()
            .toLowerCase()}::${r.comment.trim().slice(0, 60).toLowerCase()}`;
          return !seenIds.has(r.id) && !seenKeys.has(sig);
        }),
      ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      const ratingAvg =
        merged.length > 0
          ? Number((merged.reduce((s, r) => s + r.rating, 0) / merged.length).toFixed(1))
          : expressRes.product.ratingAvg;

      return {
        product: { ...expressRes.product, ratingAvg, reviewCount: merged.length },
        reviews: merged,
        relatedProducts: expressRes.relatedProducts,
      };
    } catch {
      const { products } = await getFallbackCatalog();
      const product = products.find((p) => p.slug === slug || p.id === slug);
      if (!product) {
        throw new Error('Product not found');
      }
      const fsReviews = (await fetchFirestoreReviewsForProduct(product.id).catch(() => [])).sort(
        (a, b) => b.createdAt.localeCompare(a.createdAt)
      );
      const relatedProducts = products
        .filter((p) => p.id !== product.id && (product.relatedIds.includes(p.id) || p.categoryId === product.categoryId))
        .slice(0, 4);
      const ratingAvg =
        fsReviews.length > 0
          ? Number((fsReviews.reduce((s, r) => s + r.rating, 0) / fsReviews.length).toFixed(1))
          : product.ratingAvg;
      return {
        product: { ...product, ratingAvg, reviewCount: fsReviews.length },
        reviews: fsReviews,
        relatedProducts,
      };
    }
  },

  submitReview: async (
    productId: string,
    payload: { customerName: string; rating: number; title: string; comment: string }
  ) => {
    if (auth.currentUser) {
      const review = await submitReviewInFirestore(productId, payload);
      const current = await fetchFirestoreReviewsForProduct(productId).catch(() => [review]);
      const avg =
        current.length > 0
          ? Number((current.reduce((sum, r) => sum + r.rating, 0) / current.length).toFixed(1))
          : review.rating;
      // Best-effort sync to Express backend if running
      request('/api/products/' + encodeURIComponent(productId) + '/reviews', {
        method: 'POST',
        body: JSON.stringify(payload),
      }).catch(() => {});
      return { review, ratingAvg: avg, reviewCount: current.length };
    }

    try {
      return await request<{ review: Review; ratingAvg?: number; reviewCount?: number }>(
        `/api/products/${encodeURIComponent(productId)}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      }
      throw err;
    }
  },

  updateReview: async (
    reviewId: string,
    payload: { rating: number; title: string; comment: string }
  ) => {
    if (auth.currentUser) {
      return updateReviewInFirestore(reviewId, payload);
    }
    try {
      return await request<{ rating: number; title: string; comment: string }>(
        `/api/reviews/${encodeURIComponent(reviewId)}`,
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        }
      );
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      }
      throw err;
    }
  },

  deleteReview: async (reviewId: string) => {
    if (auth.currentUser) {
      await deleteReviewInFirestore(reviewId);
      return { ok: true };
    }
    try {
      return await request<{ ok: boolean }>(`/api/reviews/${encodeURIComponent(reviewId)}`, {
        method: 'DELETE',
      });
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      }
      throw err;
    }
  },

  validateCoupon: async (code: string, subtotal: number) => {
    try {
      return await request<{ coupon: Coupon; discountAmount: number }>('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal }),
      });
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const fallback = resolveAutoFestivalCoupon(code, subtotal, new Date());
      if (fallback?.found) {
        if (!fallback.valid || !fallback.coupon) {
          throw new Error(fallback.error || 'Coupon requirements not met.');
        }
        return {
          coupon: fallback.coupon,
          discountAmount: fallback.discountAmount ?? 0,
        };
      }
      throw new Error('Invalid or inactive coupon code.');
    }
  },

  checkPincode: async (code: string) => {
    try {
      return await request<{
        pincode: string;
        serviceable: boolean;
        codAvailable: boolean;
        regionName: string;
        estimatedDays: string;
        shippingCharge: number;
        freeShippingThreshold: number;
        shippingPartner: string;
      }>(`/api/pincode/${encodeURIComponent(code)}`);
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const cleaned = code.replace(/\D/g, '');
      if (cleaned.length !== 6) {
        throw new Error('Please enter a valid 6-digit Indian pincode.');
      }
      return {
        pincode: cleaned,
        serviceable: true,
        codAvailable: true,
        regionName: 'Pan-India Express Zone',
        estimatedDays: '4–6 Business Days',
        shippingCharge: DEFAULT_SITE_SETTINGS.defaultShippingCharge,
        freeShippingThreshold: DEFAULT_SITE_SETTINGS.freeShippingThreshold,
        shippingPartner: DEFAULT_SITE_SETTINGS.defaultShippingPartner,
      };
    }
  },

  trackAbandonedCart: async (payload: {
    sessionId: string;
    email?: string;
    phone?: string;
    items: unknown[];
    subtotal: number;
  }) => {
    try {
      return await request<{ ok: boolean }>('/api/cart/abandoned', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      return { ok: true };
    }
  },

  // Auth & Account
  me: async () => {
    try {
      return await request<{ user: User | null }>('/api/auth/me');
    } catch {
      return { user: null };
    }
  },

  login: (payload: { email: string; password: string; adminOnly?: boolean }) =>
    request<{ user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  register: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    referredBy?: string;
  }) =>
    request<{ user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: async () => {
    try {
      return await request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
    } catch {
      return { ok: true };
    }
  },

  updateProfile: (payload: {
    name?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
  }) =>
    request<{ user: User }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getAddresses: async () => {
    if (auth.currentUser) {
      const addresses = await fetchAddressesFromFirestore(auth.currentUser.uid);
      return { addresses };
    }
    try {
      return await request<{ addresses: Address[] }>('/api/account/addresses');
    } catch (err) {
      if (isBackendUnavailableError(err)) return { addresses: [] };
      throw err;
    }
  },

  addAddress: async (payload: Omit<Address, 'id' | 'userId'>) => {
    if (auth.currentUser) {
      const address = await addAddressInFirestore(auth.currentUser.uid, payload);
      return { address };
    }
    try {
      return await request<{ address: Address }>('/api/account/addresses', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (isBackendUnavailableError(err)) throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      throw err;
    }
  },

  deleteAddress: async (id: string) => {
    if (auth.currentUser) {
      await deleteAddressInFirestore(auth.currentUser.uid, id);
      return { ok: true };
    }
    try {
      return await request<{ ok: boolean }>(`/api/account/addresses/${id}`, { method: 'DELETE' });
    } catch (err) {
      if (isBackendUnavailableError(err)) throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      throw err;
    }
  },

  getMyOrders: async () => {
    if (auth.currentUser) {
      const orders = await fetchMyOrdersFromFirestore(auth.currentUser.uid);
      return { orders };
    }
    try {
      return await request<{ orders: Order[] }>('/api/account/orders');
    } catch (err) {
      if (isBackendUnavailableError(err)) return { orders: [] };
      throw err;
    }
  },

  getMyWishlist: async () => {
    if (auth.currentUser) {
      const ids = await fetchWishlistIdsFromFirestore(auth.currentUser.uid);
      const { products } = await getFallbackCatalog();
      return { products: products.filter((p) => ids.includes(p.id)) };
    }
    try {
      return await request<{ products: Product[] }>('/api/account/wishlist');
    } catch (err) {
      if (isBackendUnavailableError(err)) return { products: [] };
      throw err;
    }
  },

  toggleWishlist: async (productId: string) => {
    if (auth.currentUser) {
      const wishlisted = await toggleWishlistInFirestore(auth.currentUser.uid, productId);
      return { wishlisted };
    }
    try {
      return await request<{ wishlisted: boolean }>('/api/account/wishlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
    } catch (err) {
      if (isBackendUnavailableError(err)) throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      throw err;
    }
  },

  // Payments & Orders
  getPaymentConfig: async () => {
    try {
      return await request<{
        razorpayConfigured: boolean;
        razorpayMode?: 'test' | 'live';
        keyId: string | null;
        codEnabled?: boolean;
        codLimitEnabled?: boolean;
        codMinOrderAmount?: number;
        codMaxOrderAmount?: number;
        enabledMethods?: {
          cod: boolean;
          upi: boolean;
          card: boolean;
          netbanking: boolean;
          wallet: boolean;
        };
        activeGateways?: PublicPaymentGatewayOption[];
      }>('/api/payments/config');
    } catch {
      return {
        razorpayConfigured: false,
        razorpayMode: 'test' as const,
        keyId: null,
        codEnabled: true,
        codLimitEnabled: true,
        codMinOrderAmount: 0,
        codMaxOrderAmount: 25000,
        enabledMethods: { cod: true, upi: false, card: false, netbanking: false, wallet: false },
        activeGateways: [] as PublicPaymentGatewayOption[],
      };
    }
  },

  createGatewaySession: (payload: {
    gatewayId: string;
    items: { productId: string; variantLabel: string; quantity: number }[];
    couponCode?: string;
    shippingAddress: ShippingAddress;
  }) =>
    request<{
      gatewayId: string;
      gatewayName: string;
      providerCode: string;
      mode: 'test' | 'live';
      gatewayOrderId: string;
      amount: number;
      currency: string;
      sessionToken: string;
      checkoutUrl?: string | null;
      publicKey?: string | null;
    }>('/api/payments/gateway/create-session', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyGatewayPayment: (payload: {
    sessionToken: string;
    gatewayOrderId: string;
    gatewayTransactionId: string;
    shippingAddress: ShippingAddress;
    items: { productId: string; variantLabel: string; quantity: number }[];
    couponCode?: string;
    sessionId?: string;
  }) =>
    request<{ order: Order }>('/api/payments/gateway/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createRazorpayOrder: (payload: {
    items: { productId: string; variantLabel: string; quantity: number }[];
    couponCode?: string;
    shippingAddress: ShippingAddress;
  }) =>
    request<{ razorpayOrderId: string; amount: number; keyId: string }>(
      '/api/payments/razorpay/create-order',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  verifyRazorpayPayment: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    shippingAddress: ShippingAddress;
    items: { productId: string; variantLabel: string; quantity: number }[];
    couponCode?: string;
    paymentMethod: 'razorpay' | 'upi' | 'card' | 'netbanking';
    sessionId?: string;
  }) =>
    request<{ order: Order }>('/api/payments/razorpay/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  placeCodOrder: async (payload: {
    shippingAddress: ShippingAddress;
    items: { productId: string; variantLabel: string; quantity: number }[];
    couponCode?: string;
    sessionId?: string;
  }) => {
    // Prefer Firebase Firestore when user is authenticated via Google, while respecting live COD limits
    if (auth.currentUser) {
      const [{ products, settings }, payCfg] = await Promise.all([
        getFallbackCatalog(),
        api.getPaymentConfig(),
      ]);
      const lineItems = payload.items.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) throw new Error('Cart item no longer exists.');
        const variant =
          product.variants.find((v) => v.label === item.variantLabel) || product.variants[0];
        return {
          productId: product.id,
          name: product.name,
          sku: variant ? variant.sku : product.sku,
          variantLabel: variant ? variant.label : item.variantLabel,
          price: variant ? variant.sellingPrice : product.sellingPrice,
          quantity: item.quantity,
          image: product.images[0] || '',
        };
      });

      const subtotal = lineItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
      let discountAmount = 0;
      let validCouponCode: string | null = null;
      if (payload.couponCode?.trim()) {
        const couponRes = resolveAutoFestivalCoupon(payload.couponCode.trim(), subtotal, new Date());
        if (couponRes?.found && couponRes.valid && couponRes.coupon) {
          discountAmount = couponRes.discountAmount ?? 0;
          validCouponCode = couponRes.coupon.code;
        }
      }
      const netSubtotal = Math.max(0, subtotal - discountAmount);
      const shippingCharge =
        netSubtotal >= settings.freeShippingThreshold ? 0 : settings.defaultShippingCharge;
      const totalAmount = netSubtotal + shippingCharge;
      const gstAmount = 0;

      const codEnabled = payCfg.codEnabled ?? settings.publicPaymentConfig?.codEnabled ?? true;
      if (!codEnabled) {
        throw new Error('Cash on Delivery (COD) is currently disabled. Please pay online.');
      }
      const codLimitEnabled =
        payCfg.codLimitEnabled ?? settings.publicPaymentConfig?.codLimitEnabled ?? true;
      const codMin =
        payCfg.codMinOrderAmount ?? settings.publicPaymentConfig?.codMinOrderAmount ?? 0;
      const codMax =
        payCfg.codMaxOrderAmount ?? settings.publicPaymentConfig?.codMaxOrderAmount ?? 25000;
      if (codLimitEnabled) {
        if (codMin > 0 && totalAmount < codMin) {
          throw new Error(
            `Cash on Delivery is available on orders of ₹${codMin.toLocaleString('en-IN')} or above.`
          );
        }
        if (codMax > 0 && totalAmount > codMax) {
          throw new Error(
            `Cash on Delivery is available only for orders up to ₹${codMax.toLocaleString('en-IN')}.`
          );
        }
      }

      const order = await createOrderInFirestore({
        shippingAddress: payload.shippingAddress,
        items: lineItems,
        subtotal,
        discountAmount,
        couponCode: validCouponCode,
        shippingCharge,
        gstAmount,
        totalAmount,
        paymentMethod: 'cod',
        shippingPartner: settings.defaultShippingPartner,
      });

      // Mirror best-effort to Express with identical orderId/orderNumber so there are no duplicates
      request('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          paymentMethod: 'cod',
          orderId: order.id,
          orderNumber: order.orderNumber,
        }),
      }).catch(() => {});

      return { order };
    }

    try {
      return await request<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ ...payload, paymentMethod: 'cod' }),
      });
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      }
      throw err;
    }
  },

  trackOrder: async (orderNumber: string) => {
    try {
      return await request<{ order: Order; tracking?: OrderTrackingInfo }>(
        `/api/orders/track/${encodeURIComponent(orderNumber)}`
      );
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const fsResult = await fetchOrderTrackingFromFirestore(orderNumber).catch(() => null);
      if (fsResult) return fsResult;
      throw new Error('Order not found. Check your Kashmir Ayurveda order number.');
    }
  },

  getLiveAccountOrderTracking: async (orderNumber: string) => {
    try {
      return await request<{ order: Order; tracking?: OrderTrackingInfo }>(
        `/api/account/orders/${encodeURIComponent(orderNumber)}/live-tracking`
      );
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      return await api.trackOrder(orderNumber);
    }
  },

  requestReturn: (orderNumber: string, payload: { reason: string; email?: string }) =>
    request<{ order: Order }>(`/api/orders/${encodeURIComponent(orderNumber)}/return`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Enquiries
  submitWholesale: async (payload: Record<string, string>) => {
    if (auth.currentUser) {
      const res = await submitWholesaleInFirestore(payload);
      request('/api/wholesale', { method: 'POST', body: JSON.stringify(payload) }).catch(() => {});
      return res;
    }
    try {
      return await request<{ ok: boolean; id: string }>('/api/wholesale', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (isBackendUnavailableError(err)) throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      throw err;
    }
  },

  submitContact: async (payload: Record<string, string>) => {
    if (auth.currentUser) {
      const res = await submitContactInFirestore(payload);
      request('/api/contact', { method: 'POST', body: JSON.stringify(payload) }).catch(() => {});
      return res;
    }
    try {
      return await request<{ ok: boolean; id: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (err) {
      if (isBackendUnavailableError(err)) throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      throw err;
    }
  },

  subscribeNewsletter: async (email: string) => {
    if (auth.currentUser) {
      const res = await subscribeNewsletterInFirestore(email);
      request('/api/newsletter', { method: 'POST', body: JSON.stringify({ email }) }).catch(() => {});
      return res;
    }
    try {
      return await request<{ ok: boolean; message: string }>('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    } catch (err) {
      if (isBackendUnavailableError(err)) throw new Error(STATIC_GOOGLE_SIGNIN_MSG);
      throw err;
    }
  },

  // Admin
  adminUploadImage: async (fileName: string, dataUrl: string) => {
    try {
      return await request<{ url: string; mediaType?: 'image' | 'video' }>('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ fileName, dataUrl }),
      });
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const compressed = await compressImageForCloudFallback(dataUrl);
      return { url: compressed, mediaType: 'image' as const };
    }
  },
  adminUploadMedia: (fileName: string, dataUrl: string) =>
    request<{ url: string; mediaType?: 'image' | 'video' }>('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ fileName, dataUrl }),
    }),

  adminDashboard: () => request<AdminDashboardData>('/api/admin/dashboard'),

  adminGetProducts: async () => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    const [expressRes, fsRes] = await Promise.allSettled([
      request<{ products: Product[] }>('/api/admin/products'),
      isFsAdmin ? fetchAllAdminProductsFromFirestore() : Promise.resolve([] as Product[]),
    ]);

    const expressProducts = expressRes.status === 'fulfilled' ? expressRes.value.products : [];
    const fsProducts = fsRes.status === 'fulfilled' ? fsRes.value : [];

    if (expressRes.status === 'rejected' && !isFsAdmin) {
      throw expressRes.reason instanceof Error ? expressRes.reason : new Error('Failed to load products');
    }

    if (expressRes.status === 'fulfilled' && fsProducts.length > 0) {
      const expressIds = new Set(expressProducts.map((p) => p.id));
      const missingFromExpress = fsProducts.filter((p) => !expressIds.has(p.id));
      if (missingFromExpress.length > 0) {
        request('/api/admin/products/import', {
          method: 'POST',
          body: JSON.stringify({ products: missingFromExpress }),
        }).catch(() => {});
      }
    }

    return {
      products: mergeCatalogProducts(expressProducts, fsProducts),
    };
  },

  adminCreateProduct: async (payload: Record<string, unknown>) => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    let expressProduct: Product | null = null;
    let expressErr: unknown = null;

    try {
      const res = await request<{ product: Product }>('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      expressProduct = res.product;
    } catch (err) {
      expressErr = err;
    }

    if (isFsAdmin) {
      const fsProduct = await saveProductInFirestore({
        ...(payload as Partial<Product>),
        id: expressProduct?.id || `prod_${Date.now().toString(36)}`,
        slug: expressProduct?.slug || (payload.slug as string | undefined),
        createdAt: expressProduct?.createdAt || new Date().toISOString(),
      });
      return { product: expressProduct || fsProduct };
    }

    if (!expressProduct) {
      throw expressErr instanceof Error ? expressErr : new Error('Failed to create product');
    }
    return { product: expressProduct };
  },

  adminUpdateProduct: async (id: string, payload: Record<string, unknown>) => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    let expressProduct: Product | null = null;
    let expressErr: unknown = null;

    try {
      const res = await request<{ product: Product }>(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      expressProduct = res.product;
    } catch (err) {
      expressErr = err;
    }

    if (isFsAdmin) {
      const fsProduct = await saveProductInFirestore({
        ...(payload as Partial<Product>),
        id,
        slug: expressProduct?.slug || (payload.slug as string | undefined),
        createdAt: expressProduct?.createdAt || (payload.createdAt as string | undefined),
      });
      return { product: expressProduct || fsProduct };
    }

    if (!expressProduct) {
      throw expressErr instanceof Error ? expressErr : new Error('Failed to update product');
    }
    return { product: expressProduct };
  },

  adminDeleteProduct: async (id: string) => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    let expressOk = false;
    let expressErr: unknown = null;

    try {
      await request<{ ok: boolean }>(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      expressOk = true;
    } catch (err) {
      expressErr = err;
    }

    if (isFsAdmin) {
      await deleteProductInFirestore(id);
      return { ok: true };
    }

    if (!expressOk) {
      throw expressErr instanceof Error ? expressErr : new Error('Failed to delete product');
    }
    return { ok: true };
  },

  adminSyncCatalogToCloud: (categories: Category[], products: Product[]) =>
    syncCatalogToFirestore(categories, products),

  adminGetCategories: async () => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    const [expressRes, fsRes] = await Promise.allSettled([
      request<{ categories: Category[] }>('/api/admin/categories'),
      isFsAdmin ? fetchAllAdminCategoriesFromFirestore() : Promise.resolve([] as Category[]),
    ]);
    const expressCats = expressRes.status === 'fulfilled' ? expressRes.value.categories : [];
    const fsCats = fsRes.status === 'fulfilled' ? fsRes.value : [];
    if (expressRes.status === 'rejected' && !isFsAdmin) {
      throw expressRes.reason instanceof Error ? expressRes.reason : new Error('Failed to load categories');
    }
    return { categories: mergeCatalogCategories(expressCats, fsCats) };
  },

  adminCreateCategory: async (payload: Record<string, unknown>) => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    let expressCat: Category | null = null;
    let expressErr: unknown = null;

    try {
      const res = await request<{ category: Category }>('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      expressCat = res.category;
    } catch (err) {
      expressErr = err;
    }

    if (isFsAdmin) {
      const fsCat = await saveCategoryInFirestore({
        ...(payload as Partial<Category>),
        id: expressCat?.id || `cat_${Date.now().toString(36)}`,
        slug: expressCat?.slug || (payload.slug as string | undefined),
      });
      return { category: expressCat || fsCat };
    }

    if (!expressCat) {
      throw expressErr instanceof Error ? expressErr : new Error('Failed to create category');
    }
    return { category: expressCat };
  },

  adminUpdateCategory: async (id: string, payload: Record<string, unknown>) => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    let expressCat: Category | null = null;
    let expressErr: unknown = null;

    try {
      const res = await request<{ category: Category }>(`/api/admin/categories/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      expressCat = res.category;
    } catch (err) {
      expressErr = err;
    }

    if (isFsAdmin) {
      const fsCat = await saveCategoryInFirestore({
        ...(payload as Partial<Category>),
        id,
        slug: expressCat?.slug || (payload.slug as string | undefined),
      });
      return { category: expressCat || fsCat };
    }

    if (!expressCat) {
      throw expressErr instanceof Error ? expressErr : new Error('Failed to update category');
    }
    return { category: expressCat };
  },

  adminDeleteCategory: async (id: string) => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    let expressOk = false;
    let expressErr: unknown = null;

    try {
      await request<{ ok: boolean }>(`/api/admin/categories/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      expressOk = true;
    } catch (err) {
      expressErr = err;
    }

    if (isFsAdmin) {
      await deleteCategoryInFirestore(id);
      return { ok: true };
    }

    if (!expressOk) {
      throw expressErr instanceof Error ? expressErr : new Error('Failed to delete category');
    }
    return { ok: true };
  },

  adminGetOrders: async () => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    let expressOrders: Order[] = [];
    let firestoreOrders: Order[] = [];
    let expressErr: unknown = null;

    const [expressRes, fsRes] = await Promise.allSettled([
      request<{ orders: Order[] }>('/api/admin/orders'),
      isFsAdmin ? fetchAdminOrdersFromFirestore() : Promise.resolve([] as Order[]),
    ]);

    if (expressRes.status === 'fulfilled') {
      expressOrders = expressRes.value.orders || [];
    } else {
      expressErr = expressRes.reason;
    }

    if (fsRes.status === 'fulfilled') {
      firestoreOrders = fsRes.value || [];
    }

    if (expressRes.status === 'rejected' && !isFsAdmin) {
      throw expressErr instanceof Error ? expressErr : new Error('Failed to load orders');
    }

    return { orders: mergeAdminOrders(expressOrders, firestoreOrders) };
  },
  adminAcceptOrder: async (
    order: Order,
    options?: {
      shippingPartner?: string;
      trackingNumber?: string;
    }
  ) => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    let expressResult: { order: Order; notifications: NotificationLog[] } | null = null;
    let expressError: unknown = null;

    try {
      expressResult = await request<{ order: Order; notifications: NotificationLog[] }>(
        `/api/admin/orders/${encodeURIComponent(order.id)}/accept`,
        {
          method: 'POST',
          body: JSON.stringify({
            shippingPartner: options?.shippingPartner ?? order.shippingPartner ?? undefined,
            trackingNumber: options?.trackingNumber ?? order.trackingNumber ?? undefined,
          }),
        }
      );
    } catch (err) {
      expressError = err;
    }

    let updatedFs = false;
    if (isFsAdmin) {
      updatedFs = await updateOrderInFirestore(order.id, order.orderNumber, {
        orderStatus: 'confirmed',
        shippingPartner: options?.shippingPartner ?? order.shippingPartner ?? null,
        trackingNumber: options?.trackingNumber ?? order.trackingNumber ?? null,
      }).catch(() => false);
    }

    if (!expressResult && !updatedFs) {
      throw expressError instanceof Error ? expressError : new Error('Could not accept order');
    }

    const acceptedOrder: Order = expressResult?.order || {
      ...order,
      orderStatus: 'confirmed',
      shippingPartner: options?.shippingPartner ?? order.shippingPartner ?? null,
      trackingNumber: options?.trackingNumber ?? order.trackingNumber ?? null,
      updatedAt: new Date().toISOString(),
    };

    return {
      order: acceptedOrder,
      notifications: expressResult?.notifications || [],
    };
  },
  adminUpdateOrder: async (
    id: string,
    payload: {
      orderNumber?: string;
      orderStatus?: string;
      paymentStatus?: string;
      trackingNumber?: string;
      shippingPartner?: string;
    }
  ) => {
    const isFsAdmin = isBootstrappedAdmin(auth.currentUser);
    let expressResult: { order: Order; notifications: NotificationLog[] } | null = null;
    let expressError: unknown = null;

    try {
      expressResult = await request<{ order: Order; notifications: NotificationLog[] }>(
        `/api/admin/orders/${encodeURIComponent(id)}`,
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        }
      );
    } catch (err) {
      expressError = err;
    }

    const orderNum = expressResult?.order?.orderNumber || payload.orderNumber || '';
    let updatedFs = false;
    if (isFsAdmin && orderNum) {
      updatedFs = await updateOrderInFirestore(id, orderNum, {
        orderStatus: payload.orderStatus as Order['orderStatus'] | undefined,
        paymentStatus: payload.paymentStatus as Order['paymentStatus'] | undefined,
        trackingNumber: payload.trackingNumber,
        shippingPartner: payload.shippingPartner,
      }).catch(() => false);
    }

    if (!expressResult && !updatedFs) {
      throw expressError instanceof Error ? expressError : new Error('Failed to update order');
    }

    return (
      expressResult || {
        order: {
          id,
          orderNumber: orderNum,
          orderStatus: (payload.orderStatus || 'confirmed') as Order['orderStatus'],
          paymentStatus: (payload.paymentStatus || 'pending') as Order['paymentStatus'],
          trackingNumber: payload.trackingNumber ?? null,
          shippingPartner: payload.shippingPartner ?? null,
          updatedAt: new Date().toISOString(),
        } as Order,
        notifications: [],
      }
    );
  },
  adminGetNotifications: (orderId?: string) =>
    request<{
      notifications: NotificationLog[];
      channels?: {
        emailConfigured: boolean;
        whatsappConfigured: boolean;
        webhookConfigured: boolean;
      };
    }>(`/api/admin/notifications${orderId ? `?orderId=${encodeURIComponent(orderId)}` : ''}`),
  adminNotifyOrder: (id: string) =>
    request<{ notifications: NotificationLog[] }>(`/api/admin/orders/${id}/notify`, {
      method: 'POST',
    }),

  adminGetCustomers: () =>
    request<{ customers: (User & { orderCount: number; totalSpent: number })[] }>(
      '/api/admin/customers'
    ),

  adminGetCoupons: () => request<{ coupons: Coupon[] }>('/api/admin/coupons'),
  adminCreateCoupon: (payload: Record<string, unknown>) =>
    request<{ coupon: Coupon }>('/api/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateCoupon: (id: string, payload: Record<string, unknown>) =>
    request<{ coupon: Coupon }>(`/api/admin/coupons/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteCoupon: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/coupons/${id}`, { method: 'DELETE' }),

  adminGetBanners: () => request<{ banners: Banner[] }>('/api/admin/banners'),
  adminCreateBanner: (payload: Record<string, unknown>) =>
    request<{ banner: Banner }>('/api/admin/banners', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateBanner: (id: string, payload: Record<string, unknown>) =>
    request<{ banner: Banner }>(`/api/admin/banners/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteBanner: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/banners/${id}`, { method: 'DELETE' }),

  adminGetVideos: () => request<{ videos: StorefrontVideo[] }>('/api/admin/videos'),
  adminCreateVideo: (payload: Record<string, unknown>) =>
    request<{ video: StorefrontVideo }>('/api/admin/videos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateVideo: (id: string, payload: Record<string, unknown>) =>
    request<{ video: StorefrontVideo }>(`/api/admin/videos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteVideo: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/videos/${id}`, { method: 'DELETE' }),

  adminGetReviews: () => request<{ reviews: Review[] }>('/api/admin/reviews'),
  adminToggleReview: (id: string, isApproved: boolean) =>
    request<{ review: Review }>(`/api/admin/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ isApproved }),
    }),
  adminDeleteReview: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/reviews/${id}`, { method: 'DELETE' }),

  adminGetEnquiries: () =>
    request<{
      wholesale: WholesaleEnquiry[];
      contact: ContactEnquiry[];
      newsletter: { id: string; email: string; created_at: string }[];
      abandonedCarts: {
        id: string;
        sessionId: string;
        customerEmail: string;
        customerPhone: string;
        items: { name: string; quantity: number; price: number }[];
        subtotal: number;
        recovered: boolean;
        updatedAt: string;
      }[];
    }>('/api/admin/enquiries'),

  adminUpdateWholesale: (id: string, status: string, adminNotes: string) =>
    request<{ enquiry: WholesaleEnquiry }>(`/api/admin/wholesale/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status, adminNotes }),
    }),
  adminUpdateContact: (id: string, status: string) =>
    request<{ enquiry: ContactEnquiry }>(`/api/admin/contact/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),

  adminGetPincodes: () => request<{ pincodes: PincodeRule[] }>('/api/admin/pincodes'),
  adminSavePincode: (payload: PincodeRule) =>
    request<{ pincode: PincodeRule }>('/api/admin/pincodes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminDeletePincode: (prefix: string) =>
    request<{ ok: boolean }>(`/api/admin/pincodes/${prefix}`, { method: 'DELETE' }),

  adminGetBlogs: () => request<{ posts: BlogPost[] }>('/api/admin/blog'),
  adminCreateBlog: (payload: Record<string, unknown>) =>
    request<{ post: BlogPost }>('/api/admin/blog', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminDeleteBlog: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/blog/${id}`, { method: 'DELETE' }),

  adminGetSettings: () => request<{ settings: SiteSettings }>('/api/admin/settings'),
  adminSaveSettings: (settings: SiteSettings) =>
    request<{ settings: SiteSettings }>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  adminTestRazorpay: (payload: { keyId?: string; keySecret?: string }) =>
    request<{ ok: boolean; mode?: 'test' | 'live'; message?: string; error?: string }>(
      '/api/admin/integrations/test-razorpay',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  adminTestShiprocket: (payload: { apiEmail?: string; apiPassword?: string }) =>
    request<{ ok: boolean; message?: string; error?: string }>(
      '/api/admin/integrations/test-shiprocket',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
};
