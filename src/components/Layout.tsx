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
import { SeasonalManager } from './SeasonalManager';
import { SupportChatBubble } from './SupportChatBubble';
import { ChinarGlyph, KhatambandFrieze } from './KashmirMotifs';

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
    { label: ui.nav.ourStory, to: '/about', active: location.pathname === '/about' },
    { label: ui.nav.wholesale, to: '/wholesale', active: location.pathname === '/wholesale' },
    { label: ui.nav.trackOrder, to: '/track-order', active: location.pathname === '/track-order' },
  ];

  const announcementDisplay =
    lang === 'hi'
      ? '₹1,499 से अधिक के ऑर्डर पर मुफ़्त एक्सप्रेस शिपिंग · 10% छूट के लिए कोड PAMPORE10 उपयोग करें'
      : settings.announcementText;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FB] text-[#0F1F28] overflow-x-clip">
      {/* Kashmiri Khatamband Cedar & Gold Heritage Top Rim */}
      <div className="ka-khatamband-band h-2.5 w-full no-print" aria-hidden="true" />

      {/* Automatic Pan-India Festival Pop-up & Auto-Generated Discount Bar */}
      <FestivalPopupBanner />

      {/* Fallback Announcement Bar when no festival campaign is active */}
      {!activeFestivalCampaign?.festival && settings.announcementEnabled && announcementVisible && settings.announcementText && (
        <div className="bg-[#102B38] text-[#F6F9FB] text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-4 flex items-center justify-center relative border-b border-[#1D4456] no-print">
          <p className="text-center pr-6 truncate max-w-4xl tracking-wide flex items-center gap-2">
            <ChinarGlyph className="w-3.5 h-3.5 text-[#E6AA3A] shrink-0 hidden sm:inline-block" />
            <span className="truncate">{announcementDisplay}</span>
          </p>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 p-1 text-[#F6F9FB]/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#F6F9FB]/95 backdrop-blur-md border-b border-[#D2DEE6] shadow-[0_1px_0_0_rgba(198,134,39,0.16)] no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[72px] sm:h-[84px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          {/* Zone 1: Prominent Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              className="lg:hidden p-1.5 -ml-1 text-[#102B38] hover:bg-[#EBF1F5] rounded-lg cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              to="/"
              aria-label={settings.brandName}
              className="inline-flex items-center whitespace-nowrap min-w-0 shrink-0"
            >
              {!logoError ? (
                <div className="bg-white rounded-xl px-2 sm:px-2.5 py-1 border border-[#D2DEE6] shadow-xs flex items-center">
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
                    alt={settings.brandName}
                    onError={() => setLogoError(true)}
                    className="h-12 sm:h-14 lg:h-[62px] max-w-[175px] sm:max-w-[230px] w-auto object-contain"
                  />
                </div>
              ) : (
                <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0D3B49] truncate">
                  {settings.brandName}
                </span>
              )}
            </Link>
          </div>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-medium text-[#3E5360]"
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  item.active
                    ? 'border-[#A8253A] text-[#0D3B49] font-semibold'
                    : 'border-transparent hover:text-[#0D3B49] hover:border-[#C97A16]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Visible Search Bar, Language Selector & Bag Action */}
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
              className="hidden sm:flex relative w-9 h-9 rounded-lg items-center justify-center text-[#0F1F28] hover:bg-[#EBF1F5] transition-colors"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1.5 right-1.5 text-[10px] font-mono font-semibold text-[#C97A16] tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <Link
              to={user?.role === 'admin' ? '/admin' : '/account'}
              aria-label="Account"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#0F1F28] hover:bg-[#EBF1F5] transition-colors"
            >
              <UserIcon className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg bg-[#0D3B49] text-[#F6F9FB] text-[11px] sm:text-xs font-semibold hover:bg-[#155464] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#E6AA3A]" />
              <span className="tabular-nums">{ui.nav.bag} ({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Dedicated Always-Visible Mobile Header Search Bar */}
        <div className="md:hidden border-t border-[#EBF1F5] px-3 py-2 bg-[#F6F9FB]/95">
          <Search variant="header-mobile" />
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#D2DEE6] bg-white px-4 py-4 space-y-2 max-h-[calc(100dvh-60px)] overflow-y-auto shadow-lg">
            <Search variant="mobile" onNavigate={() => setMobileMenuOpen(false)} />
            <div className="flex items-center justify-between px-3 pb-2 border-b border-[#EBF1F5]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#647987]">
                Language / भाषा
              </span>
              <LanguageSelector variant="full" />
            </div>
            <Link
              to="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#0F1F28] hover:bg-[#EBF1F5]"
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
                  className="block py-2 px-3 rounded-lg text-sm text-[#3E5360] hover:bg-[#EBF1F5]"
                >
                  {c.name}
                </Link>
              );
            })}
            <div className="border-t border-[#D2DEE6] my-2 pt-2 space-y-1">
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 px-3 text-sm font-medium text-[#0F1F28] hover:bg-[#EBF1F5] rounded-lg"
              >
                <span>{lang === 'hi' ? 'पसंदीदा सूची (Wishlist)' : 'Saved Wishlist'}</span>
                {wishlistIds.length > 0 && (
                  <span className="text-xs font-mono font-semibold text-[#C97A16] tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#0F1F28]"
              >
                {ui.nav.ourStoryMobile}
              </Link>
              <Link
                to="/wholesale"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#0F1F28]"
              >
                {ui.nav.wholesaleMobile}
              </Link>
              <Link
                to="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#0F1F28]"
              >
                {ui.nav.trackOrder}
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-sm font-medium text-[#C97A16]"
              >
                {ui.nav.adminMobile}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Site-wide Kashmir Seasonal Banner (Updates Daily Based on Current Month & Weather) */}
      <SeasonalManager />

      <main className="flex-1">{children}</main>

      {/* Complete Kashmiri Heritage Wood & Pine Footer */}
      <footer className="bg-[#0D3B49] text-[#F6F9FB] border-t border-[#1D4456] mt-20 no-print">
        <KhatambandFrieze tone="dark" className="bg-[#102B38] border-b border-[#1D4456]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="space-y-4">
              <div className="inline-block bg-white rounded-xl px-3.5 py-2 border border-[#D2DEE6] shadow-sm">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
                  alt={settings.brandName}
                  className="h-14 sm:h-16 w-auto object-contain"
                />
              </div>
              <p className="text-xs tracking-widest uppercase text-[#E6AA3A] flex items-center gap-1.5">
                <ChinarGlyph className="w-3.5 h-3.5 text-[#E6AA3A] shrink-0" />
                <span>{ui.brandKicker} · {settings.tagline}</span>
              </p>
              <p className="text-sm text-[#F6F9FB]/80 leading-relaxed">{settings.address}</p>
              <p className="text-xs font-mono text-[#F6F9FB]/65">
                GSTIN: {settings.gstin}
                <br />
                {settings.phone} · {settings.supportEmail}
              </p>
              <div className="pt-1">
                <LanguageSelector variant="full" tone="dark" />
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#E6AA3A] mb-4">
                {ui.footer.collectionsHeading}
              </h4>
              <ul className="space-y-2.5 text-sm text-[#F6F9FB]/80">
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
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#E6AA3A] mb-4">
                {ui.footer.customerHeading}
              </h4>
              <ul className="space-y-2.5 text-sm text-[#F6F9FB]/80">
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
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#E6AA3A] mb-4">
                {ui.footer.dispatchHeading}
              </h4>
              <p className="text-sm text-[#F6F9FB]/75 mb-4">
                {ui.footer.dispatchNote}
              </p>
              <NewsletterSubscribe />
              <div className="mt-6 pt-5 border-t border-[#155464] flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#F6F9FB]/60">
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
                <Link to="/admin" className="text-[#E6AA3A] hover:underline">
                  {ui.footer.adminConsole}
                </Link>
                <a
                  href="/kashmir-ayurveda-php-website.zip"
                  download="kashmir-ayurveda-php-website.zip"
                  className="text-[#E6AA3A] hover:underline"
                >
                  PHP Website (.zip)
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#155464] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F6F9FB]/55">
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
