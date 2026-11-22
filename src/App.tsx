import { Component, Suspense, lazy, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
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
import { AboutPage, BlogPage, ContactPage, FaqPage, PolicyPage } from './pages/ContentPages';

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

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
        <div className="min-h-screen bg-[#F6F9FB] text-[#0F1F28] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#D2DEE6] rounded-2xl p-8 text-center space-y-4">
            <h1 className="font-display text-3xl font-semibold text-[#0D3B49]">Kashmir Ayurveda</h1>
            <p className="text-sm text-[#3E5360]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 bg-[#0D3B49] text-[#F6F9FB] text-sm font-semibold rounded-lg cursor-pointer"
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
          <LanguageProvider>
            <StoreProvider>
              <DefaultSeoMeta />
              <Suspense
                fallback={
                  <div className="min-h-screen bg-[#F6F9FB] flex items-center justify-center text-sm text-[#3E5360]">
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
