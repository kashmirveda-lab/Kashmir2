import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Heart,
  Menu,
  ShoppingCart,
  User as UserIcon,
  X,
} from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { CartDrawer } from './CartDrawer';
import { FestivalPopupBanner } from './FestivalPopupBanner';
import { LanguageSelector } from './LanguageSelector';
import { NewsletterSubscribe } from './NewsletterSubscribe';
import { Search } from './Search';
import { SupportChatBubble } from './SupportChatBubble';

export function Layout({ children }: { children: React.ReactNode }) {
  const { settings, cart, cartCount, cartSubtotal, setCartOpen, wishlistIds, user, categories, activeFestivalCampaign } = useStore();
  const { lang, ui, tCategory } = useLanguage();
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartPreviewOpen, setCartPreviewOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const location = useLocation();

  const navItems = [
    { label: ui.nav.shopAll, to: '/shop', active: location.pathname === '/shop' && !location.search.includes('tag=bestseller') },
    { label: ui.nav.bestSellers, to: '/shop?tag=bestseller', active: location.pathname === '/shop' && location.search.includes('tag=bestseller') },
    { label: lang === 'hi' ? 'स्वास्थ्य लक्ष्य' : 'By Concern', to: '/#shop-by-concern', active: location.hash === '#shop-by-concern' },
    { label: ui.nav.ourStory, to: '/about', active: location.pathname === '/about' },
    { label: ui.nav.trackOrder, to: '/track-order', active: location.pathname === '/track-order' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1E1B] overflow-x-clip">
      {/* Slim Top Announcement Bar */}
      <FestivalPopupBanner />

      {!activeFestivalCampaign?.festival && settings.announcementEnabled && announcementVisible && settings.announcementText && (
        <div className="bg-[#243D32] text-[#FAF9F6] text-[11px] sm:text-xs h-9 px-3 sm:px-6 flex items-center justify-center relative no-print">
          <Link
            to="/product/himalayan-shilajit-4-in-1-wellness-combo"
            className="text-center pr-6 truncate max-w-4xl tracking-wide font-normal hover:underline"
          >
            {lang === 'hi'
              ? 'महाबचत कॉम्बो: शिलाजीत + केसर + मिक्स ड्राई फ्रूट + सी बकथॉर्न जूस केवल ₹2,500 · ₹1,499+ पर मुफ़्त शिपिंग'
              : '4-in-1 Shilajit Wellness Combo @ ₹2,500 · Extra 10% OFF Code: PAMPORE10 · Free Shipping ₹1,499+'}
          </Link>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 p-1 text-[#FAF9F6]/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Minimalist 3-Zone Header */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E6E2DA] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[82px] flex items-center justify-between gap-4 sm:gap-6">
          {/* Zone 1: Brand Wordmark / Logo */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              className="lg:hidden p-1.5 -ml-1 text-[#1C1E1B] hover:bg-[#F2EFE9] rounded-lg cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              to="/"
              aria-label={settings.brandName}
              className="inline-flex items-center whitespace-nowrap min-w-0 shrink-0 py-1"
            >
              {!logoError ? (
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
                  alt={settings.brandName}
                  onError={() => setLogoError(true)}
                  className="h-11 sm:h-13 lg:h-[56px] max-w-[175px] sm:max-w-[225px] w-auto object-contain mix-blend-multiply contrast-[1.04]"
                />
              ) : (
                <span className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1E1B] truncate">
                  {settings.brandName}
                </span>
              )}
            </Link>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 xl:gap-8 text-[13px] xl:text-sm font-medium text-[#5E5D57]"
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 ${
                  item.active
                    ? 'border-[#1C1E1B] text-[#1C1E1B] font-semibold'
                    : 'border-transparent hover:text-[#1C1E1B] hover:border-[#8A877F]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Search, Language Selector, Wishlist, Account & Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden md:block">
              <Search variant="header" />
            </div>
            <div className="hidden sm:block">
              <LanguageSelector variant="compact" />
            </div>
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="hidden sm:flex relative w-9 h-9 rounded-lg items-center justify-center text-[#1C1E1B] hover:bg-[#F2EFE9] transition-colors"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1.5 right-1.5 text-[10px] font-mono font-semibold text-[#243D32] tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <Link
              to={user?.role === 'admin' ? '/admin' : '/account'}
              aria-label="Account"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#1C1E1B] hover:bg-[#F2EFE9] transition-colors"
            >
              <UserIcon className="w-4 h-4" />
            </Link>
            <div
              className="relative"
              onMouseEnter={() => cart.length > 0 && setCartPreviewOpen(true)}
              onMouseLeave={() => setCartPreviewOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  setCartPreviewOpen(false);
                  setCartOpen(true);
                }}
                aria-label={`${ui.nav.bag} (${cartCount})`}
                className="inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg bg-[#243D32] text-[#FAF9F6] text-[11px] sm:text-xs font-medium hover:bg-[#182922] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-[#FAF9F6] shrink-0" />
                {cart.length > 0 && (
                  <span className="hidden sm:inline-flex items-center">
                    {cart.slice(0, 3).map((item) => (
                      <img
                        key={item.sku}
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-5 h-5 rounded-full object-cover border border-white/90 bg-white -ml-1.5 first:ml-0 shrink-0"
                      />
                    ))}
                  </span>
                )}
                <span className="tabular-nums">
                  {ui.nav.bag} ({cartCount})
                </span>
              </button>

              {cartPreviewOpen && cart.length > 0 && (
                <div className="hidden lg:block absolute right-0 top-full pt-2 w-80 z-50">
                  <div className="bg-[#FFFFFF] border border-[#E6E2DA] rounded-xl shadow-lg p-4 space-y-3 text-[#1C1E1B]">
                    <div className="flex items-center justify-between border-b border-[#F2EFE9] pb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#243D32] flex items-center gap-1.5">
                        <ShoppingCart className="w-3.5 h-3.5" />
                        {lang === 'hi' ? 'आपके कार्ट में उत्पाद' : 'In Your Cart'} ({cartCount})
                      </span>
                      <span className="text-xs font-semibold tabular-nums">{formatINR(cartSubtotal)}</span>
                    </div>
                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div key={item.sku} className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-lg object-cover border border-[#E6E2DA] bg-[#F2EFE9] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-[#1C1E1B] truncate">{item.name}</p>
                            <p className="text-[11px] text-[#8A877F] tabular-nums">
                              {item.quantity} × {formatINR(item.price)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCartPreviewOpen(false);
                        setCartOpen(true);
                      }}
                      className="w-full py-2 rounded-lg bg-[#243D32] text-[#FAF9F6] text-xs font-medium hover:bg-[#182922] cursor-pointer transition-colors"
                    >
                      {lang === 'hi' ? 'कार्ट खोलें व चेकआउट करें' : 'Open Cart & Checkout'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E6E2DA] bg-[#FAF9F6] px-4 py-4 space-y-2 max-h-[calc(100dvh-64px)] overflow-y-auto shadow-lg">
            <Search variant="mobile" onNavigate={() => setMobileMenuOpen(false)} />
            <div className="flex items-center justify-between px-3 pb-2 border-b border-[#E6E2DA]">
              <span className="text-xs font-medium uppercase tracking-wider text-[#8A877F]">
                Language / भाषा
              </span>
              <LanguageSelector variant="full" />
            </div>
            <Link
              to="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#1C1E1B] hover:bg-[#F2EFE9]"
            >
              {ui.nav.shopAllMobile}
            </Link>
            {categories.slice(0, 4).map((rawCat) => {
              const c = tCategory(rawCat);
              return (
                <Link
                  key={c.id}
                  to={`/category/${c.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 px-3 rounded-lg text-sm text-[#5E5D57] hover:bg-[#F2EFE9]"
                >
                  {c.name}
                </Link>
              );
            })}
            <div className="border-t border-[#E6E2DA] my-2 pt-2 space-y-1">
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 text-sm font-medium text-[#1C1E1B] hover:bg-[#F2EFE9] rounded-lg"
              >
                <span>{lang === 'hi' ? 'पसंदीदा सूची (Wishlist)' : 'Saved Wishlist'}</span>
                {wishlistIds.length > 0 && (
                  <span className="text-xs font-mono font-semibold text-[#243D32] tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#1C1E1B]"
              >
                {ui.nav.ourStoryMobile}
              </Link>
              <Link
                to="/wholesale"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#1C1E1B]"
              >
                {ui.nav.wholesaleMobile}
              </Link>
              <Link
                to="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#1C1E1B]"
              >
                {ui.nav.trackOrder}
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 px-3 text-sm font-medium text-[#243D32]"
                >
                  {ui.nav.adminMobile}
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Non-Sticky Mobile Header Search Bar */}
      <div className="md:hidden border-b border-[#E6E2DA] px-3 py-2 bg-[#F2EFE9] no-print">
        <Search variant="header-mobile" />
      </div>

      <main className="flex-1">{children}</main>

      {/* Serene Minimalist Charcoal-Botanical Footer */}
      <footer className="bg-[#1C2521] text-[#F2EFE9] border-t border-[#2B3732] mt-20 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="space-y-4">
              <div className="inline-block bg-[#FAF9F6] rounded-lg px-3.5 py-2">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
                  alt={settings.brandName}
                  className="h-11 sm:h-12 w-auto object-contain"
                />
              </div>
              <p className="text-xs tracking-[0.14em] uppercase text-[#C2A073]">
                {ui.brandKicker} · {settings.tagline}
              </p>
              <p className="text-sm text-[#F2EFE9]/75 leading-relaxed">{settings.address}</p>
              <p className="text-xs font-mono text-[#F2EFE9]/60">
                GSTIN: {settings.gstin}
                <br />
                {settings.phone} · {settings.supportEmail}
              </p>
              <div className="pt-1">
                <LanguageSelector variant="full" tone="dark" />
              </div>
            </div>

            <div>
              <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-[#C2A073] mb-5">
                {ui.footer.collectionsHeading}
              </h4>
              <ul className="space-y-3 text-sm text-[#F2EFE9]/75">
                {categories.slice(0, 6).map((rawCat) => {
                  const c = tCategory(rawCat);
                  return (
                    <li key={c.id}>
                      <Link
                        to={`/category/${c.slug}`}
                        className="hover:text-white transition-colors"
                      >
                        {c.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-[#C2A073] mb-5">
                {ui.footer.customerHeading}
              </h4>
              <ul className="space-y-3 text-sm text-[#F2EFE9]/75">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    {ui.footer.aboutUs}
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-white transition-colors">
                    {ui.footer.journal}
                  </Link>
                </li>
                <li>
                  <Link to="/wholesale" className="hover:text-white transition-colors">
                    {ui.footer.wholesaleLabel}
                  </Link>
                </li>
                <li>
                  <Link to="/track-order" className="hover:text-white transition-colors">
                    {ui.footer.trackOrder}
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-white transition-colors">
                    {ui.footer.faqs}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    {ui.footer.contactUs}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-[#C2A073] mb-5">
                {ui.footer.dispatchHeading}
              </h4>
              <p className="text-sm text-[#F2EFE9]/75 mb-4 leading-relaxed">
                {ui.footer.dispatchNote}
              </p>
              <NewsletterSubscribe />
              <div className="mt-6 pt-5 border-t border-[#2B3732] flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#F2EFE9]/60">
                <Link to="/privacy-policy" className="hover:text-white">
                  {ui.footer.privacy}
                </Link>
                <Link to="/terms" className="hover:text-white">
                  {ui.footer.terms}
                </Link>
                <Link to="/shipping-policy" className="hover:text-white">
                  {ui.footer.shipping}
                </Link>
                <Link to="/return-policy" className="hover:text-white">
                  {ui.footer.returns}
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-[#2B3732] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F2EFE9]/55">
            <p>© {new Date().getFullYear()} {settings.brandName}. {ui.footer.copyrightNote}</p>
            <p>{ui.footer.paymentsNote}</p>
          </div>
        </div>
      </footer>

      {/* Floating Support Chat Bubble (Email & WhatsApp) */}
      <SupportChatBubble />

      <CartDrawer />
    </div>
  );
}
