import { Component, Suspense, lazy, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { StoreProvider } from './context/StoreContext';
import { LanguageProvider } from './context/LanguageContext';
import { Layout } from './components/Layout';
import { DefaultSeoMeta } from './components/SeoMetaManager';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage, WishlistPage } from './pages/CartAndWishlistPages';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage, TrackOrderPage } from './pages/OrderSuccessAndTrackPages';
import { AccountPage } from './pages/AccountPage';
import { WholesalePage } from './pages/WholesalePage';
import { KashmiriSaffronLandingPage } from './pages/KashmiriSaffronLandingPage';
import { AboutPage, BlogPage, ContactPage, FaqPage, PolicyPage } from './pages/ContentPages';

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
        <div className="min-h-screen bg-[#F7F8F5] text-[#1C2420] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E7E3] rounded-2xl p-8 text-center space-y-4">
            <h1 className="font-display text-3xl font-semibold text-[#164A36]">Kashmir Ayurveda</h1>
            <p className="text-sm text-[#4F5E56]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 bg-[#D9531E] text-white text-sm font-semibold rounded-lg cursor-pointer"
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
                  <div className="min-h-screen bg-[#F7F8F5] flex items-center justify-center text-sm text-[#4F5E56]">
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
