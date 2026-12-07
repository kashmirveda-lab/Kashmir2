import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FlaskConical,
  Heart,
  Menu,
  Search as SearchIcon,
  ShieldCheck,
  ShoppingCart,
  Truck,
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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [cartPreviewOpen, setCartPreviewOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const location = useLocation();

  const navItems = [
    { label: ui.nav.shopAll, to: '/shop', active: location.pathname === '/shop' && !location.search.includes('tag=bestseller') },
    { label: ui.nav.bestSellers, to: '/shop?tag=bestseller', active: location.pathname === '/shop' && location.search.includes('tag=bestseller') },
    { label: lang === 'hi' ? 'वेलनेस कॉम्बो' : 'Combos', to: '/#wellness-combos', active: location.hash === '#wellness-combos' },
    { label: lang === 'hi' ? 'स्वास्थ्य लक्ष्य' : 'By Concern', to: '/#shop-by-concern', active: location.hash === '#shop-by-concern' },
    { label: ui.nav.trackOrder, to: '/track-order', active: location.pathname === '/track-order' },
  ];

  const localizedCategories = categories.map(tCategory);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F9] text-[#0F172A] overflow-x-clip">
      {/* Slim Top Clinical Trust Announcement Bar */}
      <FestivalPopupBanner />

      {!activeFestivalCampaign?.festival && settings.announcementEnabled && announcementVisible && settings.announcementText && (
        <div className="bg-[#003B46] text-white text-[11px] sm:text-xs h-9 px-3 sm:px-6 flex items-center justify-center relative no-print">
          <Link
            to="/product/himalayan-shilajit-4-in-1-wellness-combo"
            className="text-center pr-6 truncate max-w-5xl tracking-wide font-medium hover:underline"
          >
            {lang === 'hi'
              ? 'आयुर्वेदिक वैद्यों द्वारा प्रमाणित · NABL लैब-परीक्षित · 4-इन-1 कॉम्बो ₹2,500 · ₹1,499+ पर मुफ़्त एक्सप्रेस शिपिंग'
              : 'VAIDYA-CURATED PREVENTIVE AYURVEDA · NABL LAB-TESTED · 4-IN-1 WELLNESS COMBO @ ₹2,500 · FREE SHIPPING ₹1,499+'}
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

      {/* Crisp 3-Zone Clinical Storefront Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE5E8] no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(false);
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              aria-label="Toggle menu"
              className="lg:hidden w-10 h-10 -ml-1 flex items-center justify-center text-[#0F172A] hover:bg-[#EEF4F3] rounded-lg cursor-pointer shrink-0"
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
                  decoding="async"
                  onError={() => setLogoError(true)}
                  className="h-10 sm:h-12 lg:h-[52px] max-w-[148px] sm:max-w-[215px] w-auto object-contain mix-blend-multiply contrast-[1.04]"
                />
              ) : (
                <span className="font-display text-xl sm:text-3xl font-bold tracking-tight text-[#0F172A] truncate">
                  {settings.brandName}
                </span>
              )}
            </Link>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] xl:text-sm font-medium text-[#475569]"
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  item.active
                    ? 'border-[#00796B] text-[#0F172A] font-semibold'
                    : 'border-transparent hover:text-[#00796B] hover:border-[#00796B]/40'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Search, Language, Wishlist, Account & Trolley Cart */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setMobileSearchOpen((prev) => !prev);
              }}
              aria-label={lang === 'hi' ? 'खोज खोलें' : 'Search products'}
              className="md:hidden w-10 h-10 rounded-lg flex items-center justify-center text-[#374151] hover:bg-[#EEF4F3] hover:text-[#00796B] transition-colors cursor-pointer"
            >
              {mobileSearchOpen ? <X className="w-4 h-4" /> : <SearchIcon className="w-4 h-4" />}
            </button>
            <div className="hidden md:block">
              <Search variant="header" />
            </div>
            <div className="hidden sm:block">
              <LanguageSelector variant="compact" />
            </div>
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="hidden sm:flex relative w-10 h-10 rounded-lg items-center justify-center text-[#374151] hover:bg-[#EEF4F3] hover:text-[#00796B] transition-colors"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#00796B] text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <Link
              to={user?.role === 'admin' ? '/admin' : '/account'}
              aria-label="Account"
              className="w-10 h-10 rounded-lg flex items-center justify-center text-[#374151] hover:bg-[#EEF4F3] hover:text-[#00796B] transition-colors"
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
                className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg bg-[#00796B] text-white text-[11px] sm:text-xs font-semibold hover:bg-[#005B4F] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                <ShoppingCart className="w-4 h-4 text-white shrink-0" />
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
                  <div className="bg-white border border-[#DCE5E8] rounded-xl shadow-xl p-4 space-y-3 text-[#0F172A]">
                    <div className="flex items-center justify-between border-b border-[#EEF4F3] pb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] flex items-center gap-1.5">
                        <ShoppingCart className="w-3.5 h-3.5" />
                        {lang === 'hi' ? 'आपके कार्ट में उत्पाद' : 'In Your Cart'} ({cartCount})
                      </span>
                      <span className="text-xs font-bold tabular-nums">{formatINR(cartSubtotal)}</span>
                    </div>
                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div key={item.sku} className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-lg object-cover border border-[#DCE5E8] bg-[#F6F8F9] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#0F172A] truncate">{item.name}</p>
                            <p className="text-[11px] text-[#64748B] tabular-nums">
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
                      className="w-full py-2.5 rounded-lg bg-[#00796B] text-white text-xs font-semibold hover:bg-[#005B4F] cursor-pointer transition-colors"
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
          <div className="lg:hidden border-t border-[#DCE5E8] bg-white px-4 py-4 space-y-2 max-h-[calc(100dvh-64px)] overflow-y-auto shadow-lg">
            <Search variant="mobile" onNavigate={() => setMobileMenuOpen(false)} />
            <div className="flex items-center justify-between px-3 pb-2 border-b border-[#DCE5E8]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Language / भाषा
              </span>
              <LanguageSelector variant="full" />
            </div>
            <Link
              to="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 rounded-lg text-sm font-semibold text-[#0F172A] hover:bg-[#F6F8F9]"
            >
              {ui.nav.shopAllMobile}
            </Link>
            {localizedCategories.slice(0, 6).map((c) => (
              <Link
                key={c.id}
                to={`/category/${c.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 rounded-lg text-sm text-[#475569] hover:bg-[#F6F8F9] hover:text-[#00796B]"
              >
                {c.name}
              </Link>
            ))}
            <div className="border-t border-[#DCE5E8] my-2 pt-2 space-y-1">
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 text-sm font-medium text-[#0F172A] hover:bg-[#F6F8F9] rounded-lg"
              >
                <span>{lang === 'hi' ? 'पसंदीदा सूची (Wishlist)' : 'Saved Wishlist'}</span>
                {wishlistIds.length > 0 && (
                  <span className="text-xs font-mono font-semibold text-[#0F172A] tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#0F172A]"
              >
                {ui.nav.ourStoryMobile}
              </Link>
              <Link
                to="/wholesale"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#0F172A]"
              >
                {ui.nav.wholesaleMobile}
              </Link>
              <Link
                to="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#0F172A]"
              >
                {ui.nav.trackOrder}
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 px-3 text-sm font-semibold text-[#0F172A]"
                >
                  {ui.nav.adminMobile}
                </Link>
              )}
            </div>
          </div>
        )}
        {/* Collapsible Mobile Search Panel Inside Sticky Header */}
        {mobileSearchOpen && (
          <div className="md:hidden border-t border-[#DCE5E8] px-3 py-2.5 bg-[#F6F8F9]">
            <Search variant="header-mobile" onNavigate={() => setMobileSearchOpen(false)} />
          </div>
        )}
      </header>

      {/* Cureka-Style Quick Category Department Sub-Header Strip */}
      {localizedCategories.length > 0 && (
        <div className="bg-white border-b border-[#DCE5E8] no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <nav
              aria-label="Wellness Categories"
              className="flex items-center gap-6 overflow-x-auto no-scrollbar h-11 text-xs sm:text-[13px] font-medium text-[#475569]"
            >
              <Link
                to="/shop"
                className={`whitespace-nowrap shrink-0 h-full inline-flex items-center border-b-2 transition-colors ${
                  location.pathname === '/shop' && !location.search
                    ? 'border-[#00796B] text-[#00796B] font-semibold'
                    : 'border-transparent hover:text-[#00796B]'
                }`}
              >
                {lang === 'hi' ? 'सभी उत्पाद' : 'All Formulations'}
              </Link>
              {localizedCategories.map((c) => {
                const isCatActive = location.pathname === `/category/${c.slug}`;
                return (
                  <Link
                    key={c.id}
                    to={`/category/${c.slug}`}
                    className={`whitespace-nowrap shrink-0 h-full inline-flex items-center border-b-2 transition-colors ${
                      isCatActive
                        ? 'border-[#00796B] text-[#00796B] font-semibold'
                        : 'border-transparent hover:text-[#00796B]'
                    }`}
                  >
                    {c.name}
                  </Link>
                );
              })}
              <Link
                to="/wholesale"
                className={`whitespace-nowrap shrink-0 h-full inline-flex items-center border-b-2 transition-colors ${
                  location.pathname === '/wholesale'
                    ? 'border-[#00796B] text-[#00796B] font-semibold'
                    : 'border-transparent text-[#0F172A] hover:text-[#00796B]'
                }`}
              >
                {lang === 'hi' ? 'होलसेल व B2B' : 'Wholesale & Clinics'}
              </Link>
            </nav>

            <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#00796B] whitespace-nowrap shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              {lang === 'hi' ? 'वैद्य-प्रमाणित · 100% शुद्ध' : 'Vaidya-Curated · 100% Genuine'}
            </span>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      {/* Clinical-Wellness Footer Inspired by Cureka Trust Architecture */}
      <footer className="bg-[#002B36] text-[#EEF4F3] border-t border-[#0F4C5C] mt-16 no-print">
        {/* Trust Strip Above Footer Links */}
        <div className="border-b border-[#0F4C5C] bg-[#003542]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#00796B] border border-[#7DD3C0]/30 text-white flex items-center justify-center shrink-0">
                <FlaskConical className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-white">
                  {lang === 'hi' ? 'NABL लैब-परीक्षित शुद्धता' : '100% NABL Lab-Tested Batches'}
                </p>
                <p className="text-[#EEF4F3]/75 mt-0.5">
                  {lang === 'hi' ? 'ISO-3632 केसर व शुद्ध शिलाजीत' : 'Zero fillers, heavy metals, or added sugar'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#00796B] border border-[#7DD3C0]/30 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-white">
                  {lang === 'hi' ? 'सुरक्षित भुगतान व COD' : '256-Bit Encrypted Checkout'}
                </p>
                <p className="text-[#EEF4F3]/75 mt-0.5">
                  {lang === 'hi' ? 'UPI, कार्ड और कैश ऑन डिलीवरी उपलब्ध' : 'UPI, Cards, NetBanking & Cash on Delivery'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#00796B] border border-[#7DD3C0]/30 text-white flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-white">
                  {lang === 'hi' ? 'पूरे भारत में एक्सप्रेस डिलीवरी' : 'Express Pan-India Dispatch'}
                </p>
                <p className="text-[#EEF4F3]/75 mt-0.5">
                  {lang === 'hi' ? 'पाम्पोर कश्मीर से 24 घंटे में रवानगी' : 'Shipped within 24 hours from Pampore, Kashmir'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <div className="inline-block bg-white rounded-lg px-3.5 py-2">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
                  alt={settings.brandName}
                  className="h-11 sm:h-12 w-auto object-contain"
                />
              </div>
              <p className="text-xs tracking-[0.14em] uppercase text-[#7DD3C0] font-semibold">
                {ui.brandKicker} · {settings.tagline}
              </p>
              <p className="text-sm text-[#EEF4F3]/75 leading-relaxed">{settings.address}</p>
              <p className="text-xs font-mono text-[#EEF4F3]/65">
                {settings.phone}
                <br />
                {settings.supportEmail}
              </p>
              <div className="pt-1">
                <LanguageSelector variant="full" tone="dark" />
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DD3C0] mb-5">
                {ui.footer.collectionsHeading}
              </h4>
              <ul className="space-y-3 text-sm text-[#EEF4F3]/75">
                {localizedCategories.slice(0, 6).map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/category/${c.slug}`}
                      className="hover:text-white transition-colors"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DD3C0] mb-5">
                {ui.footer.customerHeading}
              </h4>
              <ul className="space-y-3 text-sm text-[#EEF4F3]/75">
                <li>
                  <Link to="/kashmiri-saffron" className="hover:text-white transition-colors">
                    {lang === 'hi' ? 'पम्पोर कश्मीरी केसर गाइड' : 'Pure Kashmiri Saffron'}
                  </Link>
                </li>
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
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7DD3C0] mb-5">
                {lang === 'hi' ? 'वेलनेस न्यूज़लेटर' : 'Wellness in Your Inbox'}
              </h4>
              <p className="text-sm text-[#EEF4F3]/75 mb-4 leading-relaxed">
                {ui.footer.dispatchNote}
              </p>
              <NewsletterSubscribe />
              <div className="mt-6 pt-5 border-t border-[#0F4C5C] flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#EEF4F3]/60">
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

          <div className="mt-14 pt-6 border-t border-[#0F4C5C] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EEF4F3]/55">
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
