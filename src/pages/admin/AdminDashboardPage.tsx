import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCircle2,
  CloudUpload,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  Film,
  FolderTree,
  Lock,
  LogOut,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { auth } from '../../firebase';
import { api, formatINR, mergeAdminOrders } from '../../lib/api';
import {
  fetchAllAdminProductsFromFirestore,
  isBootstrappedAdmin,
  subscribeAdminOrdersFromFirestore,
} from '../../lib/firestoreStore';
import { useOrderStatusNotification } from '../../hooks/useOrderStatusNotification';
import { useStore } from '../../context/StoreContext';
import { InvoiceModal } from '../../components/InvoiceAndLabel';
import { AdminProductEditor } from './AdminProductEditor';
import {
  AdminCategoriesSection,
  AdminEnquiriesSection,
  AdminMarketingSection,
  AdminOrdersSection,
  AdminSettingsAndShippingSection,
} from './AdminSections';
import { NotificationSettingsSection } from './NotificationSettingsSection';
import { AdminVideoSection } from './AdminVideoSection';
import { PaymentAndShippingSection } from './PaymentAndShippingSection';
import type {
  AdminDashboardData,
  Banner,
  BlogPost,
  Category,
  ContactEnquiry,
  Coupon,
  Order,
  PincodeRule,
  Product,
  Review,
  SiteSettings,
  StorefrontVideo,
  User,
  WholesaleEnquiry,
} from '../../types';

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'categories'
  | 'marketing'
  | 'videos'
  | 'integrations'
  | 'enquiries'
  | 'notifications'
  | 'settings';

export function AdminDashboardPage() {
  const {
    user,
    setUser,
    signInWithGoogle,
    signOut,
    refreshStorefront,
    notify,
    products: storefrontProducts,
    categories: storefrontCategories,
    settings: storefrontSettings,
  } = useStore();
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [backendOffline, setBackendOffline] = useState(false);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncingOrders, setSyncingOrders] = useState(false);
  const [syncingCatalog, setSyncingCatalog] = useState(false);

  const expressOrdersRef = useRef<Order[]>([]);
  const firestoreOrdersRef = useRef<Order[]>([]);
  const seenOrderKeysRef = useRef<Set<string>>(new Set());
  const initialSyncDoneRef = useRef(false);
  const catalogCloudSyncedRef = useRef(false);

  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [customers, setCustomers] = useState<(User & { orderCount: number; totalSpent: number })[]>(
    []
  );
  const [wholesale, setWholesale] = useState<WholesaleEnquiry[]>([]);
  const [contact, setContact] = useState<ContactEnquiry[]>([]);
  const [newsletter, setNewsletter] = useState<{ id: string; email: string; created_at: string }[]>(
    []
  );
  const [abandonedCarts, setAbandonedCarts] = useState<
    {
      id: string;
      sessionId: string;
      customerEmail: string;
      customerPhone: string;
      items: { name: string; quantity: number; price: number }[];
      subtotal: number;
      recovered: boolean;
      updatedAt: string;
    }[]
  >([]);
  const [pincodes, setPincodes] = useState<PincodeRule[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [videos, setVideos] = useState<StorefrontVideo[]>([]);
  const [adminSettings, setAdminSettings] = useState<SiteSettings | null>(null);

  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined);
  const [productSearch, setProductSearch] = useState('');
  const [invoiceModal, setInvoiceModal] = useState<{
    order: Order;
    mode: 'invoice' | 'label';
  } | null>(null);

  const buildFallbackDashboard = useCallback(
    (mergedOrders: Order[], catalogProducts: Product[]): AdminDashboardData => {
      const nonCancelled = mergedOrders.filter((o) => o.orderStatus !== 'cancelled');
      const salesMap = new Map<string, { revenue: number; orders: number }>();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400 * 1000).toISOString().slice(0, 10);
        salesMap.set(d, { revenue: 0, orders: 0 });
      }
      for (const ord of nonCancelled) {
        const day = (ord.createdAt || '').slice(0, 10);
        const cur = salesMap.get(day);
        if (cur) {
          cur.revenue += Number(ord.totalAmount || 0);
          cur.orders += 1;
        }
      }
      const lowStockProducts = catalogProducts.filter(
        (p) => p.stockQuantity <= p.lowStockThreshold
      );
      const pendingOrders = mergedOrders.filter((o) =>
        ['placed', 'confirmed', 'processing'].includes(o.orderStatus)
      ).length;
      const totalSales = nonCancelled.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      const uniqueEmails = new Set(
        mergedOrders.map((o) => (o.customerEmail || '').toLowerCase()).filter(Boolean)
      );

      return {
        kpis: {
          totalSales,
          totalOrders: nonCancelled.length,
          totalCustomers: uniqueEmails.size,
          totalProducts: catalogProducts.length,
          pendingOrders,
          lowStockCount: lowStockProducts.length,
        },
        salesByDay: Array.from(salesMap.entries()).map(([date, val]) => ({
          date,
          revenue: val.revenue,
          orders: val.orders,
        })),
        salesByCategory: [],
        lowStockProducts,
        recentOrders: mergedOrders.slice(0, 8),
      };
    },
    []
  );

  const announceNewIncomingOrders = useCallback(
    (merged: Order[]) => {
      if (!initialSyncDoneRef.current) {
        merged.forEach((o) => seenOrderKeysRef.current.add(o.orderNumber || o.id));
        initialSyncDoneRef.current = true;
        return;
      }
      for (const ord of merged) {
        const key = ord.orderNumber || ord.id;
        if (!seenOrderKeysRef.current.has(key)) {
          seenOrderKeysRef.current.add(key);
          if (ord.orderStatus === 'placed') {
            notify(
              `New website order ${ord.orderNumber} from ${ord.customerName} (${formatINR(ord.totalAmount)}) — ready to accept.`,
              'info'
            );
          }
        }
      }
    },
    [notify]
  );

  const loadAllAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const results = await Promise.allSettled([
        api.adminDashboard(),
        api.adminGetProducts(),
        api.adminGetCategories(),
        api.adminGetOrders(),
        api.adminGetCoupons(),
        api.adminGetBanners(),
        api.adminGetReviews(),
        api.adminGetCustomers(),
        api.adminGetEnquiries(),
        api.adminGetPincodes(),
        api.adminGetBlogs(),
        api.adminGetVideos(),
        api.adminGetSettings(),
      ]);

      const [
        dashRes,
        prodRes,
        catRes,
        ordRes,
        cpnRes,
        banRes,
        revRes,
        custRes,
        enqRes,
        pinRes,
        blgRes,
        vidRes,
        setRes,
      ] = results;

      const resolvedProducts =
        prodRes.status === 'fulfilled' ? prodRes.value.products : storefrontProducts;
      const resolvedCategories =
        catRes.status === 'fulfilled' ? catRes.value.categories : storefrontCategories;

      setProducts(resolvedProducts);
      setCategories(resolvedCategories);

      if (
        !catalogCloudSyncedRef.current &&
        isBootstrappedAdmin(auth.currentUser) &&
        resolvedProducts.length > 0
      ) {
        catalogCloudSyncedRef.current = true;
        fetchAllAdminProductsFromFirestore()
          .then((fsProducts) => {
            if (fsProducts.length < resolvedProducts.length) {
              return api.adminSyncCatalogToCloud(resolvedCategories, resolvedProducts);
            }
            return null;
          })
          .catch(() => {});
      }

      let mergedOrders: Order[] = firestoreOrdersRef.current;
      if (ordRes.status === 'fulfilled') {
        expressOrdersRef.current = ordRes.value.orders;
        mergedOrders = mergeAdminOrders(ordRes.value.orders, firestoreOrdersRef.current);
      }
      setOrders(mergedOrders);
      announceNewIncomingOrders(mergedOrders);
      setLastSyncedAt(new Date().toISOString());

      if (dashRes.status === 'fulfilled') {
        setDashboard({
          ...dashRes.value,
          recentOrders:
            mergedOrders.length > 0 ? mergedOrders.slice(0, 8) : dashRes.value.recentOrders,
        });
        setBackendOffline(false);
      } else {
        const msg =
          dashRes.reason instanceof Error ? dashRes.reason.message : 'Failed to load admin console';
        if (msg.includes('API unavailable') || msg.includes('404')) {
          setBackendOffline(true);
        } else if (!msg.includes('401')) {
          notify(msg, 'error');
        }
        setDashboard(buildFallbackDashboard(mergedOrders, resolvedProducts));
      }

      if (cpnRes.status === 'fulfilled') setCoupons(cpnRes.value.coupons);
      if (banRes.status === 'fulfilled') setBanners(banRes.value.banners);
      if (revRes.status === 'fulfilled') setReviews(revRes.value.reviews);
      if (custRes.status === 'fulfilled') setCustomers(custRes.value.customers);
      if (enqRes.status === 'fulfilled') {
        setWholesale(enqRes.value.wholesale);
        setContact(enqRes.value.contact);
        setNewsletter(enqRes.value.newsletter);
        setAbandonedCarts(enqRes.value.abandonedCarts);
      }
      if (pinRes.status === 'fulfilled') setPincodes(pinRes.value.pincodes);
      if (blgRes.status === 'fulfilled') setBlogs(blgRes.value.posts);
      if (vidRes.status === 'fulfilled') setVideos(vidRes.value.videos);
      if (setRes.status === 'fulfilled') {
        setAdminSettings(setRes.value.settings);
      } else {
        setAdminSettings((prev) => prev || storefrontSettings);
      }

      await refreshStorefront();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load admin console';
      notify(msg, 'error');
    } finally {
      setLoadingData(false);
    }
  }, [
    announceNewIncomingOrders,
    buildFallbackDashboard,
    notify,
    refreshStorefront,
    storefrontCategories,
    storefrontProducts,
    storefrontSettings,
  ]);

  const syncOrdersOnly = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) setSyncingOrders(true);
      try {
        const [ordRes, dashRes] = await Promise.allSettled([
          api.adminGetOrders(),
          api.adminDashboard(),
        ]);

        let merged = mergeAdminOrders(expressOrdersRef.current, firestoreOrdersRef.current);
        if (ordRes.status === 'fulfilled') {
          expressOrdersRef.current = ordRes.value.orders;
          merged = mergeAdminOrders(ordRes.value.orders, firestoreOrdersRef.current);
        }
        setOrders(merged);
        announceNewIncomingOrders(merged);
        setLastSyncedAt(new Date().toISOString());

        if (dashRes.status === 'fulfilled') {
          setDashboard({
            ...dashRes.value,
            recentOrders:
              merged.length > 0 ? merged.slice(0, 8) : dashRes.value.recentOrders,
          });
        } else {
          setDashboard((prev) =>
            prev
              ? {
                  ...prev,
                  kpis: {
                    ...prev.kpis,
                    totalOrders: Math.max(
                      prev.kpis.totalOrders,
                      merged.filter((o) => o.orderStatus !== 'cancelled').length
                    ),
                    pendingOrders: merged.filter((o) =>
                      ['placed', 'confirmed', 'processing'].includes(o.orderStatus)
                    ).length,
                  },
                  recentOrders: merged.slice(0, 8),
                }
              : buildFallbackDashboard(merged, products.length > 0 ? products : storefrontProducts)
          );
        }
      } finally {
        if (showSpinner) setSyncingOrders(false);
      }
    },
    [announceNewIncomingOrders, buildFallbackDashboard, products, storefrontProducts]
  );

  useEffect(() => {
    if (user?.role !== 'admin') return;
    loadAllAdminData();

    const unsubscribeFs = subscribeAdminOrdersFromFirestore(
      (fsOrders) => {
        firestoreOrdersRef.current = fsOrders;
        const merged = mergeAdminOrders(expressOrdersRef.current, fsOrders);
        setOrders(merged);
        announceNewIncomingOrders(merged);
        setLastSyncedAt(new Date().toISOString());
        setDashboard((prev) =>
          prev
            ? {
                ...prev,
                kpis: {
                  ...prev.kpis,
                  pendingOrders: merged.filter((o) =>
                    ['placed', 'confirmed', 'processing'].includes(o.orderStatus)
                  ).length,
                },
                recentOrders: merged.slice(0, 8),
              }
            : prev
        );
      },
      () => {
        // Ignore transient Firestore listener warning if Express-only session is active
      }
    );

    return () => {
      unsubscribeFs();
    };
  }, [user, loadAllAdminData, announceNewIncomingOrders]);

  useEffect(() => {
    if (user?.role !== 'admin' || !autoSyncEnabled) return;
    const timer = window.setInterval(() => {
      void syncOrdersOnly(false);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [user, autoSyncEnabled, syncOrdersOnly]);

  const {
    updatingOrderId,
    triggerStatusUpdate,
  } = useOrderStatusNotification({
    onReload: async () => {
      await syncOrdersOnly(false);
    },
    notify,
  });

  const incomingOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'placed'),
    [orders]
  );

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const res = await api.login({
        email: loginEmail,
        password: loginPassword,
        adminOnly: true,
      });
      setUser(res.user);
      notify(`Signed in to Kashmir Ayurveda Admin Console`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Admin authentication failed', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#07242C] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl border border-[#D2DEE6] p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[#0D3B49] text-[#E6AA3A] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-3xl font-semibold text-[#0F1F28]">
              Kashmir Ayurveda Admin
            </h1>
            <p className="text-xs text-[#3E5360]">
              Secure Store Management Portal · Gundbal, Pampore
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              setAuthLoading(true);
              try {
                const signed = await signInWithGoogle();
                if (signed.role !== 'admin') {
                  await signOut();
                  notify('This Google account is not authorized as a Kashmir Ayurveda store admin.', 'error');
                } else {
                  notify('Signed in with Google Admin account');
                }
              } catch (err) {
                notify(err instanceof Error ? err.message : 'Google Admin sign-in failed', 'error');
              } finally {
                setAuthLoading(false);
              }
            }}
            disabled={authLoading}
            className="w-full py-2.5 px-4 bg-white border border-[#D2DEE6] hover:border-[#0D3B49] hover:bg-[#F6F9FB] text-[#0F1F28] text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            Continue with Google (Admin)
          </button>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@kashmirayurveda.in"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-[#0D3B49] text-white text-sm font-semibold rounded-lg hover:bg-[#155464] cursor-pointer"
            >
              {authLoading ? 'Verifying...' : 'Sign In to Admin Dashboard'}
            </button>
          </form>

          <div className="text-center pt-1">
            <Link to="/" className="text-xs text-[#647987] hover:text-[#0F1F28]">
              ← Return to Customer Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const maxDayRev = Math.max(1, ...(dashboard?.salesByDay.map((d) => d.revenue) || [1]));
  const maxCatRev = Math.max(1, ...(dashboard?.salesByCategory.map((c) => c.revenue) || [1]));

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F6F9FB] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#07242C] text-[#F6F9FB] shrink-0 flex flex-col justify-between p-5 border-r border-[#155464] no-print">
        <div className="space-y-6">
          <div>
            <p className="font-display text-2xl font-semibold text-white">Kashmir Ayurveda</p>
            <p className="text-[11px] uppercase tracking-widest text-[#E6AA3A] mt-0.5">
              Admin Console
            </p>
          </div>

          <nav className="space-y-1 text-sm">
            {[
              { id: 'overview', label: 'Dashboard', icon: BarChart3 },
              { id: 'products', label: 'Products', icon: Package },
              { id: 'orders', label: 'Orders & Invoices', icon: ShoppingCart },
              { id: 'categories', label: 'Categories', icon: FolderTree },
              { id: 'marketing', label: 'Banners & Coupons', icon: Megaphone },
              { id: 'videos', label: 'Videos & Media', icon: Film },
              { id: 'integrations', label: 'Payments & Shipping', icon: CreditCard },
              { id: 'enquiries', label: 'B2B, Customers & Carts', icon: MessageSquare },
              { id: 'notifications', label: 'Notification Settings', icon: Bell },
              { id: 'settings', label: 'Pincodes, SEO & Site', icon: Settings },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#0D3B49] text-[#E6AA3A]'
                    : 'text-[#F6F9FB]/75 hover:bg-[#0D3B49]/60 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'orders' && incomingOrders.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-[#E6AA3A] text-[#07242C] text-[10px] font-bold tabular-nums shrink-0">
                    {incomingOrders.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-[#155464] space-y-2 text-xs">
          <a
            href="/api/admin/php-website.zip"
            download="kashmir-ayurveda-php-website.zip"
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#E6AA3A] text-[#07242C] font-bold hover:bg-[#edb952]"
          >
            <Download className="w-3.5 h-3.5 shrink-0" /> Download PHP Website (.zip)
          </a>
          <Link
            to="/"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#F6F9FB]/80 hover:bg-[#0D3B49]"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Live Storefront
          </Link>
          <button
            type="button"
            onClick={async () => {
              await signOut();
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[#F6F9FB]/80 hover:bg-[#0D3B49] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out ({user.name.split(' ')[0]})
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
        {backendOffline && (
          <div className="mb-6 p-5 rounded-xl bg-white border border-[#D2DEE6] space-y-2">
            <p className="font-display text-2xl font-semibold text-[#0F1F28]">
              Running on Firebase Cloud Mode
            </p>
            <p className="text-xs text-[#3E5360] leading-relaxed">
              Your customer storefront, product catalog, Google Auth, orders, reviews, and enquiries are running live via Firebase Firestore. Node.js SQLite analytics &amp; local PHP zip export activate automatically when running <span className="font-mono">node server.js</span>.
            </p>
          </div>
        )}
        {loadingData && !dashboard ? (
          <div className="space-y-4">
            <div className="h-24 bg-[#EBF1F5] rounded-xl animate-pulse" />
            <div className="h-64 bg-[#EBF1F5] rounded-xl animate-pulse" />
          </div>
        ) : (
          <>
            {activeTab === 'overview' && dashboard && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F1F28]">
                      Store Overview
                    </h1>
                    <p className="text-xs text-[#3E5360]">
                      Live inventory, automatic website order feed, and revenue telemetry
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAutoSyncEnabled((v) => !v)}
                      className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                        autoSyncEnabled
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-white border-[#D2DEE6] text-[#3E5360]'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          autoSyncEnabled ? 'bg-emerald-600 animate-pulse' : 'bg-[#647987]'
                        }`}
                      />
                      {autoSyncEnabled ? 'Auto-Sync Live' : 'Auto-Sync Paused'}
                    </button>
                    <button
                      type="button"
                      disabled={syncingOrders}
                      onClick={() => void syncOrdersOnly(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#D2DEE6] text-[#0F1F28] text-xs font-semibold rounded-lg hover:bg-[#F6F9FB] cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${syncingOrders ? 'animate-spin' : ''}`} />
                      {syncingOrders ? 'Syncing...' : 'Sync Orders'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Add New Product
                    </button>
                  </div>
                </div>

                {/* KPI Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Sales', value: formatINR(dashboard.kpis.totalSales) },
                    { label: 'Total Orders', value: String(dashboard.kpis.totalOrders) },
                    { label: 'Registered Customers', value: String(dashboard.kpis.totalCustomers) },
                    { label: 'Catalog Products', value: String(dashboard.kpis.totalProducts) },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-white p-5 rounded-xl border border-[#D2DEE6]"
                    >
                      <p className="text-xs text-[#647987] font-medium">{kpi.label}</p>
                      <p className="text-2xl sm:text-3xl font-bold text-[#0F1F28] mt-1 tabular-nums">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Incoming Website Orders — Automatic Acceptance Queue */}
                <section className="bg-white p-6 rounded-xl border border-[#243D32]/25 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                      <div>
                        <h2 className="font-display text-2xl font-semibold text-[#0F1F28]">
                          Incoming Website Orders — Awaiting Acceptance ({incomingOrders.length})
                        </h2>
                        <p className="text-xs text-[#647987]">
                          {lastSyncedAt
                            ? `Auto-refreshing live website orders · Last synced ${new Date(
                                lastSyncedAt
                              ).toLocaleTimeString('en-IN')}`
                            : 'Orders placed on the storefront appear here automatically.'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-[#0D3B49] hover:underline cursor-pointer"
                    >
                      Open Order Management →
                    </button>
                  </div>

                  {incomingOrders.length === 0 ? (
                    <div className="bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg px-4 py-3 text-xs text-[#3E5360]">
                      All incoming website orders have been reviewed. New orders placed on the website will appear here automatically with one-click Accept Order.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {incomingOrders.map((ord) => {
                        const isUpdating = updatingOrderId === ord.id;
                        return (
                          <div
                            key={`dash-accept-${ord.id}`}
                            className="bg-[#FAF9F6] border border-[#D2DEE6] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-mono font-bold text-sm text-[#0F1F28]">
                                  {ord.orderNumber}
                                </span>
                                <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                                  New Website Order
                                </span>
                                <span className="text-xs text-[#647987]">
                                  {ord.paymentMethod.toUpperCase()} · {ord.paymentStatus}
                                </span>
                                <span className="text-xs text-[#647987]">
                                  {new Date(ord.createdAt).toLocaleString('en-IN')}
                                </span>
                              </div>
                              <p className="text-xs text-[#3E5360]">
                                <span className="font-semibold text-[#0F1F28]">{ord.customerName}</span> ({ord.customerPhone}) ·{' '}
                                {ord.shippingAddress.city}, {ord.shippingAddress.state} –{' '}
                                {ord.shippingAddress.pincode}
                              </p>
                              <p className="text-[11px] text-[#647987] truncate">
                                {ord.items
                                  .map((i) => `${i.name} (${i.variantLabel}) × ${i.quantity}`)
                                  .join(' · ')}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                              <span className="font-bold text-base text-[#0F1F28] tabular-nums mr-1">
                                {formatINR(ord.totalAmount)}
                              </span>
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => void triggerStatusUpdate(ord, 'confirmed')}
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#243D32] hover:bg-[#1A2E25] text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {isUpdating ? 'Accepting...' : 'Accept Order'}
                              </button>
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => void triggerStatusUpdate(ord, 'cancelled')}
                                className="px-3 py-2 border border-red-200 bg-white text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                              >
                                Reject
                              </button>
                              <button
                                type="button"
                                onClick={() => setInvoiceModal({ order: ord, mode: 'invoice' })}
                                className="inline-flex items-center gap-1 px-3 py-2 border border-[#D2DEE6] bg-white text-xs font-semibold rounded-lg hover:bg-[#F6F9FB] cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" /> Bill
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Sales Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-[#D2DEE6] space-y-4">
                    <h2 className="font-display text-2xl font-semibold text-[#0F1F28]">
                      7-Day Revenue Analytics
                    </h2>
                    <div className="h-48 flex items-end gap-3 pt-4">
                      {dashboard.salesByDay.map((day) => {
                        const pct = Math.max(6, Math.round((day.revenue / maxDayRev) * 100));
                        return (
                          <div key={day.date} className="flex-1 flex flex-col items-center gap-2">
                            <span className="text-[10px] font-mono text-[#3E5360] tabular-nums">
                              {day.revenue > 0 ? formatINR(day.revenue) : '₹0'}
                            </span>
                            <div className="w-full bg-[#EBF1F5] rounded-t-md h-32 flex items-end overflow-hidden">
                              <div
                                className="w-full bg-[#0D3B49] rounded-t-md transition-all"
                                style={{ height: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-mono text-[#647987]">
                              {day.date.slice(5)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-[#D2DEE6] space-y-4">
                    <h2 className="font-display text-2xl font-semibold text-[#0F1F28]">
                      Revenue by Category
                    </h2>
                    <div className="space-y-3">
                      {dashboard.salesByCategory.map((cat) => (
                        <div key={cat.category} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#0F1F28]">{cat.category}</span>
                            <span className="font-mono tabular-nums text-[#3E5360]">
                              {formatINR(cat.revenue)}
                            </span>
                          </div>
                          <div className="h-2 bg-[#EBF1F5] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#C97A16] rounded-full"
                              style={{ width: `${Math.round((cat.revenue / maxCatRev) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Low Stock Alerts & Recent Orders */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-[#D2DEE6] space-y-3">
                    <h2 className="font-display text-2xl font-semibold text-[#0F1F28] flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-[#C97A16]" />
                      Low Stock Alerts ({dashboard.lowStockProducts.length})
                    </h2>
                    {dashboard.lowStockProducts.length === 0 ? (
                      <p className="text-xs text-[#3E5360]">All products are well stocked.</p>
                    ) : (
                      <div className="divide-y divide-[#EBF1F5] text-xs">
                        {dashboard.lowStockProducts.map((p) => (
                          <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                            <div>
                              <p className="font-semibold text-[#0F1F28]">{p.name}</p>
                              <p className="font-mono text-[#647987]">{p.sku}</p>
                            </div>
                            <span className="font-mono font-bold text-red-700 tabular-nums">
                              {p.stockQuantity} left
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-[#D2DEE6] space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-2xl font-semibold text-[#0F1F28]">
                        Recent Orders
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="text-xs font-semibold text-[#0D3B49] hover:underline cursor-pointer"
                      >
                        Manage All
                      </button>
                    </div>
                    <div className="divide-y divide-[#EBF1F5] text-xs">
                      {(orders.length > 0 ? orders : dashboard.recentOrders).slice(0, 6).map((o) => (
                        <div key={o.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0 truncate">
                            <span className="font-mono font-bold text-[#0F1F28]">
                              {o.orderNumber}
                            </span>{' '}
                            · {o.customerName}
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="capitalize text-[#3E5360]">
                              {o.orderStatus.replace('_', ' ')}
                            </span>
                            <span className="font-bold tabular-nums">{formatINR(o.totalAmount)}</span>
                            {o.orderStatus === 'placed' && (
                              <button
                                type="button"
                                disabled={updatingOrderId === o.id}
                                onClick={() => void triggerStatusUpdate(o, 'confirmed')}
                                className="px-2.5 py-1 bg-[#243D32] hover:bg-[#1A2E25] text-white text-[11px] font-semibold rounded cursor-pointer disabled:opacity-50"
                              >
                                {updatingOrderId === o.id ? '...' : 'Accept'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
                    Product Catalog ({products.length})
                  </h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="search"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Search product or SKU..."
                      className="px-3.5 py-2 text-xs bg-white border border-[#D2DEE6] rounded-lg"
                    />
                    <button
                      type="button"
                      disabled={syncingCatalog}
                      onClick={async () => {
                        setSyncingCatalog(true);
                        try {
                          const res = await api.adminSyncCatalogToCloud(categories, products);
                          notify(
                            `Synced ${res.productsSynced} products & ${res.categoriesSynced} categories to cloud storage.`
                          );
                        } catch (err) {
                          notify(
                            err instanceof Error
                              ? err.message
                              : 'Sign in with Google Admin (kashmirveda@gmail.com) to sync catalog to cloud.',
                            'error'
                          );
                        } finally {
                          setSyncingCatalog(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#D2DEE6] hover:bg-[#F6F9FB] text-[#0F1F28] text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-60"
                    >
                      <CloudUpload className="w-4 h-4 text-[#0D3B49]" />
                      {syncingCatalog ? 'Syncing...' : 'Sync Catalog to Cloud'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Add Product
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-[#D2DEE6] rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F6F9FB] border-b border-[#D2DEE6] text-[#647987] uppercase">
                      <tr>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">SKU</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4 text-right">MRP / Price</th>
                        <th className="py-3 px-4 text-right">Stock</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBF1F5]">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-[#F6F9FB]/60">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="w-10 h-10 rounded object-cover bg-[#EBF1F5]"
                              />
                              <div>
                                <p className="font-semibold text-[#0F1F28]">{p.name}</p>
                                <p className="text-[11px] text-[#647987]">
                                  {p.isActive ? 'Active' : 'Inactive'} · {p.weight}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono">{p.sku}</td>
                          <td className="py-3 px-4">{p.categoryName}</td>
                          <td className="py-3 px-4 text-right tabular-nums">
                            <span className="text-[#647987] line-through mr-1.5">
                              {formatINR(p.mrp)}
                            </span>
                            <span className="font-bold text-[#0F1F28]">
                              {formatINR(p.sellingPrice)}
                            </span>
                          </td>
                          <td
                            className={`py-3 px-4 text-right font-mono font-bold tabular-nums ${
                              p.stockQuantity <= p.lowStockThreshold
                                ? 'text-red-700'
                                : 'text-[#0D3B49]'
                            }`}
                          >
                            {p.stockQuantity}
                          </td>
                          <td className="py-3 px-4 text-right space-x-3">
                            <button
                              type="button"
                              onClick={() => setEditingProduct(p)}
                              className="font-semibold text-[#0D3B49] hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.adminDeleteProduct(p.id);
                                notify('Product deleted');
                                await loadAllAdminData();
                              }}
                              className="text-red-700 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 inline" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <AdminOrdersSection
                orders={orders}
                courierPartners={[
                  ...(adminSettings?.shippingIntegrations?.customCouriers?.map((c) => c.name) || []),
                  ...(adminSettings?.defaultShippingPartner
                    ? [adminSettings.defaultShippingPartner]
                    : []),
                ]}
                onReload={() => syncOrdersOnly(true)}
                onOpenInvoice={(order, mode) => setInvoiceModal({ order, mode })}
                notify={notify}
                autoSyncEnabled={autoSyncEnabled}
                onToggleAutoSync={() => setAutoSyncEnabled((v) => !v)}
                lastSyncedAt={lastSyncedAt}
              />
            )}

            {activeTab === 'categories' && (
              <AdminCategoriesSection
                categories={categories}
                onReload={loadAllAdminData}
                notify={notify}
              />
            )}

            {activeTab === 'marketing' && (
              <AdminMarketingSection
                coupons={coupons}
                banners={banners}
                reviews={reviews}
                onReload={loadAllAdminData}
                notify={notify}
              />
            )}

            {activeTab === 'videos' && (
              <AdminVideoSection
                videos={videos}
                products={products}
                onReload={loadAllAdminData}
                notify={notify}
              />
            )}

            {activeTab === 'integrations' && adminSettings && (
              <PaymentAndShippingSection
                settings={adminSettings}
                onReload={loadAllAdminData}
                notify={notify}
              />
            )}

            {activeTab === 'enquiries' && (
              <AdminEnquiriesSection
                wholesale={wholesale}
                contact={contact}
                newsletter={newsletter}
                abandonedCarts={abandonedCarts}
                customers={customers}
                onReload={loadAllAdminData}
                notify={notify}
              />
            )}

            {activeTab === 'notifications' && adminSettings && (
              <NotificationSettingsSection
                settings={adminSettings}
                onReload={loadAllAdminData}
                notify={notify}
              />
            )}

            {activeTab === 'settings' && adminSettings && (
              <AdminSettingsAndShippingSection
                settings={adminSettings}
                pincodes={pincodes}
                blogs={blogs}
                user={user}
                onReload={loadAllAdminData}
                notify={notify}
              />
            )}
          </>
        )}
      </main>

      {editingProduct !== undefined && (
        <AdminProductEditor
          product={editingProduct}
          categories={categories}
          allProducts={products}
          onClose={() => setEditingProduct(undefined)}
          onSaved={loadAllAdminData}
          notify={notify}
        />
      )}

      {invoiceModal && adminSettings && (
        <InvoiceModal
          order={invoiceModal.order}
          settings={adminSettings}
          mode={invoiceModal.mode}
          onClose={() => setInvoiceModal(null)}
        />
      )}
    </div>
  );
}
