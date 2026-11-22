import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { api } from '../lib/api';
import {
  fetchWishlistIdsFromFirestore,
  signInWithGoogleFirebase,
  signOutFirebase,
  syncFirebaseUserProfile,
} from '../lib/firestoreStore';
import {
  getActiveFestivalCampaign,
  getCurrentKashmirSeason,
  resolveAutoFestivalCoupon,
  type ActiveFestivalCampaign,
  type KashmirMonthlySeason,
} from '../lib/kashmirSeasonsAndFestivals';
import type {
  Banner,
  BlogPost,
  CartItem,
  Category,
  Coupon,
  Product,
  Review,
  SiteSettings,
  User,
} from '../types';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

type PromoMode = 'auto' | 'manual' | 'cleared';

interface StoreContextValue {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  authReady: boolean;
  signInWithGoogle: () => Promise<User>;
  signOut: () => Promise<void>;
  loadingStore: boolean;
  settings: SiteSettings;
  categories: Category[];
  banners: Banner[];
  products: Product[];
  reviews: Review[];
  blogs: BlogPost[];
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, variantLabel?: string, qty?: number, openDrawer?: boolean) => void;
  updateCartQty: (sku: string, qty: number) => void;
  removeFromCart: (sku: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  refreshStorefront: () => Promise<void>;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
  sessionId: string;
  currentKashmirSeason: KashmirMonthlySeason;
  activeFestivalCampaign: ActiveFestivalCampaign | null;
  activePromoCode: string;
  appliedPromoCoupon: Coupon | null;
  promoDiscountAmount: number;
  promoRemainingForMin: number;
  promoIsAutoFestival: boolean;
  applyPromoCode: (code: string) => Promise<{ code: string; discountAmount: number }>;
  restoreAutoFestivalPromo: () => void;
  clearPromoCode: () => void;
}

const DEFAULT_SETTINGS: SiteSettings = {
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

const StoreContext = createContext<StoreContextValue | null>(null);

function getOrCreateSessionId(): string {
  const existing = localStorage.getItem('ka_session_id');
  if (existing) return existing;
  const created = 'ses_' + Math.random().toString(36).slice(2, 12);
  localStorage.setItem('ka_session_id', created);
  return created;
}

function computeCouponDiscount(coupon: Coupon, subtotal: number): number {
  if (subtotal <= 0 || subtotal < coupon.minOrderAmount) return 0;
  let discount =
    coupon.discountType === 'percent'
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;
  if (coupon.maxDiscount > 0) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  return Math.min(discount, subtotal);
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingStore, setLoadingStore] = useState(true);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [sessionId] = useState<string>(() => getOrCreateSessionId());

  const [promoMode, setPromoMode] = useState<PromoMode>('auto');
  const [manualCoupon, setManualCoupon] = useState<Coupon | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ka_cart') || '[]') as CartItem[];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ka_wishlist') || '[]') as string[];
    } catch {
      return [];
    }
  });

  const currentKashmirSeason = useMemo(() => getCurrentKashmirSeason(new Date()), []);
  const activeFestivalCampaign = useMemo(() => getActiveFestivalCampaign(new Date()), []);

  const notify = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const refreshStorefront = useCallback(async () => {
    try {
      const data = await api.getStorefront();
      setSettings(data.settings);
      setCategories(data.categories);
      setBanners(data.banners);
      setProducts(data.products);
      setReviews(data.reviews);
      setBlogs(data.blogs);
    } catch (err) {
      console.error('Failed to load storefront:', err);
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  // Firebase Auth listener + Express session fallback
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await syncFirebaseUserProfile(fbUser);
          setUser(profile);
          fetchWishlistIdsFromFirestore(fbUser.uid)
            .then((ids) => setWishlistIds(ids))
            .catch(() => {});
        } catch (err) {
          console.error('Firebase user sync error:', err);
        } finally {
          setAuthReady(true);
        }
        return;
      }

      // Check Express session if not signed in via Firebase Auth
      api
        .me()
        .then((res) => {
          setUser(res.user);
          if (res.user) {
            api
              .getMyWishlist()
              .then((w) => setWishlistIds(w.products.map((p) => p.id)))
              .catch(() => {});
          }
        })
        .catch(() => {})
        .finally(() => setAuthReady(true));
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const profile = await signInWithGoogleFirebase();
    setUser(profile);
    fetchWishlistIdsFromFirestore(profile.id)
      .then((ids) => setWishlistIds(ids))
      .catch(() => {});
    return profile;
  }, []);

  const signOut = useCallback(async () => {
    await Promise.allSettled([api.logout(), signOutFirebase()]);
    setUser(null);
  }, []);

  useEffect(() => {
    localStorage.setItem('ka_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('ka_wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const addToCart = useCallback(
    (product: Product, variantLabel?: string, qty = 1, openDrawer = true) => {
      const variant =
        product.variants.find((v) => v.label === variantLabel) || product.variants[0];
      const chosenLabel = variant ? variant.label : product.weight || 'Standard';
      const chosenSku = variant ? variant.sku : product.sku;
      const chosenPrice = variant ? variant.sellingPrice : product.sellingPrice;
      const chosenMrp = variant ? variant.mrp : product.mrp;
      const maxStock = variant ? variant.stock : product.stockQuantity;

      if (maxStock <= 0) {
        notify('This selection is currently out of stock.', 'error');
        return;
      }

      setCart((prev) => {
        const idx = prev.findIndex((c) => c.sku === chosenSku);
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(maxStock, updated[idx].quantity + qty);
          updated[idx] = { ...updated[idx], quantity: nextQty, maxStock };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.images[0] || '',
            variantLabel: chosenLabel,
            sku: chosenSku,
            mrp: chosenMrp,
            price: chosenPrice,
            quantity: Math.min(maxStock, qty),
            maxStock,
          },
        ];
      });
      notify(`Added ${product.name} to bag`);
      if (openDrawer) setCartOpen(true);
    },
    [notify]
  );

  const updateCartQty = useCallback((sku: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((item) => item.sku !== sku)
        : prev.map((item) =>
            item.sku === sku ? { ...item, quantity: Math.min(item.maxStock, qty) } : item
          )
    );
  }, []);

  const removeFromCart = useCallback((sku: string) => {
    setCart((prev) => prev.filter((item) => item.sku !== sku));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (user) {
        try {
          const res = await api.toggleWishlist(productId);
          setWishlistIds((prev) =>
            res.wishlisted ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
          );
          notify(res.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist', 'info');
          return;
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Wishlist update failed', 'error');
          return;
        }
      }
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        notify(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [user, notify]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cart]
  );

  const promoState = useMemo(() => {
    if (promoMode === 'cleared') {
      return {
        code: '',
        coupon: null as Coupon | null,
        discountAmount: 0,
        remainingForMin: 0,
        isAutoFestival: false,
      };
    }

    if (promoMode === 'manual' && manualCoupon) {
      const discountAmount = computeCouponDiscount(manualCoupon, cartSubtotal);
      const remaining = Math.max(0, manualCoupon.minOrderAmount - cartSubtotal);
      return {
        code: manualCoupon.code,
        coupon: manualCoupon,
        discountAmount,
        remainingForMin: remaining,
        isAutoFestival: Boolean(
          activeFestivalCampaign?.festival?.code === manualCoupon.code
        ),
      };
    }

    if (promoMode === 'auto' && activeFestivalCampaign?.festival) {
      const fest = activeFestivalCampaign.festival;
      const probeSubtotal = Math.max(cartSubtotal, fest.minOrderAmount);
      const resolved = resolveAutoFestivalCoupon(fest.code, probeSubtotal, new Date());
      if (resolved?.found && resolved.valid && resolved.coupon) {
        const coupon = resolved.coupon;
        const discountAmount = computeCouponDiscount(coupon, cartSubtotal);
        const remaining = Math.max(0, coupon.minOrderAmount - cartSubtotal);
        return {
          code: coupon.code,
          coupon,
          discountAmount,
          remainingForMin: remaining,
          isAutoFestival: true,
        };
      }
    }

    return {
      code: '',
      coupon: null as Coupon | null,
      discountAmount: 0,
      remainingForMin: 0,
      isAutoFestival: false,
    };
  }, [promoMode, manualCoupon, cartSubtotal, activeFestivalCampaign]);

  const applyPromoCode = useCallback(
    async (rawCode: string) => {
      const cleaned = rawCode.trim().toUpperCase();
      if (!cleaned) {
        throw new Error('Please enter a coupon code.');
      }
      const res = await api.validateCoupon(cleaned, cartSubtotal);
      setManualCoupon(res.coupon);
      setPromoMode('manual');
      return { code: res.coupon.code, discountAmount: res.discountAmount };
    },
    [cartSubtotal]
  );

  const restoreAutoFestivalPromo = useCallback(() => {
    setManualCoupon(null);
    setPromoMode('auto');
  }, []);

  const clearPromoCode = useCallback(() => {
    setManualCoupon(null);
    setPromoMode('cleared');
  }, []);

  const contextValue = useMemo<StoreContextValue>(
    () => ({
      user,
      setUser,
      authReady,
      signInWithGoogle,
      signOut,
      loadingStore,
      settings,
      categories,
      banners,
      products,
      reviews,
      blogs,
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      refreshStorefront,
      notify,
      sessionId,
      currentKashmirSeason,
      activeFestivalCampaign,
      activePromoCode: promoState.code,
      appliedPromoCoupon: promoState.coupon,
      promoDiscountAmount: promoState.discountAmount,
      promoRemainingForMin: promoState.remainingForMin,
      promoIsAutoFestival: promoState.isAutoFestival,
      applyPromoCode,
      restoreAutoFestivalPromo,
      clearPromoCode,
    }),
    [
      user,
      authReady,
      signInWithGoogle,
      signOut,
      loadingStore,
      settings,
      categories,
      banners,
      products,
      reviews,
      blogs,
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      refreshStorefront,
      notify,
      sessionId,
      currentKashmirSeason,
      activeFestivalCampaign,
      promoState,
      applyPromoCode,
      restoreAutoFestivalPromo,
      clearPromoCode,
    ]
  );

  return (
    <StoreContext.Provider value={contextValue}>
      {children}

      {/* Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-full max-w-md px-4 pointer-events-none no-print"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-lg shadow-lg border text-sm font-medium flex items-center justify-between transition-all ${
              t.type === 'error'
                ? 'bg-[#102B38] text-white border-red-800'
                : t.type === 'info'
                ? 'bg-[#0F1F28] text-[#F6F9FB] border-[#1D4456]'
                : 'bg-[#0D3B49] text-[#F6F9FB] border-[#155464]'
            }`}
          >
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
