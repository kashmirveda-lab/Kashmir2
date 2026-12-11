import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Instagram,
  Mail,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Search as SearchIcon,
  ShoppingCart,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { buildWhatsAppLink, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { CartDrawer } from './CartDrawer';
import { FestivalPopupBanner } from './FestivalPopupBanner';
import { LanguageSelector } from './LanguageSelector';
import { NewsletterSubscribe } from './NewsletterSubscribe';
import { Search } from './Search';
import { SupportChatBubble } from './SupportChatBubble';
import { WellnessMatchQuizModal } from './WellnessMatchQuizModal';

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    settings,
    cart,
    cartCount,
    cartSubtotal,
    setCartOpen,
    wishlistIds,
    user,
    categories,
  } = useStore();
  const { lang, ui, tCategory } = useLanguage();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [cartPreviewOpen, setCartPreviewOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [concernDrawerOpen, setConcernDrawerOpen] = useState(true);
  const [typeDrawerOpen, setTypeDrawerOpen] = useState(false);
  const [openFooterSection, setOpenFooterSection] = useState<string | null>('concern');

  const location = useLocation();

  const navItems = [
    {
      label: ui.nav.shopAll,
      to: '/shop',
      active: location.pathname === '/shop' && !location.search.includes('tag=bestseller'),
    },
    {
      label: ui.nav.bestSellers,
      to: '/shop?tag=bestseller',
      active: location.pathname === '/shop' && location.search.includes('tag=bestseller'),
    },
    {
      label: lang === 'hi' ? 'वेलनेस कॉम्बो' : 'Combos',
      to: '/#wellness-combos',
      active: location.hash === '#wellness-combos',
    },
    {
      label: lang === 'hi' ? 'केसर हब' : 'Saffron Hub',
      to: '/kashmiri-saffron',
      active: location.pathname === '/kashmiri-saffron',
    },
    {
      label: lang === 'hi' ? 'ब्लॉग' : 'Blog',
      to: '/blog',
      active: location.pathname.startsWith('/blog'),
    },
    {
      label: lang === 'hi' ? 'होलसेल' : 'Wholesale',
      to: '/wholesale',
      active: location.pathname === '/wholesale',
    },
  ];

  const localizedCategories = categories.map(tCategory);

  const tickerMessages =
    lang === 'hi'
      ? [
          'प्रीपेड ऑर्डर पर अतिरिक्त 5% छूट',
          'वेलनेस कॉम्बो पर 37% तक बचत',
          '₹999+ पर मुफ़्त एक्सप्रेस शिपिंग',
          'GI-टैग पंपोर मोंगरा केसर · प्रयोगशाला प्रमाणित',
        ]
      : [
          'Extra 5% Off on Prepaid Orders',
          'Bundle & Save Up to 37%',
          'Free Pan-India Shipping ₹999+',
          '100% Pure GI-Tagged Pampore Saffron · NABL Lab Tested',
        ];

  const concernTiles =
    lang === 'hi'
      ? [
          { label: 'त्वचा की चमक', sub: 'केसर व बादाम तेल', to: '/category/kashmiri-saffron', bg: 'bg-[#FCEEEF] text-[#B90E2E]' },
          { label: 'ताक़त व ऊर्जा', sub: 'शुद्ध शिलाजीत', to: '/category/himalayan-shilajit', bg: 'bg-[#FDF6E2] text-[#9A5B00]' },
          { label: 'नींद और शांति', sub: 'लैवेंडर व काहवा', to: '/category/herbs-botanicals', bg: 'bg-[#EAF3F7] text-[#1F546B]' },
          { label: 'इम्यूनिटी', sub: 'सी बकथॉर्न व शहद', to: '/category/sea-buckthorn', bg: 'bg-[#DFF5E6] text-[#1B8A4B]' },
        ]
      : [
          { label: 'Skin Glow', sub: 'Mongra Saffron & Oils', to: '/category/kashmiri-saffron', bg: 'bg-[#FCEEEF] text-[#B90E2E]' },
          { label: 'Stamina & Energy', sub: 'Himalayan Shilajit', to: '/category/himalayan-shilajit', bg: 'bg-[#FDF6E2] text-[#9A5B00]' },
          { label: 'Sleep & Calm', sub: 'Lavender & Kehwa', to: '/category/herbs-botanicals', bg: 'bg-[#EAF3F7] text-[#1F546B]' },
          { label: 'Daily Immunity', sub: 'Sea Buckthorn & Honey', to: '/category/sea-buckthorn', bg: 'bg-[#DFF5E6] text-[#1B8A4B]' },
        ];

  const footerAccordions = [
    {
      id: 'concern',
      title: lang === 'hi' ? 'स्वास्थ्य लक्ष्य के अनुसार' : 'Shop by Concern',
      links: [
        { label: lang === 'hi' ? 'त्वचा की चमक (केसर)' : 'Skin Radiance & Saffron', to: '/category/kashmiri-saffron' },
        { label: lang === 'hi' ? 'ऊर्जा और शिलाजीत' : 'Vitality & Shilajit', to: '/category/himalayan-shilajit' },
        { label: lang === 'hi' ? 'दैनिक इम्यूनिटी' : 'Daily Immunity (Sea Buckthorn)', to: '/category/sea-buckthorn' },
        { label: lang === 'hi' ? 'नींद व केहवा' : 'Sleep, Calm & Kashmiri Kehwa', to: '/category/kashmiri-kahwa' },
      ],
    },
    {
      id: 'product',
      title: lang === 'hi' ? 'उत्पाद श्रेणियाँ' : 'Shop By Product',
      links:
        localizedCategories.length > 0
          ? localizedCategories.slice(0, 6).map((c) => ({ label: c.name, to: `/category/${c.slug}` }))
          : [
              { label: 'Kashmiri Saffron', to: '/kashmiri-saffron' },
              { label: 'Himalayan Shilajit', to: '/shop' },
              { label: 'Sea Buckthorn', to: '/shop' },
              { label: 'Pure Oils & Honey', to: '/shop' },
            ],
    },
    {
      id: 'quick',
      title: lang === 'hi' ? 'त्वरित लिंक' : 'Quick Links',
      links: [
        { label: ui.nav.bestSellers, to: '/shop?tag=bestseller' },
        { label: lang === 'hi' ? 'कॉम्बो पैक' : 'Bundles & Combos', to: '/#wellness-combos' },
        { label: lang === 'hi' ? 'शुद्ध केसर हब' : 'Pure Saffron Hub', to: '/kashmiri-saffron' },
        { label: lang === 'hi' ? 'आयुर्वेदिक ब्लॉग' : 'Our Science & Journal', to: '/blog' },
        { label: lang === 'hi' ? 'हमारे बारे में' : 'About Kashmir Ayurveda', to: '/about' },
        { label: lang === 'hi' ? 'होलसेल व थोक' : 'Wholesale / B2B', to: '/wholesale' },
      ],
    },
    {
      id: 'help',
      title: lang === 'hi' ? 'सहायता व नीतियाँ' : 'Help',
      links: [
        { label: ui.footer.trackOrder, to: '/track-order' },
        { label: ui.footer.shipping, to: '/shipping-policy' },
        { label: ui.footer.returns, to: '/return-policy' },
        { label: ui.footer.privacy, to: '/privacy-policy' },
        { label: ui.footer.terms, to: '/terms' },
        { label: lang === 'hi' ? 'सामान्य प्रश्न (FAQ)' : 'FAQ', to: '/faq' },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#222222] overflow-x-clip">
      {/* Festival Auto-Offer Banner (when active) */}
      <FestivalPopupBanner />

      {/* Top Charcoal Marquee Ticker */}
      <div className="bg-[#484544] text-white text-[11px] sm:text-xs h-9 flex items-center overflow-hidden no-print">
        <div className="animate-ka-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {tickerMessages.map((msg, i) => (
                <Link
                  key={`${dup}-${i}`}
                  to="/shop?tag=offer"
                  className="inline-flex items-center gap-4 px-4 whitespace-nowrap hover:text-[#FCEEEF] transition-colors"
                >
                  <span>{msg}</span>
                  <span aria-hidden="true" className="text-white/75 text-[11px]">
                    •
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Crisp White Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/98 backdrop-blur-md border-b border-[#EFE9E0] shadow-[0_2px_10px_-6px_rgba(34,34,34,0.12)] no-print">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-[64px] flex items-center justify-between gap-2 sm:gap-6 relative">
          {/* Mobile Hamburger & Desktop Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(false);
                setMobileMenuOpen(true);
              }}
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 -ml-0.5 flex items-center justify-center text-[#222222] hover:bg-[#FAF6F0] rounded-full cursor-pointer shrink-0 transition-colors"
            >
              <Menu className="w-5 h-5 stroke-[1.8]" />
            </button>

            <Link
              to="/"
              aria-label={settings.brandName}
              className="hidden lg:inline-flex items-center whitespace-nowrap shrink-0 py-1"
            >
              <div className="leading-none">
                <span className="font-display text-[22px] font-bold tracking-tight text-[#B90E2E]">
                  kashmirayurveda.
                </span>
                <span className="block text-[9px] tracking-[0.26em] text-[#B90E2E]/85 font-medium mt-0.5 text-center">
                  pure himalayan wellness
                </span>
              </div>
            </Link>
          </div>

          {/* Mobile Centered Brand Wordmark */}
          <Link
            to="/"
            aria-label={settings.brandName}
            className="lg:hidden absolute left-1/2 -translate-x-1/2 inline-flex items-center justify-center py-0.5 max-w-[calc(100%-132px)]"
          >
            <div className="text-center leading-none">
              <span className="font-display text-[17px] sm:text-[20px] font-bold tracking-[-0.02em] text-[#B90E2E] whitespace-nowrap block">
                kashmirayurveda.
              </span>
              <span className="block text-[7.5px] sm:text-[8.5px] tracking-[0.2em] text-[#B90E2E]/90 font-medium mt-0.5 whitespace-nowrap">
                pure himalayan wellness
              </span>
            </div>
          </Link>

          {/* Desktop Center Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] font-medium text-[#222222]"
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  item.active
                    ? 'border-[#B90E2E] text-[#B90E2E] font-semibold'
                    : 'border-transparent hover:text-[#B90E2E] hover:border-[#B90E2E]/40'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setMobileSearchOpen((prev) => !prev);
              }}
              aria-label={lang === 'hi' ? 'खोज खोलें' : 'Search products'}
              className="md:hidden w-8 h-8 rounded-full flex items-center justify-center text-[#222222] hover:bg-[#FAF6F0] transition-colors cursor-pointer"
            >
              {mobileSearchOpen ? (
                <X className="w-[18px] h-[18px] stroke-[1.75]" />
              ) : (
                <SearchIcon className="w-[18px] h-[18px] stroke-[1.75]" />
              )}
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
              className="hidden sm:flex relative w-9 h-9 rounded-full items-center justify-center text-[#222222] hover:bg-white/60 hover:text-[#B90E2E] transition-colors"
            >
              <Heart className="w-4.5 h-4.5 stroke-[1.8]" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[15px] h-3.5 px-1 rounded-full bg-[#B90E2E] text-white text-[9px] font-mono font-semibold flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to={user?.role === 'admin' ? '/admin' : '/account'}
              aria-label="Account"
              className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center text-[#222222] hover:bg-white/60 hover:text-[#B90E2E] transition-colors"
            >
              <UserIcon className="w-4.5 h-4.5 stroke-[1.8]" />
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
                className="relative w-9 h-9 sm:w-auto sm:h-9 sm:px-3 rounded-full flex items-center justify-center gap-1.5 text-[#222222] hover:bg-white/60 transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5 stroke-[1.8] shrink-0" />
                {cartCount > 0 && (
                  <span className="sm:hidden absolute top-0.5 right-0 min-w-[16px] h-4 px-1 rounded-full bg-[#B90E2E] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
                <span className="hidden sm:inline text-xs font-semibold tabular-nums">
                  ({cartCount})
                </span>
              </button>

              {cartPreviewOpen && cart.length > 0 && (
                <div className="hidden lg:block absolute right-0 top-full pt-2 w-80 z-50">
                  <div className="bg-white border border-[#EFE9E0] rounded-2xl shadow-xl p-4 space-y-3 text-[#222222]">
                    <div className="flex items-center justify-between border-b border-[#EFE9E0] pb-2">
                      <span className="text-xs font-semibold text-[#222222] flex items-center gap-1.5">
                        <ShoppingCart className="w-3.5 h-3.5 text-[#B90E2E]" />
                        {lang === 'hi' ? 'आपके कार्ट में उत्पाद' : 'In Your Cart'} ({cartCount})
                      </span>
                      <span className="text-xs font-bold text-[#B90E2E] tabular-nums">
                        {formatINR(cartSubtotal)}
                      </span>
                    </div>
                    <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div key={item.sku} className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-xl object-cover bg-[#FAF6F0] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-[#222222] truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#5E5752] tabular-nums">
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
                      className="w-full py-2.5 rounded-full bg-[#B90E2E] text-white text-xs font-semibold hover:bg-[#9A0A25] cursor-pointer transition-colors"
                    >
                      {lang === 'hi' ? 'कार्ट खोलें व चेकआउट करें' : 'Open Cart & Checkout'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Mobile Search Panel */}
        {mobileSearchOpen && (
          <div className="md:hidden border-t border-[#EFE9E0] px-3 py-2.5 bg-[#FAF6F0]">
            <Search variant="header-mobile" onNavigate={() => setMobileSearchOpen(false)} />
          </div>
        )}
      </header>

      {/* Mobile Slide-In Full Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print">
          <div
            className="fixed inset-0 bg-[#222222]/55 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            aria-label="Mobile Navigation Drawer"
            className="relative z-10 w-[88vw] max-w-sm bg-[#FAF6F0] h-full flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="px-4 py-4 flex items-center justify-between border-b border-[#EFE9E0] bg-[#FAF6F0]">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="leading-none inline-block"
              >
                <span className="font-display text-lg font-bold text-[#B90E2E] tracking-tight block">
                  kashmirayurveda.
                </span>
                <span className="block text-[8px] tracking-[0.22em] text-[#B90E2E]/85 font-medium mt-0.5">
                  pure himalayan wellness
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close drawer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#222222] hover:bg-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {/* Pill Search */}
              <Search variant="mobile" onNavigate={() => setMobileMenuOpen(false)} />

              {/* Crimson Gradient Interactive Quiz Banner Card */}
              <div className="bg-gradient-to-br from-[#8E0921] via-[#B90E2E] to-[#D1193B] text-white rounded-2xl p-4 flex items-center justify-between gap-3 shadow-md">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4 text-white" />
                  </span>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-semibold leading-snug">
                      {lang === 'hi' ? 'अपना सही उत्पाद खोजें' : 'Find your wellness match'}
                    </p>
                    <p className="text-[11px] text-white/85 leading-snug">
                      {lang === 'hi'
                        ? '4 छोटे प्रश्न · आपके लिए सही चयन।'
                        : 'Four quick questions. Picks made for you.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setQuizOpen(true);
                  }}
                  aria-label="Start wellness match quiz"
                  className="w-9 h-9 rounded-full bg-white text-[#B90E2E] flex items-center justify-center shrink-0 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Prepaid CTA Row */}
              <div className="flex items-center justify-between gap-2 px-1">
                <p className="text-xs text-[#5E5752] leading-snug">
                  {lang === 'hi' ? 'प्रीपेड पर अतिरिक्त ' : 'Get extra '}
                  <strong className="text-[#222222]">5% {lang === 'hi' ? 'छूट' : 'off'}</strong>{' '}
                  {lang === 'hi' ? 'और तेज़ डिलीवरी' : 'on prepaid orders'}
                </p>
                <Link
                  to="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 rounded-full bg-[#B90E2E] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#9A0A25]"
                >
                  {lang === 'hi' ? 'सभी खरीदें →' : 'Shop all →'}
                </Link>
              </div>

              {/* White Grouped Card: Browse by concern / Bestsellers / Bundles / Browse by type */}
              <div className="bg-white border border-[#EFE9E0] rounded-2xl overflow-hidden divide-y divide-[#EFE9E0] shadow-xs">
                {/* Expandable Browse by Concern */}
                <div className="p-3.5">
                  <button
                    type="button"
                    onClick={() => setConcernDrawerOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between text-sm font-semibold text-[#222222] cursor-pointer"
                  >
                    <span>{lang === 'hi' ? 'लक्ष्य के अनुसार चुनें' : 'Browse by concern'}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5E5752] transition-transform ${
                        concernDrawerOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {concernDrawerOpen && (
                    <div className="grid grid-cols-2 gap-2 pt-3">
                      {concernTiles.map((tile) => (
                        <Link
                          key={tile.label}
                          to={tile.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`${tile.bg} rounded-xl p-2.5 space-y-0.5 hover:opacity-90 transition-opacity`}
                        >
                          <p className="text-xs font-bold leading-tight">{tile.label}</p>
                          <p className="text-[10px] opacity-85 truncate">{tile.sub}</p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bestsellers */}
                <Link
                  to="/shop?tag=bestseller"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3.5 py-3 flex items-center justify-between text-sm font-semibold text-[#222222] hover:bg-[#FAF6F0]"
                >
                  <span>{ui.nav.bestSellers}</span>
                  <ChevronRight className="w-4 h-4 text-[#5E5752]" />
                </Link>

                {/* Bundles & Save */}
                <Link
                  to="/#wellness-combos"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3.5 py-3 flex items-center justify-between text-sm font-semibold text-[#222222] hover:bg-[#FAF6F0]"
                >
                  <span className="inline-flex items-center gap-2">
                    <span>{lang === 'hi' ? 'कॉम्बो और बचत' : 'Bundles & Save'}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#DFF5E6] text-[#1B8A4B] text-[10px] font-bold uppercase">
                      {lang === 'hi' ? '37% तक छूट' : 'UP TO 37% OFF'}
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#5E5752]" />
                </Link>

                {/* Browse by Type */}
                <div className="px-3.5 py-3">
                  <button
                    type="button"
                    onClick={() => setTypeDrawerOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between text-sm font-semibold text-[#222222] cursor-pointer"
                  >
                    <span>{lang === 'hi' ? 'श्रेणी के अनुसार' : 'Browse by type'}</span>
                    <ChevronRight
                      className={`w-4 h-4 text-[#5E5752] transition-transform ${
                        typeDrawerOpen ? 'rotate-90' : ''
                      }`}
                    />
                  </button>
                  {typeDrawerOpen && (
                    <div className="pt-2 space-y-1">
                      {localizedCategories.slice(0, 8).map((c) => (
                        <Link
                          key={c.id}
                          to={`/category/${c.slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-1.5 px-2 rounded-lg text-xs text-[#5E5752] hover:bg-[#FAF6F0] hover:text-[#B90E2E]"
                        >
                          {c.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* LEARN Pill Row */}
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C837D] px-1">
                  {lang === 'hi' ? 'जानें' : 'LEARN'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/kashmiri-saffron"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2 rounded-full bg-white border border-[#EFE9E0] text-xs font-medium text-[#222222] hover:border-[#B90E2E]"
                  >
                    {lang === 'hi' ? 'हमारा विज्ञान' : 'Our Science'}
                  </Link>
                  <Link
                    to="/about"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2 rounded-full bg-white border border-[#EFE9E0] text-xs font-medium text-[#222222] hover:border-[#B90E2E]"
                  >
                    {lang === 'hi' ? 'हमारे बारे में' : 'About us'}
                  </Link>
                  <Link
                    to="/blog"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2 rounded-full bg-white border border-[#EFE9E0] text-xs font-medium text-[#222222] hover:border-[#B90E2E]"
                  >
                    {lang === 'hi' ? 'ब्लॉग' : 'Blog'}
                  </Link>
                </div>
              </div>

              {/* HELP Hairline Links */}
              <div className="space-y-1 pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C837D] px-1 pb-1">
                  {lang === 'hi' ? 'सहायता' : 'HELP'}
                </p>
                <div className="divide-y divide-[#EFE9E0]">
                  <Link
                    to="/track-order"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-1 flex items-center justify-between text-xs font-medium text-[#222222]"
                  >
                    <span>{lang === 'hi' ? 'ऑर्डर ट्रैक करें' : 'Track my order'}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#8C837D]" />
                  </Link>
                  <Link
                    to="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-1 flex items-center justify-between text-xs font-medium text-[#222222]"
                  >
                    <span>{lang === 'hi' ? 'संपर्क करें' : 'Contact us'}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#8C837D]" />
                  </Link>
                  <Link
                    to="/shipping-policy"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-1 flex items-center justify-between text-xs font-medium text-[#222222]"
                  >
                    <span>{ui.footer.shipping}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#8C837D]" />
                  </Link>
                  <Link
                    to="/return-policy"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 px-1 flex items-center justify-between text-xs font-medium text-[#222222]"
                  >
                    <span>{ui.footer.returns}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#8C837D]" />
                  </Link>
                  <div className="py-2.5 px-1 flex items-center justify-between">
                    <span className="text-xs font-medium text-[#222222]">
                      {lang === 'hi' ? 'भाषा / Language' : 'Language / भाषा'}
                    </span>
                    <LanguageSelector variant="compact" />
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Drawer Bottom Bar */}
            <div className="p-3.5 bg-white border-t border-[#EFE9E0] flex items-center gap-2.5">
              <Link
                to={user?.role === 'admin' ? '/admin' : '/account'}
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-full border border-[#222222] text-xs font-semibold text-[#222222] inline-flex items-center justify-center gap-1.5 hover:bg-[#FAF6F0]"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>
                  {user ? (lang === 'hi' ? 'मेरा खाता' : 'My Account') : lang === 'hi' ? 'लॉग इन' : 'Log in'}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setCartOpen(true);
                }}
                aria-label="Open Cart"
                className="px-5 py-2.5 rounded-full bg-[#B90E2E] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#9A0A25] cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="tabular-nums">{cartCount}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="flex-1">{children}</main>

      {/* Pre-Footer Glowing Community Orb Section + Domed Crimson Footer */}
      <div className="mt-14 no-print">
        <section className="relative overflow-hidden bg-gradient-to-b from-[#690517] via-[#980923] to-[#B90E2E] text-white pt-14 pb-24 px-4 sm:px-6 text-center">
          {/* Glowing Deep Crimson Orb */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[380px] sm:h-[380px] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,140,160,0.42),rgba(185,14,46,0.75)_45%,rgba(55,2,12,0.92)_100%)] shadow-[0_0_80px_rgba(255,90,120,0.28)]"
          />
          <div className="relative z-10 max-w-md mx-auto space-y-5">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              {lang === 'hi' ? 'शुद्ध हिमालयी समुदाय से जुड़ें' : 'Join the pure community'}
            </h2>
            <p className="text-xs sm:text-sm text-white/85">
              {lang === 'hi'
                ? 'पंपोर फसल अपडेट, शुद्धता रिपोर्ट और विशेष छूट सबसे पहले प्राप्त करें।'
                : 'Get seasonal Pampore harvest alerts, lab notes & subscriber-only wellness offers.'}
            </p>
            <NewsletterSubscribe tone="dark" />
          </div>
        </section>

        {/* Convex Domed Crimson Footer */}
        <footer className="-mt-12 relative z-20 bg-[#B90E2E] text-white rounded-t-[50%_40px] sm:rounded-t-[50%_92px] pt-12 pb-10">
          <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
            {/* Centered Crisp White Brand Wordmark */}
            <div className="text-center space-y-2">
              <Link to="/" className="inline-block">
                <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  kashmirayurveda.
                </span>
                <span className="block text-[11px] tracking-[0.26em] text-white/85 font-medium mt-1">
                  pure himalayan wellness
                </span>
              </Link>
            </div>

            {/* White Hairline Accordions (+ / -) */}
            <div className="divide-y divide-white/25 border-t border-b border-white/25">
              {footerAccordions.map((group) => {
                const isOpen = openFooterSection === group.id;
                return (
                  <div key={group.id} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenFooterSection(isOpen ? null : group.id)}
                      className="w-full flex items-center justify-between text-left text-base sm:text-lg font-medium text-white cursor-pointer py-1"
                    >
                      <span>{group.title}</span>
                      {isOpen ? (
                        <Minus className="w-5 h-5 shrink-0" />
                      ) : (
                        <Plus className="w-5 h-5 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="pt-3 pb-1 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm text-white/90">
                        {group.links.map((lnk) => (
                          <Link
                            key={lnk.to + lnk.label}
                            to={lnk.to}
                            className="hover:underline hover:text-white"
                          >
                            {lnk.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Contact Us Accordion */}
              <div className="py-3.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenFooterSection(openFooterSection === 'contact' ? null : 'contact')
                  }
                  className="w-full flex items-center justify-between text-left text-base sm:text-lg font-medium text-white cursor-pointer py-1"
                >
                  <span>{lang === 'hi' ? 'संपर्क करें' : 'Contact us'}</span>
                  {openFooterSection === 'contact' ? (
                    <Minus className="w-5 h-5 shrink-0" />
                  ) : (
                    <Plus className="w-5 h-5 shrink-0" />
                  )}
                </button>
                {openFooterSection === 'contact' && (
                  <div className="pt-3 pb-1 space-y-2 text-xs sm:text-sm text-white/90">
                    <p>{settings.address}</p>
                    <div className="flex flex-wrap gap-4 pt-1">
                      <a
                        href={`mailto:${settings.supportEmail}`}
                        className="inline-flex items-center gap-1.5 hover:underline"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {settings.supportEmail}
                      </a>
                      <a
                        href={buildWhatsAppLink(settings.whatsappNumber, 'Namaste Kashmir Ayurveda!')}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 hover:underline"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Copyright, Tax Info & Social White Circles */}
            <div className="space-y-5 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 text-xs sm:text-sm text-white/90">
                  <p className="font-semibold text-white">
                    © {settings.brandName} {new Date().getFullYear()}. All Rights Reserved
                  </p>
                  <p className="text-white/80">
                    {lang === 'hi'
                      ? `गुंदबल, पाम्पोर, कश्मीर · GSTIN: ${settings.gstin}`
                      : `Gundbal, Pampore, Kashmir · GSTIN: ${settings.gstin}`}
                  </p>
                </div>

                {/* White Circular Social Buttons */}
                <div className="flex items-center justify-center gap-3">
                  <a
                    href="https://instagram.com/kashmirayurveda.in"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Kashmir Ayurveda Instagram"
                    className="w-11 h-11 rounded-full bg-white text-[#B90E2E] flex items-center justify-center shadow-md hover:scale-105 transition-transform"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a
                    href={buildWhatsAppLink(settings.whatsappNumber, 'Namaste Kashmir Ayurveda!')}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Kashmir Ayurveda WhatsApp"
                    className="w-11 h-11 rounded-full bg-white text-[#B90E2E] flex items-center justify-center shadow-md hover:scale-105 transition-transform"
                  >
                    <MessageCircle className="w-5 h-5" />
                  </a>
                  <a
                    href={`mailto:${settings.supportEmail}`}
                    aria-label="Email Kashmir Ayurveda"
                    className="w-11 h-11 rounded-full bg-white text-[#B90E2E] flex items-center justify-center shadow-md hover:scale-105 transition-transform"
                  >
                    <Mail className="w-5 h-5" />
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/20 text-[11px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-white/15 text-white font-medium">
                    India (INR ₹)
                  </span>
                  <LanguageSelector variant="full" tone="dark" />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-white text-[#222222]">UPI</span>
                  <span className="px-2.5 py-1 rounded-full bg-white text-[#222222]">Razorpay</span>
                  <span className="px-2.5 py-1 rounded-full bg-white text-[#222222]">Cards</span>
                  <span className="px-2.5 py-1 rounded-full bg-white text-[#222222]">COD</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>

      <SupportChatBubble />
      <CartDrawer />
      <WellnessMatchQuizModal open={quizOpen} onClose={() => setQuizOpen(false)} />
    </div>
  );
}
