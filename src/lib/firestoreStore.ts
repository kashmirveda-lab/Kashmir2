import {
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import type {
  Address,
  Category,
  Order,
  OrderTrackingInfo,
  PaymentMethod,
  Product,
  Review,
  ShippingAddress,
  SiteSettings,
  TrackingCheckpoint,
  User,
} from '../types';

export const ADMIN_BOOTSTRAP_EMAIL = 'kashmirveda@gmail.com';

function clip(value: string | null | undefined, max: number): string {
  return String(value ?? '').trim().slice(0, max);
}

function sanitizeId(raw: string, prefix = 'doc'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `${prefix}_${Date.now()}`;
}

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string' && value) return value;
  return new Date().toISOString();
}

function slugifyForFirestore(raw: string, fallbackId = 'item'): string {
  const slug = String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180);
  return slug || fallbackId.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
}

function mapFirestoreCategoryDoc(id: string, data: Record<string, unknown>): Category {
  return {
    id: String(data.id || id),
    name: String(data.name || ''),
    slug: String(data.slug || id),
    description: String(data.description || ''),
    imageUrl: String(data.imageUrl || '/src/assets/images/cat_herbs_1795009092952.jpg'),
    sortOrder: Number(data.sortOrder ?? 0),
    isActive: data.isActive !== false,
    seoTitle: String(data.seoTitle || ''),
    seoDescription: String(data.seoDescription || ''),
  };
}

function mapFirestoreProductDoc(id: string, data: Record<string, unknown>): Product {
  const mrp = Math.max(1, Number(data.mrp ?? data.sellingPrice ?? 1));
  const sellingPrice = Math.min(mrp, Math.max(1, Number(data.sellingPrice ?? mrp)));
  return {
    id: String(data.id || id),
    name: String(data.name || ''),
    slug: String(data.slug || id),
    shortDescription: String(data.shortDescription || ''),
    description: String(data.description || ''),
    mrp,
    sellingPrice,
    discountPercent: Number(
      data.discountPercent ?? (mrp > 0 ? Math.max(0, Math.round(((mrp - sellingPrice) / mrp) * 100)) : 0)
    ),
    sku: String(data.sku || id.toUpperCase()),
    stockQuantity: Number(data.stockQuantity ?? 0),
    lowStockThreshold: Number(data.lowStockThreshold ?? 10),
    categoryId: String(data.categoryId || 'cat_saffron'),
    categoryName: data.categoryName ? String(data.categoryName) : undefined,
    categorySlug: data.categorySlug ? String(data.categorySlug) : undefined,
    weight: String(data.weight || ''),
    variants: Array.isArray(data.variants) ? (data.variants as Product['variants']) : [],
    images:
      Array.isArray(data.images) && data.images.length > 0
        ? data.images.map((img) => String(img))
        : ['/src/assets/images/cat_saffron_1795009090608.jpg'],
    videos: Array.isArray(data.videos) ? data.videos.map((v) => String(v)) : [],
    ingredients: String(data.ingredients || ''),
    usageInstructions: String(data.usageInstructions || ''),
    benefits: Array.isArray(data.benefits) ? data.benefits.map((b) => String(b)) : [],
    specifications: Array.isArray(data.specifications)
      ? (data.specifications as Product['specifications'])
      : [],
    ratingAvg: Number(data.ratingAvg ?? 4.9),
    reviewCount: Number(data.reviewCount ?? 0),
    seoTitle: String(data.seoTitle || ''),
    seoDescription: String(data.seoDescription || ''),
    relatedIds: Array.isArray(data.relatedIds) ? data.relatedIds.map((r) => String(r)) : [],
    isFeatured: Boolean(data.isFeatured),
    isBestSeller: Boolean(data.isBestSeller),
    isNewArrival: Boolean(data.isNewArrival),
    isSpecialOffer: Boolean(data.isSpecialOffer),
    isActive: data.isActive !== false,
    createdAt: toIsoString(data.createdAt),
    updatedAt: data.updatedAt ? toIsoString(data.updatedAt) : undefined,
  };
}

function buildReferralCode(name: string, uid: string): string {
  const letters = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 5);
  const suffix = uid
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
  const combined = `${letters || 'KA'}${suffix || '2026'}`.slice(0, 16);
  return combined.length >= 4 ? combined : `KA${combined}26`.slice(0, 16);
}

export function isBootstrappedAdmin(fbUser: FirebaseUser | null): boolean {
  if (!fbUser) return false;
  return (
    fbUser.emailVerified &&
    (fbUser.email || '').toLowerCase() === ADMIN_BOOTSTRAP_EMAIL
  );
}

export async function signInWithGoogleFirebase(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return syncFirebaseUserProfile(result.user);
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export async function syncFirebaseUserProfile(fbUser: FirebaseUser): Promise<User> {
  const path = `users/${fbUser.uid}`;
  const ref = doc(db, 'users', fbUser.uid);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const normalizedEmail = clip((fbUser.email || '').toLowerCase(), 160);
  const displayName = clip(fbUser.displayName || normalizedEmail.split('@')[0] || 'Guest', 120);
  const adminMatch = isBootstrappedAdmin(fbUser);

  if (!snap.exists()) {
    const referralCode = buildReferralCode(displayName, fbUser.uid);
    const payload = {
      uid: fbUser.uid,
      name: displayName,
      email: normalizedEmail,
      phone: clip(fbUser.phoneNumber || '', 32),
      role: 'customer',
      referralCode,
      referredBy: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(ref, payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    if (adminMatch) {
      void ensureAdminBootstrapped(fbUser);
    }

    return {
      id: fbUser.uid,
      name: displayName,
      email: normalizedEmail,
      phone: payload.phone,
      role: adminMatch ? 'admin' : 'customer',
      referralCode,
      referredBy: null,
      createdAt: new Date().toISOString(),
    };
  }

  const data = snap.data();
  if (adminMatch) {
    void ensureAdminBootstrapped(fbUser);
  }

  return {
    id: fbUser.uid,
    name: String(data.name || displayName),
    email: String(data.email || normalizedEmail),
    phone: String(data.phone || ''),
    role: adminMatch || data.role === 'admin' ? 'admin' : 'customer',
    referralCode: String(data.referralCode || buildReferralCode(displayName, fbUser.uid)),
    referredBy: data.referredBy ? String(data.referredBy) : null,
    createdAt: toIsoString(data.createdAt),
  };
}

async function ensureAdminBootstrapped(fbUser: FirebaseUser): Promise<void> {
  if (!isBootstrappedAdmin(fbUser)) return;
  try {
    const adminRef = doc(db, 'admins', fbUser.uid);
    const adminSnap = await getDoc(adminRef);
    if (!adminSnap.exists()) {
      await setDoc(adminRef, {
        uid: fbUser.uid,
        email: clip((fbUser.email || '').toLowerCase(), 160),
        createdAt: serverTimestamp(),
      });
    }

    const settingsSnap = await getDoc(doc(db, 'settings', 'main'));
    if (!settingsSnap.exists()) {
      await setDoc(doc(db, 'settings', 'main'), {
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
        storyBody: 'Every batch is sourced directly from Pampore growers, Ladakh sea buckthorn harvesters, and high-altitude forest apiaries.',
        storyImageUrl: '/src/assets/images/story_pampore_valley_1795009090173.jpg',
        whyChooseItems: [],
        instagramHandle: '@kashmirayurveda.in',
        seoTitle: 'Kashmir Ayurveda | Pure Himalayan Saffron & Wellness',
        seoDescription: 'Shop GI-tagged Kashmiri Mongra saffron, Himalayan Shilajit, raw Sulai honey, and Sea Buckthorn juice.',
        isActive: true,
      });
    }
  } catch (err) {
    console.warn('Firestore bootstrap check skipped:', err);
  }
}

export async function fetchFirestoreReviewsForProduct(productId: string): Promise<Review[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, path),
      where('isApproved', '==', true),
      where('productId', '==', productId)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        productId: String(data.productId),
        userId: data.userId ? String(data.userId) : null,
        customerName: String(data.customerName),
        rating: Number(data.rating),
        title: String(data.title),
        comment: String(data.comment),
        isApproved: Boolean(data.isApproved),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchFirestoreCatalogOverrides(): Promise<{
  categories: Category[] | null;
  products: Product[] | null;
  reviews: Review[] | null;
  settings: Partial<SiteSettings> | null;
}> {
  let categories: Category[] | null = null;
  let products: Product[] | null = null;
  let reviews: Review[] | null = null;
  let settings: Partial<SiteSettings> | null = null;

  try {
    const catSnap = await getDocs(
      query(collection(db, 'categories'), where('isActive', '==', true))
    );
    if (!catSnap.empty) {
      categories = catSnap.docs
        .map((d) => mapFirestoreCategoryDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }
  } catch {
    // Fallback cleanly to bundled seed catalog
  }

  try {
    const prodSnap = await getDocs(
      query(collection(db, 'products'), where('isActive', '==', true))
    );
    if (!prodSnap.empty) {
      products = prodSnap.docs
        .map((d) => mapFirestoreProductDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  } catch {
    // Fallback cleanly
  }

  try {
    const revSnap = await getDocs(
      query(collection(db, 'reviews'), where('isApproved', '==', true))
    );
    if (!revSnap.empty) {
      reviews = revSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          productId: String(data.productId),
          userId: data.userId ? String(data.userId) : null,
          customerName: String(data.customerName),
          rating: Number(data.rating),
          title: String(data.title),
          comment: String(data.comment),
          isApproved: Boolean(data.isApproved),
          createdAt: toIsoString(data.createdAt),
        };
      });
    }
  } catch {
    // Fallback cleanly
  }

  try {
    const setSnap = await getDoc(doc(db, 'settings', 'main'));
    if (setSnap.exists()) {
      settings = setSnap.data() as Partial<SiteSettings>;
    }
  } catch {
    // Fallback cleanly
  }

  return { categories, products, reviews, settings };
}

export async function submitReviewInFirestore(
  productId: string,
  payload: { customerName: string; rating: number; title: string; comment: string }
): Promise<Review> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Please sign in with Google to publish your review.');
  }

  const reviewId = sanitizeId(`rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `reviews/${reviewId}`;
  const docData = {
    id: reviewId,
    productId: sanitizeId(productId),
    userId: fbUser.uid,
    customerName: clip(payload.customerName, 120),
    rating: Math.min(5, Math.max(1, Math.round(Number(payload.rating)))),
    title: clip(payload.title, 160),
    comment: clip(payload.comment, 2000),
    isApproved: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reviews', reviewId), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: reviewId,
    productId: docData.productId,
    userId: fbUser.uid,
    customerName: docData.customerName,
    rating: docData.rating,
    title: docData.title,
    comment: docData.comment,
    isApproved: true,
    createdAt: new Date().toISOString(),
  };
}

export async function updateReviewInFirestore(
  reviewId: string,
  payload: { rating: number; title: string; comment: string }
): Promise<{ rating: number; title: string; comment: string }> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Please sign in with Google to update your review.');
  }

  const cleanId = sanitizeId(reviewId);
  const path = `reviews/${cleanId}`;
  const rating = Math.min(5, Math.max(1, Math.round(Number(payload.rating))));
  const title = clip(payload.title, 160);
  const comment = clip(payload.comment, 2000);

  try {
    await updateDoc(doc(db, 'reviews', cleanId), {
      rating,
      title,
      comment,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  return { rating, title, comment };
}

export async function deleteReviewInFirestore(reviewId: string): Promise<void> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Please sign in with Google to delete your review.');
  }

  const cleanId = sanitizeId(reviewId);
  const path = `reviews/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'reviews', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchWishlistIdsFromFirestore(uid: string): Promise<string[]> {
  const path = `users/${uid}/wishlist`;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'wishlist'));
    return snap.docs.map((d) => String(d.data().productId || d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleWishlistInFirestore(
  uid: string,
  productId: string
): Promise<boolean> {
  const cleanProdId = sanitizeId(productId);
  const path = `users/${uid}/wishlist/${cleanProdId}`;
  const ref = doc(db, 'users', uid, 'wishlist', cleanProdId);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    try {
      await deleteDoc(ref);
      return false;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        userId: uid,
        productId: cleanProdId,
        createdAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function fetchAddressesFromFirestore(uid: string): Promise<Address[]> {
  const path = `users/${uid}/addresses`;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'addresses'));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        userId: String(data.userId || uid),
        label: String(data.label || 'Home'),
        fullName: String(data.fullName || ''),
        phone: String(data.phone || ''),
        line1: String(data.line1 || ''),
        line2: String(data.line2 || ''),
        city: String(data.city || ''),
        state: String(data.state || ''),
        pincode: String(data.pincode || ''),
        isDefault: Boolean(data.isDefault),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAddressInFirestore(
  uid: string,
  payload: Omit<Address, 'id' | 'userId'>
): Promise<Address> {
  const addrId = sanitizeId(`addr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `users/${uid}/addresses/${addrId}`;
  const record = {
    id: addrId,
    userId: uid,
    label: clip(payload.label || 'Home', 40),
    fullName: clip(payload.fullName, 120),
    phone: clip(payload.phone, 32),
    line1: clip(payload.line1, 240),
    line2: clip(payload.line2 || '', 240),
    city: clip(payload.city, 80),
    state: clip(payload.state, 80),
    pincode: clip(payload.pincode.replace(/\D/g, ''), 6),
    isDefault: Boolean(payload.isDefault),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'addresses', addrId), record);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: record.id,
    userId: uid,
    label: record.label,
    fullName: record.fullName,
    phone: record.phone,
    line1: record.line1,
    line2: record.line2,
    city: record.city,
    state: record.state,
    pincode: record.pincode,
    isDefault: record.isDefault,
  };
}

export async function deleteAddressInFirestore(uid: string, addressId: string): Promise<void> {
  const path = `users/${uid}/addresses/${addressId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'addresses', addressId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchMyOrdersFromFirestore(uid: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapFirestoreOrder(d.id, d.data()));
  } catch (err) {
    // If composite index isn't ready yet, retry without orderBy and sort client-side
    try {
      const qFallback = query(collection(db, path), where('userId', '==', uid));
      const snap = await getDocs(qFallback);
      return snap.docs
        .map((d) => mapFirestoreOrder(d.id, d.data()))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch (error) {
      handleFirestoreError(error ?? err, OperationType.LIST, path);
    }
  }
}

export async function fetchAdminOrdersFromFirestore(): Promise<Order[]> {
  if (!isBootstrappedAdmin(auth.currentUser)) return [];
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapFirestoreOrder(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeAdminOrdersFromFirestore(
  onOrders: (orders: Order[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!isBootstrappedAdmin(auth.currentUser)) {
    return () => {};
  }
  const path = 'orders';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => mapFirestoreOrder(d.id, d.data()));
      onOrders(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    }
  );
}

export async function updateOrderInFirestore(
  orderId: string,
  orderNumber: string,
  updates: {
    orderStatus?: Order['orderStatus'];
    paymentStatus?: Order['paymentStatus'];
    trackingNumber?: string | null;
    shippingPartner?: string | null;
  }
): Promise<boolean> {
  if (!isBootstrappedAdmin(auth.currentUser)) return false;
  const cleanId = sanitizeId(orderId);
  const cleanNum = orderNumber.trim().toUpperCase().slice(0, 40);
  const orderRef = doc(db, 'orders', cleanId);

  let orderSnap;
  try {
    orderSnap = await getDoc(orderRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `orders/${cleanId}`);
  }

  if (!orderSnap.exists()) {
    return false;
  }

  const orderUpdate: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.orderStatus) orderUpdate.orderStatus = updates.orderStatus;
  if (updates.paymentStatus) orderUpdate.paymentStatus = updates.paymentStatus;
  if (updates.trackingNumber !== undefined) {
    orderUpdate.trackingNumber = updates.trackingNumber
      ? clip(updates.trackingNumber, 80)
      : null;
  }
  if (updates.shippingPartner !== undefined) {
    orderUpdate.shippingPartner = updates.shippingPartner
      ? clip(updates.shippingPartner, 80)
      : null;
  }

  const batch = writeBatch(db);
  batch.update(orderRef, orderUpdate);

  if (cleanNum && /^[A-Z0-9-]+$/.test(cleanNum)) {
    const trackRef = doc(db, 'orderTracking', cleanNum);
    let trackSnap = null;
    try {
      trackSnap = await getDoc(trackRef);
    } catch {
      trackSnap = null;
    }
    if (trackSnap?.exists()) {
      const trackUpdate: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (updates.orderStatus) trackUpdate.orderStatus = updates.orderStatus;
      if (updates.trackingNumber !== undefined) {
        trackUpdate.trackingNumber = updates.trackingNumber
          ? clip(updates.trackingNumber, 80)
          : null;
      }
      if (updates.shippingPartner !== undefined && updates.shippingPartner) {
        trackUpdate.shippingPartner = clip(updates.shippingPartner, 80);
      }
      batch.update(trackRef, trackUpdate);
    }
  }

  try {
    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${cleanId}`);
  }
}

function mapFirestoreOrder(id: string, data: Record<string, unknown>): Order {
  const orderNumber = String(data.orderNumber || id);
  const createdAt = toIsoString(data.createdAt);
  return {
    id: String(data.id || id),
    orderNumber,
    invoiceNumber: data.invoiceNumber ? String(data.invoiceNumber) : `INV-${orderNumber}`,
    invoiceGeneratedAt: data.invoiceGeneratedAt ? toIsoString(data.invoiceGeneratedAt) : createdAt,
    userId: data.userId ? String(data.userId) : null,
    customerName: String(data.customerName || ''),
    customerEmail: String(data.customerEmail || ''),
    customerPhone: String(data.customerPhone || ''),
    shippingAddress: (data.shippingAddress as ShippingAddress) || {
      fullName: '',
      phone: '',
      email: '',
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: '',
    },
    items: Array.isArray(data.items) ? (data.items as Order['items']) : [],
    subtotal: Number(data.subtotal || 0),
    discountAmount: Number(data.discountAmount || 0),
    couponCode: data.couponCode ? String(data.couponCode) : null,
    shippingCharge: Number(data.shippingCharge || 0),
    gstAmount: Number(data.gstAmount || 0),
    totalAmount: Number(data.totalAmount || 0),
    paymentMethod: (data.paymentMethod as PaymentMethod) || 'cod',
    paymentStatus: (data.paymentStatus as Order['paymentStatus']) || 'pending',
    razorpayOrderId: data.razorpayOrderId ? String(data.razorpayOrderId) : null,
    razorpayPaymentId: data.razorpayPaymentId ? String(data.razorpayPaymentId) : null,
    orderStatus: (data.orderStatus as Order['orderStatus']) || 'placed',
    trackingNumber: data.trackingNumber ? String(data.trackingNumber) : null,
    shippingPartner: data.shippingPartner ? String(data.shippingPartner) : null,
    returnReason: data.returnReason ? String(data.returnReason) : null,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export async function createOrderInFirestore(input: {
  shippingAddress: ShippingAddress;
  items: {
    productId: string;
    name: string;
    sku: string;
    variantLabel: string;
    price: number;
    quantity: number;
    image: string;
  }[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string | null;
  shippingCharge: number;
  gstAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  shippingPartner: string;
}): Promise<Order> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Please sign in with Google to place an order.');
  }

  const orderId = sanitizeId(`ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const orderNumber = `KA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
  const invoiceNumber = `INV-${orderNumber}`;
  const nowIso = new Date().toISOString();
  const batch = writeBatch(db);

  const sanitizedAddr = {
    fullName: clip(input.shippingAddress.fullName, 120),
    phone: clip(input.shippingAddress.phone, 32),
    email: clip(input.shippingAddress.email, 160),
    line1: clip(input.shippingAddress.line1, 240),
    line2: clip(input.shippingAddress.line2 || '', 240),
    city: clip(input.shippingAddress.city, 80),
    state: clip(input.shippingAddress.state, 80),
    pincode: clip(input.shippingAddress.pincode.replace(/\D/g, ''), 6),
  };

  const orderPayload = {
    id: orderId,
    orderNumber,
    invoiceNumber,
    invoiceGeneratedAt: serverTimestamp(),
    userId: fbUser.uid,
    customerName: sanitizedAddr.fullName,
    customerEmail: sanitizedAddr.email,
    customerPhone: sanitizedAddr.phone,
    shippingAddress: sanitizedAddr,
    items: input.items.slice(0, 50),
    subtotal: Number(input.subtotal),
    discountAmount: Number(input.discountAmount || 0),
    couponCode: input.couponCode ? clip(input.couponCode.toUpperCase(), 40) : null,
    shippingCharge: Number(input.shippingCharge),
    gstAmount: Number(input.gstAmount),
    totalAmount: Number(input.totalAmount),
    paymentMethod: input.paymentMethod,
    paymentStatus: 'pending',
    orderStatus: 'placed',
    trackingNumber: null,
    shippingPartner: clip(input.shippingPartner || 'Blue Dart Express', 80),
    returnReason: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const trackingPayload = {
    orderNumber,
    userId: fbUser.uid,
    orderStatus: 'placed',
    shippingPartner: clip(input.shippingPartner || 'Blue Dart Express', 80),
    trackingNumber: null,
    destinationCity: sanitizedAddr.city,
    totalAmount: Number(input.totalAmount),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  batch.set(doc(db, 'orders', orderId), orderPayload);
  batch.set(doc(db, 'orderTracking', orderNumber), trackingPayload);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }

  return {
    ...orderPayload,
    invoiceGeneratedAt: nowIso,
    paymentStatus: 'pending',
    orderStatus: 'placed',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function fetchOrderTrackingFromFirestore(
  orderNumber: string
): Promise<{ order: Order; tracking: OrderTrackingInfo } | null> {
  const cleanNum = orderNumber.trim().toUpperCase();
  const path = `orderTracking/${cleanNum}`;

  try {
    const snap = await getDoc(doc(db, 'orderTracking', cleanNum));
    if (!snap.exists()) return null;
    const data = snap.data();
    const status = String(data.orderStatus || 'placed') as Order['orderStatus'];
    const createdIso = toIsoString(data.createdAt);
    const updatedIso = toIsoString(data.updatedAt);
    const city = String(data.destinationCity || 'Destination Hub');
    const partner = String(data.shippingPartner || 'Blue Dart Express');

    const stages: { stage: string; title: string; loc: string; detail: string }[] = [
      { stage: 'placed', title: 'Order Received', loc: 'Gundbal, Pampore', detail: 'Order confirmed at Kashmir Ayurveda facility.' },
      { stage: 'confirmed', title: 'Quality & Batch Verified', loc: 'Pampore Lab Desk', detail: 'GI-tagged batch seal and protective glass packaging inspected.' },
      { stage: 'processing', title: 'Packed for Dispatch', loc: 'Srinagar Sort Hub', detail: 'Handed over to insured Himalayan cold-chain courier.' },
      { stage: 'shipped', title: `In Transit via ${partner}`, loc: `En route to ${city}`, detail: 'Air/surface express transit across northern corridor.' },
      { stage: 'delivered', title: 'Delivered', loc: city, detail: 'Delivered safely to recipient.' },
    ];
    const activeIdx = Math.max(0, stages.findIndex((s) => s.stage === status));
    const checkpoints: TrackingCheckpoint[] = stages.map((st, idx) => ({
      id: `cp_${idx}`,
      stage: st.stage,
      title: st.title,
      location: st.loc,
      detail: st.detail,
      timestamp: idx <= activeIdx ? updatedIso : '',
      completed: idx <= activeIdx,
      current: idx === activeIdx,
    }));

    const order: Order = {
      id: cleanNum,
      orderNumber: cleanNum,
      invoiceNumber: `INV-${cleanNum}`,
      invoiceGeneratedAt: createdIso,
      userId: data.userId ? String(data.userId) : null,
      customerName: 'Verified Customer',
      customerEmail: '',
      customerPhone: '',
      shippingAddress: {
        fullName: 'Verified Customer',
        phone: '',
        email: '',
        line1: city,
        city,
        state: 'India',
        pincode: '',
      },
      items: [],
      subtotal: Number(data.totalAmount || 0),
      discountAmount: 0,
      couponCode: null,
      shippingCharge: 0,
      gstAmount: 0,
      totalAmount: Number(data.totalAmount || 0),
      paymentMethod: 'cod',
      paymentStatus: status === 'delivered' ? 'paid' : 'pending',
      orderStatus: status,
      trackingNumber: data.trackingNumber ? String(data.trackingNumber) : null,
      shippingPartner: partner,
      createdAt: createdIso,
      updatedAt: updatedIso,
    };

    return {
      order,
      tracking: {
        orderNumber: cleanNum,
        courierPartner: partner,
        trackingNumber: String(data.trackingNumber || `KA-${cleanNum}`),
        currentLocation: checkpoints[activeIdx]?.location || 'Gundbal, Pampore',
        estimatedDelivery: status === 'delivered' ? 'Delivered' : '2–4 Business Days',
        progressPercent: Math.round(((activeIdx + 1) / stages.length) * 100),
        lastSyncedAt: new Date().toISOString(),
        checkpoints,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function submitContactInFirestore(
  payload: Record<string, string>
): Promise<{ ok: boolean; id: string }> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Please sign in with Google in Account to send an enquiry.');
  }

  const contactId = sanitizeId(`cnt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `contacts/${contactId}`;
  try {
    await setDoc(doc(db, 'contacts', contactId), {
      id: contactId,
      userId: fbUser.uid,
      name: clip(payload.name, 120),
      email: clip(payload.email, 160),
      phone: clip(payload.phone || '', 32),
      subject: clip(payload.subject, 200),
      message: clip(payload.message, 2500),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return { ok: true, id: contactId };
}

export async function submitWholesaleInFirestore(
  payload: Record<string, string>
): Promise<{ ok: boolean; id: string }> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Please sign in with Google in Account to submit a wholesale enquiry.');
  }

  const inquiryId = sanitizeId(`whs_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `wholesaleInquiries/${inquiryId}`;
  try {
    await setDoc(doc(db, 'wholesaleInquiries', inquiryId), {
      id: inquiryId,
      userId: fbUser.uid,
      enquiryType: payload.enquiryType || 'wholesale',
      businessName: clip(payload.businessName, 160),
      contactName: clip(payload.contactName, 120),
      phone: clip(payload.phone, 32),
      email: clip(payload.email, 160),
      requiredProducts: clip(payload.requiredProducts, 500),
      requiredQuantity: clip(payload.requiredQuantity, 160),
      message: clip(payload.message || '', 2500),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return { ok: true, id: inquiryId };
}

export async function subscribeNewsletterInFirestore(
  email: string
): Promise<{ ok: boolean; message: string }> {
  const fbUser = auth.currentUser;
  if (!fbUser) {
    throw new Error('Please sign in with Google first to subscribe cleanly.');
  }

  const normalized = clip(email.toLowerCase(), 160);
  const subId = sanitizeId(`sub_${fbUser.uid}`);
  const path = `subscribers/${subId}`;
  try {
    await setDoc(doc(db, 'subscribers', subId), {
      id: subId,
      userId: fbUser.uid,
      email: normalized,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return {
    ok: true,
    message: 'Subscribed to Kashmir Ayurveda wellness notes and seasonal offers.',
  };
}

function buildCategoryFirestorePayload(input: Partial<Category> & { id: string }): Record<string, unknown> {
  const id = sanitizeId(input.id, 'cat');
  const name = clip(input.name || 'Herbal Category', 120) || 'Herbal Category';
  const slug = slugifyForFirestore(input.slug || name, id).slice(0, 140);
  return {
    id,
    name,
    slug,
    description: clip(input.description || '', 1000),
    imageUrl: clip(input.imageUrl || '/src/assets/images/cat_herbs_1795009092952.jpg', 500),
    sortOrder: Number(input.sortOrder ?? 0),
    isActive: input.isActive !== false,
    seoTitle: clip(input.seoTitle || `${name} | Kashmir Ayurveda`, 160),
    seoDescription: clip(input.seoDescription || input.description || '', 320),
  };
}

function buildProductFirestorePayload(
  input: Partial<Product> & { id: string },
  categoryLookup?: Category
): Record<string, unknown> {
  const id = sanitizeId(input.id, 'prod');
  const name = clip(input.name || 'Kashmir Ayurveda Product', 180) || 'Kashmir Ayurveda Product';
  const slug = slugifyForFirestore(input.slug || name, id).slice(0, 200);
  const mrp = Math.max(1, Number(input.mrp || input.sellingPrice || 1));
  const sellingPrice = Math.min(mrp, Math.max(1, Number(input.sellingPrice || mrp)));
  const discountPercent = Math.min(
    100,
    Math.max(0, Math.round(mrp > 0 ? ((mrp - sellingPrice) / mrp) * 100 : 0))
  );
  const shortDescription =
    clip(input.shortDescription || input.description || name, 400) || clip(name, 400);
  const description =
    clip(input.description || shortDescription || name, 4000) || clip(name, 4000);
  const rawImages = Array.isArray(input.images)
    ? input.images
        .filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
        .map((img) => img.trim().slice(0, 250000))
        .slice(0, 20)
    : [];
  const images =
    rawImages.length > 0 ? rawImages : ['/src/assets/images/cat_saffron_1795009090608.jpg'];
  const videos = Array.isArray(input.videos)
    ? input.videos
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= 500)
        .slice(0, 10)
    : [];
  const benefits = Array.isArray(input.benefits)
    ? input.benefits
        .map((b) => clip(String(b), 500))
        .filter(Boolean)
        .slice(0, 20)
    : [];

  return {
    id,
    name,
    slug,
    shortDescription,
    description,
    mrp,
    sellingPrice,
    discountPercent,
    sku: clip(input.sku || id.toUpperCase(), 64) || id.toUpperCase(),
    stockQuantity: Math.max(0, Math.round(Number(input.stockQuantity ?? 20))),
    lowStockThreshold: Math.max(0, Math.round(Number(input.lowStockThreshold ?? 10))),
    categoryId: sanitizeId(input.categoryId || categoryLookup?.id || 'cat_saffron', 'cat'),
    categoryName: clip(input.categoryName || categoryLookup?.name || '', 120),
    categorySlug: clip(input.categorySlug || categoryLookup?.slug || '', 140),
    weight: clip(input.weight || '', 80),
    variants: Array.isArray(input.variants) ? input.variants.slice(0, 20) : [],
    images,
    videos,
    ingredients: clip(input.ingredients || '', 1500),
    usageInstructions: clip(input.usageInstructions || '', 1500),
    benefits,
    specifications: Array.isArray(input.specifications) ? input.specifications.slice(0, 25) : [],
    ratingAvg: Math.min(5, Math.max(0, Number(input.ratingAvg ?? 4.9))),
    reviewCount: Math.max(0, Math.round(Number(input.reviewCount ?? 0))),
    seoTitle: clip(input.seoTitle || `${name} | Kashmir Ayurveda`, 160),
    seoDescription: clip(input.seoDescription || shortDescription, 320),
    relatedIds: Array.isArray(input.relatedIds)
      ? input.relatedIds.map((r) => String(r)).slice(0, 20)
      : [],
    isFeatured: Boolean(input.isFeatured),
    isBestSeller: Boolean(input.isBestSeller),
    isNewArrival: Boolean(input.isNewArrival),
    isSpecialOffer: Boolean(input.isSpecialOffer),
    isActive: input.isActive !== false,
    createdAt:
      typeof input.createdAt === 'string' && input.createdAt
        ? input.createdAt
        : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function fetchAllAdminCategoriesFromFirestore(): Promise<Category[]> {
  if (!isBootstrappedAdmin(auth.currentUser)) return [];
  const path = 'categories';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs
      .map((d) => mapFirestoreCategoryDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAdminProductsFromFirestore(): Promise<Product[]> {
  if (!isBootstrappedAdmin(auth.currentUser)) return [];
  const path = 'products';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs
      .map((d) => mapFirestoreProductDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCategoryInFirestore(
  input: Partial<Category> & { id?: string }
): Promise<Category> {
  if (!isBootstrappedAdmin(auth.currentUser)) {
    throw new Error('Admin authentication required for cloud category sync.');
  }
  const catId = sanitizeId(
    input.id || `cat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    'cat'
  );
  const payload = buildCategoryFirestorePayload({ ...input, id: catId });
  const path = `categories/${catId}`;
  try {
    await setDoc(doc(db, 'categories', catId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return mapFirestoreCategoryDoc(catId, payload);
}

export async function deleteCategoryInFirestore(categoryId: string): Promise<void> {
  if (!isBootstrappedAdmin(auth.currentUser)) return;
  const cleanId = sanitizeId(categoryId, 'cat');
  const path = `categories/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'categories', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveProductInFirestore(
  input: Partial<Product> & { id?: string },
  categoryLookup?: Category
): Promise<Product> {
  if (!isBootstrappedAdmin(auth.currentUser)) {
    throw new Error('Admin authentication required for cloud product sync.');
  }
  const prodId = sanitizeId(
    input.id || `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    'prod'
  );
  const payload = buildProductFirestorePayload({ ...input, id: prodId }, categoryLookup);
  const path = `products/${prodId}`;
  try {
    await setDoc(doc(db, 'products', prodId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return mapFirestoreProductDoc(prodId, payload);
}

export async function deleteProductInFirestore(productId: string): Promise<void> {
  if (!isBootstrappedAdmin(auth.currentUser)) return;
  const cleanId = sanitizeId(productId, 'prod');
  const path = `products/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'products', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncCatalogToFirestore(
  categories: Category[],
  products: Product[]
): Promise<{ categoriesSynced: number; productsSynced: number }> {
  if (!isBootstrappedAdmin(auth.currentUser)) {
    throw new Error('Sign in with Google Admin (kashmirveda@gmail.com) to sync catalog to cloud.');
  }
  const catById = new Map(categories.map((c) => [c.id, c]));
  const operations: { col: 'categories' | 'products'; id: string; payload: Record<string, unknown> }[] = [];

  for (const cat of categories) {
    const payload = buildCategoryFirestorePayload(cat);
    operations.push({ col: 'categories', id: String(payload.id), payload });
  }
  for (const prod of products) {
    const payload = buildProductFirestorePayload(prod, catById.get(prod.categoryId));
    operations.push({ col: 'products', id: String(payload.id), payload });
  }

  // Commit in chunks cleanly under Firestore's 500 writes/batch cap
  const CHUNK_SIZE = 350;
  for (let i = 0; i < operations.length; i += CHUNK_SIZE) {
    const slice = operations.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const op of slice) {
      batch.set(doc(db, op.col, op.id), op.payload);
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }

  return {
    categoriesSynced: categories.length,
    productsSynced: products.length,
  };
}
