import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Heart,
  Menu,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { CartDrawer } from './CartDrawer';
import { FestivalPopupBanner } from './FestivalPopupBanner';
import { LanguageSelector } from './LanguageSelector';
import { NewsletterSubscribe } from './NewsletterSubscribe';
import { Search } from './Search';
import { SupportChatBubble } from './SupportChatBubble';

export function Layout({ children }: { children: React.ReactNode }) {
  const { settings, cartCount, setCartOpen, wishlistIds, user, categories, activeFestivalCampaign } = useStore();
  const { lang, ui, tCategory } = useLanguage();
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#1C2420] overflow-x-clip">
      {/* Slim Top Announcement Bar */}
      <FestivalPopupBanner />

      {!activeFestivalCampaign?.festival && settings.announcementEnabled && announcementVisible && settings.announcementText && (
        <div className="bg-[#113829] text-[#FFFFFF] text-[11px] sm:text-xs h-9 px-3 sm:px-6 flex items-center justify-center relative no-print">
          <Link
            to="/product/himalayan-shilajit-4-in-1-wellness-combo"
            className="text-center pr-6 truncate max-w-4xl tracking-wide font-medium hover:underline"
          >
            {lang === 'hi'
              ? 'महाबचत कॉम्बो: शिलाजीत + केसर + मिक्स ड्राई फ्रूट + सी बकथॉर्न जूस केवल ₹2,500 · ₹1,499+ पर मुफ़्त शिपिंग'
              : '4-in-1 Shilajit Wellness Combo @ ₹2,500 · Extra 10% OFF Code: PAMPORE10 · Free Shipping ₹1,499+'}
          </Link>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 p-1 text-white/75 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Clean 3-Zone Modern Ayurveda Header */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/98 backdrop-blur-md border-b border-[#E2E7E3] shadow-[0_2px_12px_-6px_rgba(22,74,54,0.08)] no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[70px] sm:h-[82px] flex items-center justify-between gap-3 sm:gap-5">
          {/* Zone 1: Brand Wordmark / Logo */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              className="lg:hidden p-1.5 -ml-1 text-[#1C2420] hover:bg-[#F7F8F5] rounded-lg cursor-pointer shrink-0"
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
                  className="h-12 sm:h-14 lg:h-[60px] max-w-[180px] sm:max-w-[235px] w-auto object-contain mix-blend-multiply contrast-[1.06]"
                />
              ) : (
                <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#164A36] truncate">
                  {settings.brandName}
                </span>
              )}
            </Link>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] xl:text-sm font-medium text-[#3D4F47]"
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  item.active
                    ? 'border-[#D9531E] text-[#164A36] font-semibold'
                    : 'border-transparent hover:text-[#164A36] hover:border-[#D9531E]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Search, Language Selector, Wishlist, Account & Bag */}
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
              className="hidden sm:flex relative w-9 h-9 rounded-lg items-center justify-center text-[#1C2420] hover:bg-[#F7F8F5] transition-colors"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1.5 right-1.5 text-[10px] font-mono font-semibold text-[#D9531E] tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <Link
              to={user?.role === 'admin' ? '/admin' : '/account'}
              aria-label="Account"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#1C2420] hover:bg-[#F7F8F5] transition-colors"
            >
              <UserIcon className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg bg-[#D9531E] text-[#FFFFFF] text-[11px] sm:text-xs font-semibold hover:bg-[#C04415] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#FFFFFF]" />
              <span className="tabular-nums">{ui.nav.bag} ({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E2E7E3] bg-white px-4 py-4 space-y-2 max-h-[calc(100dvh-64px)] overflow-y-auto shadow-lg">
            <Search variant="mobile" onNavigate={() => setMobileMenuOpen(false)} />
            <div className="flex items-center justify-between px-3 pb-2 border-b border-[#F7F8F5]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6E8078]">
                Language / भाषा
              </span>
              <LanguageSelector variant="full" />
            </div>
            <Link
              to="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#1C2420] hover:bg-[#F7F8F5]"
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
                  className="block py-2 px-3 rounded-lg text-sm text-[#4F5E56] hover:bg-[#F7F8F5]"
                >
                  {c.name}
                </Link>
              );
            })}
            <div className="border-t border-[#E2E7E3] my-2 pt-2 space-y-1">
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 text-sm font-medium text-[#1C2420] hover:bg-[#F7F8F5] rounded-lg"
              >
                <span>{lang === 'hi' ? 'पसंदीदा सूची (Wishlist)' : 'Saved Wishlist'}</span>
                {wishlistIds.length > 0 && (
                  <span className="text-xs font-mono font-semibold text-[#D9531E] tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#1C2420]"
              >
                {ui.nav.ourStoryMobile}
              </Link>
              <Link
                to="/wholesale"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#1C2420]"
              >
                {ui.nav.wholesaleMobile}
              </Link>
              <Link
                to="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#1C2420]"
              >
                {ui.nav.trackOrder}
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#164A36]"
              >
                {ui.nav.adminMobile}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Non-Sticky Mobile Header Search Bar */}
      <div className="md:hidden border-b border-[#E2E7E3] px-3 py-2 bg-[#F7F8F5] no-print">
        <Search variant="header-mobile" />
      </div>

      <main className="flex-1">{children}</main>

      {/* Deep Herbal Forest Ayurveda Footer */}
      <footer className="bg-[#113829] text-[#F7F8F5] border-t border-[#1D543F] mt-16 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="space-y-4">
              <div className="inline-block bg-white rounded-xl px-3.5 py-2 shadow-sm">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
                  alt={settings.brandName}
                  className="h-12 sm:h-14 w-auto object-contain"
                />
              </div>
              <p className="text-xs tracking-[0.14em] uppercase text-[#EFA124]">
                {ui.brandKicker} · {settings.tagline}
              </p>
              <p className="text-sm text-[#F7F9F7]/80 leading-relaxed">{settings.address}</p>
              <p className="text-xs font-mono text-[#F7F9F7]/65">
                GSTIN: {settings.gstin}
                <br />
                {settings.phone} · {settings.supportEmail}
              </p>
              <div className="pt-1">
                <LanguageSelector variant="full" tone="dark" />
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#DF9F45] mb-4">
                {ui.footer.collectionsHeading}
              </h4>
              <ul className="space-y-2.5 text-sm text-[#F7F9F7]/80">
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
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#DF9F45] mb-4">
                {ui.footer.customerHeading}
              </h4>
              <ul className="space-y-2.5 text-sm text-[#F7F9F7]/80">
                <li>
                  <Link to="/about" className="hover:text-white">
                    {ui.footer.aboutUs}
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-white">
                    {ui.footer.journal}
                  </Link>
                </li>
                <li>
                  <Link to="/wholesale" className="hover:text-white">
                    {ui.footer.wholesaleLabel}
                  </Link>
                </li>
                <li>
                  <Link to="/track-order" className="hover:text-white">
                    {ui.footer.trackOrder}
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-white">
                    {ui.footer.faqs}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white">
                    {ui.footer.contactUs}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#DF9F45] mb-4">
                {ui.footer.dispatchHeading}
              </h4>
              <p className="text-sm text-[#F7F9F7]/75 mb-4">
                {ui.footer.dispatchNote}
              </p>
              <NewsletterSubscribe />
              <div className="mt-6 pt-5 border-t border-[#1D4F42] flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#F7F9F7]/65">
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
                <Link to="/admin" className="text-[#DF9F45] hover:underline">
                  {ui.footer.adminConsole}
                </Link>
                <a
                  href="/kashmir-ayurveda-php-website.zip"
                  download="kashmir-ayurveda-php-website.zip"
                  className="text-[#DF9F45] hover:underline"
                >
                  PHP Website (.zip)
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#1D4F42] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F7F9F7]/60">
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
