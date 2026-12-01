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
  StorefrontVideo,
  User,
} from '../types';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  image?: string;
  isCartEvent?: boolean;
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
  videos: StorefrontVideo[];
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
  getProductReviews: (productId: string, baseReviews?: Review[]) => Review[];
  canManageReview: (review: Review) => boolean;
  submitProductReview: (
    productId: string,
    payload: {
      customerName: string;
      rating: number;
      title?: string;
      comment: string;
      lang?: 'en' | 'hi';
    }
  ) => Promise<{ review: Review; savedTo: 'cloud' | 'local' }>;
  updateProductReview: (
    reviewId: string,
    productId: string,
    payload: { rating: number; title: string; comment: string },
    baseReviews?: Review[]
  ) => Promise<Review>;
  deleteProductReview: (
    reviewId: string,
    productId: string,
    baseReviews?: Review[]
  ) => Promise<void>;
  refreshStorefront: () => Promise<void>;
  notify: (
    message: string,
    type?: 'success' | 'error' | 'info',
    image?: string,
    isCartEvent?: boolean
  ) => void;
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
  const [rawProducts, setRawProducts] = useState<Product[]>([]);
  const [storefrontReviews, setStorefrontReviews] = useState<Review[]>([]);
  const [sessionCloudReviews, setSessionCloudReviews] = useState<Review[]>([]);
  const [localReviews, setLocalReviews] = useState<Review[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ka_app_reviews') || '[]') as Review[];
    } catch {
      return [];
    }
  });
  const [ownLocalReviewIds, setOwnLocalReviewIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ka_own_review_ids') || '[]') as string[];
    } catch {
      return [];
    }
  });
  const [editedReviews, setEditedReviews] = useState<
    Record<string, { rating: number; title: string; comment: string }>
  >(() => {
    try {
      return JSON.parse(localStorage.getItem('ka_edited_reviews') || '{}') as Record<
        string,
        { rating: number; title: string; comment: string }
      >;
    } catch {
      return {};
    }
  });
  const [deletedReviewIds, setDeletedReviewIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ka_deleted_review_ids') || '[]') as string[];
    } catch {
      return [];
    }
  });
  const [productRatingOverrides, setProductRatingOverrides] = useState<
    Record<string, { ratingAvg: number; reviewCount: number }>
  >({});
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [videos, setVideos] = useState<StorefrontVideo[]>([]);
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

  const notify = useCallback(
    (
      message: string,
      type: 'success' | 'error' | 'info' = 'success',
      image?: string,
      isCartEvent = false
    ) => {
      const id = Math.random().toString(36).slice(2, 9);
      setToasts((prev) => [...prev, { id, type, message, image, isCartEvent }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const refreshStorefront = useCallback(async () => {
    try {
      const data = await api.getStorefront();
      setSettings(data.settings);
      setCategories(data.categories);
      setBanners(data.banners);
      setRawProducts(data.products);
      setStorefrontReviews(data.reviews);
      setBlogs(data.blogs);
      setVideos(data.videos || []);
    } catch (err) {
      console.error('Failed to load storefront:', err);
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    localStorage.setItem('ka_app_reviews', JSON.stringify(localReviews));
  }, [localReviews]);

  useEffect(() => {
    localStorage.setItem('ka_own_review_ids', JSON.stringify(ownLocalReviewIds));
  }, [ownLocalReviewIds]);

  useEffect(() => {
    localStorage.setItem('ka_edited_reviews', JSON.stringify(editedReviews));
  }, [editedReviews]);

  useEffect(() => {
    localStorage.setItem('ka_deleted_review_ids', JSON.stringify(deletedReviewIds));
  }, [deletedReviewIds]);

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
      notify(`Added ${product.name} to cart`, 'success', product.images[0] || '', true);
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

  const reviews = useMemo(() => {
    const deletedSet = new Set(deletedReviewIds);
    const byId = new Map<string, Review>();
    for (const rev of [...storefrontReviews, ...sessionCloudReviews, ...localReviews]) {
      if (deletedSet.has(rev.id)) continue;
      const edit = editedReviews[rev.id];
      byId.set(rev.id, edit ? { ...rev, ...edit } : rev);
    }
    return Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [storefrontReviews, sessionCloudReviews, localReviews, editedReviews, deletedReviewIds]);

  const products = useMemo(() => {
    const deletedSet = new Set(deletedReviewIds);
    return rawProducts.map((product) => {
      const base = productRatingOverrides[product.id] ?? {
        ratingAvg: product.ratingAvg,
        reviewCount: product.reviewCount,
      };
      const localForProd = localReviews.filter(
        (r) => r.productId === product.id && !deletedSet.has(r.id)
      );
      if (localForProd.length === 0) {
        return {
          ...product,
          ratingAvg: base.ratingAvg,
          reviewCount: base.reviewCount,
        };
      }
      const baseSum = base.reviewCount > 0 ? base.ratingAvg * base.reviewCount : 0;
      const localSum = localForProd.reduce((sum, r) => sum + (editedReviews[r.id]?.rating ?? r.rating), 0);
      const totalCount = base.reviewCount + localForProd.length;
      const ratingAvg = totalCount > 0 ? Number(((baseSum + localSum) / totalCount).toFixed(1)) : base.ratingAvg;
      return {
        ...product,
        ratingAvg,
        reviewCount: totalCount,
      };
    });
  }, [rawProducts, productRatingOverrides, localReviews, editedReviews, deletedReviewIds]);

  const getProductReviews = useCallback(
    (productId: string, baseReviews: Review[] = []) => {
      const deletedSet = new Set(deletedReviewIds);
      const byId = new Map<string, Review>();
      const candidates = [
        ...baseReviews,
        ...sessionCloudReviews.filter((r) => r.productId === productId),
        ...localReviews.filter((r) => r.productId === productId),
      ];
      for (const rev of candidates) {
        if (deletedSet.has(rev.id)) continue;
        const edit = editedReviews[rev.id];
        byId.set(rev.id, edit ? { ...rev, ...edit } : rev);
      }
      return Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    [sessionCloudReviews, localReviews, editedReviews, deletedReviewIds]
  );

  const canManageReview = useCallback(
    (review: Review) =>
      Boolean((user && review.userId && review.userId === user.id) || ownLocalReviewIds.includes(review.id)),
    [user, ownLocalReviewIds]
  );

  const submitProductReview = useCallback(
    async (
      productId: string,
      payload: {
        customerName: string;
        rating: number;
        title?: string;
        comment: string;
        lang?: 'en' | 'hi';
      }
    ): Promise<{ review: Review; savedTo: 'cloud' | 'local' }> => {
      const cleanName = payload.customerName.trim().slice(0, 120);
      const cleanRating = Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5)));
      const fallbackTitle =
        payload.lang === 'hi'
          ? `${cleanRating}-स्टार अनुभव`
          : `${cleanRating}-Star Experience`;
      const cleanTitle = ((payload.title || '').trim() || fallbackTitle).slice(0, 160);
      const cleanComment = payload.comment.trim().slice(0, 2000);
      const matchedProduct = rawProducts.find((p) => p.id === productId);

      if (auth.currentUser || user) {
        try {
          const res = await api.submitReview(productId, {
            customerName: cleanName,
            rating: cleanRating,
            title: cleanTitle,
            comment: cleanComment,
          });
          const enrichedReview: Review = {
            ...res.review,
            productName: res.review.productName || matchedProduct?.name,
          };
          setSessionCloudReviews((prev) => [
            enrichedReview,
            ...prev.filter((r) => r.id !== enrichedReview.id),
          ]);
          if (res.ratingAvg !== undefined && res.reviewCount !== undefined) {
            setProductRatingOverrides((prev) => ({
              ...prev,
              [productId]: { ratingAvg: res.ratingAvg!, reviewCount: res.reviewCount! },
            }));
          } else {
            const cur = rawProducts.find((p) => p.id === productId);
            const prevCount = productRatingOverrides[productId]?.reviewCount ?? cur?.reviewCount ?? 0;
            const prevAvg = productRatingOverrides[productId]?.ratingAvg ?? cur?.ratingAvg ?? 5;
            const nextCount = prevCount + 1;
            const nextAvg = Number(((prevAvg * prevCount + cleanRating) / nextCount).toFixed(1));
            setProductRatingOverrides((prev) => ({
              ...prev,
              [productId]: { ratingAvg: nextAvg, reviewCount: nextCount },
            }));
          }
          return { review: enrichedReview, savedTo: 'cloud' };
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          const canFallbackLocal =
            !auth.currentUser &&
            (msg.includes('sign in') ||
              msg.includes('API unavailable') ||
              msg.includes('401') ||
              msg.includes('Failed to fetch'));
          if (!canFallbackLocal) {
            throw err;
          }
        }
      }

      const localReview: Review = {
        id: `local_rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        productId,
        productName: matchedProduct?.name,
        userId: null,
        customerName: cleanName,
        rating: cleanRating,
        title: cleanTitle,
        comment: cleanComment,
        isApproved: true,
        createdAt: new Date().toISOString(),
      };
      setLocalReviews((prev) => [localReview, ...prev]);
      setOwnLocalReviewIds((prev) => [...new Set([...prev, localReview.id])]);
      return { review: localReview, savedTo: 'local' };
    },
    [rawProducts, user, productRatingOverrides]
  );

  const updateProductReview = useCallback(
    async (
      reviewId: string,
      productId: string,
      payload: { rating: number; title: string; comment: string },
      baseReviews: Review[] = []
    ): Promise<Review> => {
      const cleanRating = Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5)));
      const cleanTitle = payload.title.trim().slice(0, 160);
      const cleanComment = payload.comment.trim().slice(0, 2000);

      if (!reviewId.startsWith('local_rev_')) {
        await api.updateReview(reviewId, {
          rating: cleanRating,
          title: cleanTitle,
          comment: cleanComment,
        });
      }

      setLocalReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, rating: cleanRating, title: cleanTitle, comment: cleanComment }
            : r
        )
      );
      setSessionCloudReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, rating: cleanRating, title: cleanTitle, comment: cleanComment }
            : r
        )
      );
      setEditedReviews((prev) => ({
        ...prev,
        [reviewId]: { rating: cleanRating, title: cleanTitle, comment: cleanComment },
      }));

      if (!reviewId.startsWith('local_rev_') && baseReviews.length > 0) {
        const deletedSet = new Set(deletedReviewIds);
        const cloudList = baseReviews
          .filter((r) => !r.id.startsWith('local_rev_') && !deletedSet.has(r.id))
          .map((r) =>
            r.id === reviewId
              ? { ...r, rating: cleanRating, title: cleanTitle, comment: cleanComment }
              : r
          );
        const nextAvg =
          cloudList.length > 0
            ? Number((cloudList.reduce((s, r) => s + r.rating, 0) / cloudList.length).toFixed(1))
            : 5.0;
        setProductRatingOverrides((prev) => ({
          ...prev,
          [productId]: { ratingAvg: nextAvg, reviewCount: cloudList.length },
        }));
      }

      const source =
        baseReviews.find((r) => r.id === reviewId) ||
        sessionCloudReviews.find((r) => r.id === reviewId) ||
        localReviews.find((r) => r.id === reviewId) || {
          id: reviewId,
          productId,
          userId: user?.id ?? null,
          customerName: user?.name || 'Guest',
          rating: cleanRating,
          title: cleanTitle,
          comment: cleanComment,
          isApproved: true,
          createdAt: new Date().toISOString(),
        };

      return {
        ...source,
        rating: cleanRating,
        title: cleanTitle,
        comment: cleanComment,
      };
    },
    [deletedReviewIds, sessionCloudReviews, localReviews, user]
  );

  const deleteProductReview = useCallback(
    async (reviewId: string, productId: string, baseReviews: Review[] = []): Promise<void> => {
      if (!reviewId.startsWith('local_rev_')) {
        await api.deleteReview(reviewId);
        setDeletedReviewIds((prev) => [...new Set([...prev, reviewId])]);
        setSessionCloudReviews((prev) => prev.filter((r) => r.id !== reviewId));
        if (baseReviews.length > 0) {
          const deletedSet = new Set([...deletedReviewIds, reviewId]);
          const cloudList = baseReviews.filter(
            (r) => !r.id.startsWith('local_rev_') && !deletedSet.has(r.id)
          );
          const nextAvg =
            cloudList.length > 0
              ? Number((cloudList.reduce((s, r) => s + r.rating, 0) / cloudList.length).toFixed(1))
              : 5.0;
          setProductRatingOverrides((prev) => ({
            ...prev,
            [productId]: { ratingAvg: nextAvg, reviewCount: cloudList.length },
          }));
        }
        return;
      }

      setLocalReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setOwnLocalReviewIds((prev) => prev.filter((id) => id !== reviewId));
    },
    [deletedReviewIds]
  );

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
      videos,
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
      getProductReviews,
      canManageReview,
      submitProductReview,
      updateProductReview,
      deleteProductReview,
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
      videos,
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
      getProductReviews,
      canManageReview,
      submitProductReview,
      updateProductReview,
      deleteProductReview,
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
            className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center justify-between gap-3 transition-all ${
              t.type === 'error'
                ? 'bg-[#1C1E1B] text-[#FAF9F6] border-red-700'
                : t.type === 'info'
                ? 'bg-[#1C1E1B] text-[#FAF9F6] border-[#3B403A]'
                : 'bg-[#243D32] text-[#FAF9F6] border-[#3B5F4E]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {t.image && (
                <img
                  src={t.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-lg object-cover shrink-0 border border-white/25 bg-white"
                />
              )}
              <span className="truncate">{t.message}</span>
            </div>
            {t.isCartEvent && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="px-2.5 py-1 rounded-md bg-[#FAF9F6] text-[#1C1E1B] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#E6E2DA]"
              >
                View Cart
              </button>
            )}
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
