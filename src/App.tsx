import { Component, Suspense, lazy, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { StoreProvider } from './context/StoreContext';
import { LanguageProvider } from './context/LanguageContext';
import { Layout } from './components/Layout';
import { DefaultSeoMeta } from './components/SeoMetaManager';
import { HomePage } from './pages/HomePage';

const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CartPage = lazy(() =>
  import('./pages/CartAndWishlistPages').then((m) => ({ default: m.CartPage }))
);
const WishlistPage = lazy(() =>
  import('./pages/CartAndWishlistPages').then((m) => ({ default: m.WishlistPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderSuccessAndTrackPages').then((m) => ({ default: m.OrderConfirmationPage }))
);
const TrackOrderPage = lazy(() =>
  import('./pages/OrderSuccessAndTrackPages').then((m) => ({ default: m.TrackOrderPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const WholesalePage = lazy(() =>
  import('./pages/WholesalePage').then((m) => ({ default: m.WholesalePage }))
);
const KashmiriSaffronLandingPage = lazy(() =>
  import('./pages/KashmiriSaffronLandingPage').then((m) => ({
    default: m.KashmiriSaffronLandingPage,
  }))
);
const AboutPage = lazy(() =>
  import('./pages/ContentPages').then((m) => ({ default: m.AboutPage }))
);
const BlogPage = lazy(() =>
  import('./pages/ContentPages').then((m) => ({ default: m.BlogPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContentPages').then((m) => ({ default: m.ContactPage }))
);
const FaqPage = lazy(() => import('./pages/ContentPages').then((m) => ({ default: m.FaqPage })));
const PolicyPage = lazy(() =>
  import('./pages/ContentPages').then((m) => ({ default: m.PolicyPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function ScrollToLocation() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF6F0] text-[#222222] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#EFE9E0] rounded-[22px] p-8 text-center space-y-4 shadow-[0_4px_20px_-6px_rgba(28,25,23,0.07)]">
            <h1 className="font-display text-3xl font-semibold text-[#B90E2E]">Kashmir Ayurveda</h1>
            <p className="text-sm text-[#5E5752]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-6 py-2.5 bg-[#B90E2E] hover:bg-[#9A0A25] text-white text-sm font-semibold rounded-full cursor-pointer transition-colors"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}


export default function App() {
  return (
    <AppErrorBoundary>
      <HelmetProvider>
        <BrowserRouter>
          <ScrollToLocation />
          <LanguageProvider>
            <StoreProvider>
              <DefaultSeoMeta />
              <Suspense
                fallback={
                  <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center text-sm font-medium text-[#B90E2E]">
                    Loading Kashmir Ayurveda...
                  </div>
                }
              >
                <Routes>
                  <Route path="/admin" element={<AdminDashboardPage />} />

            <Route
              path="*"
              element={
                <Layout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/kashmiri-saffron" element={<KashmiriSaffronLandingPage />} />
                    <Route path="/shop" element={<ShopPage />} />
                    <Route path="/category/:slug" element={<ShopPage />} />
                    <Route path="/product/:slug" element={<ProductDetailPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/order-confirmed/:orderNumber" element={<OrderConfirmationPage />} />
                    <Route path="/track-order" element={<TrackOrderPage />} />
                    <Route path="/account" element={<AccountPage />} />
                    <Route path="/wholesale" element={<WholesalePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/blog" element={<BlogPage />} />
                    <Route path="/blog/:slug" element={<BlogPage />} />
                    <Route path="/faq" element={<FaqPage />} />
                    <Route
                      path="/privacy-policy"
                      element={<PolicyPage policyKey="privacy" />}
                    />
                    <Route
                      path="/terms"
                      element={<PolicyPage policyKey="terms" />}
                    />
                    <Route
                      path="/shipping-policy"
                      element={<PolicyPage policyKey="shipping" />}
                    />
                    <Route
                      path="/return-policy"
                      element={<PolicyPage policyKey="returnPolicy" />}
                    />
                    <Route path="*" element={<HomePage />} />
                  </Routes>
                </Layout>
              }
            />
                </Routes>
              </Suspense>
            </StoreProvider>
          </LanguageProvider>
        </BrowserRouter>
      </HelmetProvider>
    </AppErrorBoundary>
  );
}
