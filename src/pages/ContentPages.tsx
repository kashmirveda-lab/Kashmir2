import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Check, Copy, Mail, MapPin, Minus, Phone, Plus, Share2 } from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { FAQS_I18N, POLICY_TRANSLATIONS } from '../lib/translations';
import { Artisans } from '../components/Artisans';
import { ContentSeoMeta } from '../components/SeoMetaManager';
import type { BlogPost } from '../types';

export function AboutPage() {
  const { settings } = useStore();
  const { lang, ui } = useLanguage();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-14">
      <ContentSeoMeta
        title="Our Heritage Story — Gundbal, Pampore Saffron & Ladakh Origins"
        description="Meet the saffron growers, wild Sea Buckthorn harvesters, and mountain honey beekeepers behind Kashmir Ayurveda in Gundbal, Pampore (191103)."
        path="/about"
      />
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B90E2E]">
          {ui.content.aboutKicker}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-tight text-[#222222]">
          {lang === 'hi'
            ? 'पाम्पोर की करेवा पहाड़ियों और लद्दाख से प्रेरित विरासत'
            : settings.storyTitle}
        </h1>
        <p className="text-base text-[#5E5752] leading-relaxed">
          {lang === 'hi'
            ? 'भारत की ऐतिहासिक केसर राजधानी गुंदबल, पाम्पोर में जन्मे कश्मीर आयुर्वेद की साझेदारी पीढ़ी-दर-पीढ़ी केसर उत्पादकों, जंगली शहद संग्रहकर्ताओं और आयुर्वेदिक वैद्यों से जुड़ी है। हर जार कम तापमान पर, छोटे बैचों में और लैब-परीक्षण के बाद पैक किया जाता है।'
            : settings.storyBody}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#EFE9E0] bg-[#FAF6F0]">
          <img
            src={settings.storyImageUrl}
            alt="Pampore Saffron Fields, Kashmir"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#8E0921]/90 to-transparent text-[#FAF6F0]">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#FCEEEF] font-semibold">
              {ui.home.pamporeLabel}
            </p>
            <p className="font-display text-lg">
              {lang === 'hi' ? 'केसर के खेत और वन शहद' : 'Saffron Terraces & Forest Honeys'}
            </p>
          </div>
        </div>
        <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#EFE9E0] bg-[#FAF6F0]">
          <img
            src="/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg"
            alt="Leh-Ladakh Sea Buckthorn Valleys"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#8E0921]/90 to-transparent text-[#FAF6F0]">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#FCEEEF] font-semibold">
              {ui.home.ladakhLabel}
            </p>
            <p className="font-display text-lg">
              {lang === 'hi'
                ? 'उच्च पर्वतीय सी बकथॉर्न व शिलाजीत'
                : 'High-Altitude Sea Buckthorn & Shilajit'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(lang === 'hi'
          ? [
              {
                title: 'GI-टैग पाम्पोर प्रामाणिकता',
                detail: 'गुंदबल के किसानों के साथ सीधी साझेदारी और हर केसर जार पर ट्रेस करने योग्य बैच कोड।',
              },
              {
                title: 'NABL लैब एवं शुद्धता प्रमाणित',
                detail: 'ISO-3632 केसर शक्ति, NMR शहद शुद्धता और भारी धातु परीक्षित हिमालयी शिलाजीत।',
              },
              {
                title: 'छोटे बैच की कोल्ड प्रोसेसिंग',
                detail: 'लकड़ी के कोल्हू से निकाले गए तेल और बिना गर्म किया कच्चा शहद एंजाइमों को सुरक्षित रखता है।',
              },
              {
                title: 'पूरे भारत में बीमित डिस्पैच',
                detail: 'कश्मीर से 24 घंटे के भीतर सुरक्षित, टैम्पर-प्रूफ कांच की पैकेजिंग में रवानगी।',
              },
            ]
          : settings.whyChooseItems
        ).map((item) => (
          <div key={item.title} className="bg-[#FFFFFF] p-7 rounded-[22px] border border-[#EFE9E0]">
            <h2 className="font-display text-2xl font-medium text-[#222222]">{item.title}</h2>
            <p className="text-sm text-[#5E5752] mt-2 leading-relaxed">{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="pt-8 border-t border-[#EFE9E0]">
        <Artisans showStoryLink={false} />
      </div>
    </div>
  );
}

export function ContactPage() {
  const { user, signInWithGoogle, settings, notify } = useStore();
  const { ui } = useLanguage();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [needsGoogle, setNeedsGoogle] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setNeedsGoogle(false);
    try {
      await api.submitContact(form);
      notify('Message received! Our Pampore support desk will reply within 24 hours.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send message';
      if (!user && msg.toLowerCase().includes('google')) {
        setNeedsGoogle(true);
      }
      notify(msg, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
      <ContentSeoMeta
        title="Contact Kashmir Ayurveda — Pampore Botanicals & Support"
        description="Contact Kashmir Ayurveda in Gundbal, Pampore (+91 9055369177) for Kashmiri saffron dosage guidance, Sea Buckthorn info, NABL reports & support."
        path="/contact"
      />
      <div className="lg:col-span-5 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B90E2E]">
          {ui.content.contactKicker}
        </p>
        <h1 className="font-display text-4xl font-normal tracking-tight text-[#222222]">
          {ui.content.contactTitle}
        </h1>
        <p className="text-sm text-[#5E5752] leading-relaxed">{ui.content.contactSubtitle}</p>

        <div className="space-y-4 pt-2 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#B90E2E] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#222222]">{ui.content.harvestCenter}</p>
              <p className="text-[#5E5752]">{settings.address}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#B90E2E] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#222222]">{ui.content.phoneLabel}</p>
              <p className="font-mono text-[#5E5752]">{settings.phone}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#B90E2E] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#222222]">{ui.content.supportLabel}</p>
              <p className="text-[#5E5752]">{settings.supportEmail}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5E5752] mb-1">
                {ui.content.fullName}
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E5752] mb-1">
                {ui.content.email}
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5E5752] mb-1">
                {ui.content.phone}
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E5752] mb-1">
                {ui.content.subject}
              </label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5E5752] mb-1">
              {ui.content.message}
            </label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
            />
          </div>
          {needsGoogle && !user && (
            <div className="p-3 rounded-lg bg-[#FAF6F0] border border-[#EFE9E0] text-xs text-[#222222] flex flex-wrap items-center justify-between gap-2">
              <span>Sign in with Google to submit your contact enquiry directly.</span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await signInWithGoogle();
                    setNeedsGoogle(false);
                    notify('Signed in! Click Send Message to submit.');
                  } catch (err) {
                    notify(err instanceof Error ? err.message : 'Google sign-in failed', 'error');
                  }
                }}
                className="px-4 py-1.5 rounded-full bg-[#B90E2E] text-[#FAF6F0] font-medium cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          )}
          <button
            type="submit"
            disabled={sending}
            className="w-full py-3 bg-[#B90E2E] text-[#FAF6F0] text-sm font-semibold rounded-full hover:bg-[#8E0921] cursor-pointer transition-colors"
          >
            {sending ? ui.content.sendingBtn : ui.content.sendBtn}
          </button>
        </form>
      </div>
    </div>
  );
}

export function BlogPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { blogs, products, notify } = useStore();
  const { lang, ui, tBlog, tProduct } = useLanguage();
  const [copiedSlug, setCopiedSlug] = useState(false);

  const localizedBlogs = blogs.map(tBlog);
  const selected = slug
    ? localizedBlogs.find((b) => b.slug === slug || b.id === slug) || null
    : null;

  const activeProducts = products.filter((p) => p.isActive !== false);
  const getArticleRecommendedProducts = (post: BlogPost) => {
    const s = (post.slug + ' ' + post.title).toLowerCase();
    let preferredSlugs: string[] = [];
    if (s.includes('oil') || s.includes('lavender') || s.includes('badam') || s.includes('walnut')) {
      preferredSlugs = [
        'kashmir-valley-pure-lavender-essential-oil',
        'kashmir-sun-dried-lavender-buds',
        'kashmiri-cold-pressed-badam-almond-oil',
        'kashmiri-cold-pressed-walnut-oil-akhrot-tel',
        'himalayan-wild-apricot-kernel-oil-khubani-tel',
        'kashmiri-sweet-almond-saffron-facial-oil',
      ];
    } else if (s.includes('sea-buckthorn') || s.includes('shilajit') || s.includes('ladakh')) {
      preferredSlugs = [
        'kashmir-ayurveda-sea-buckthorn-juice-500ml',
        'ladakh-wild-sea-buckthorn-pulp-elixir',
        'ladakh-sun-dried-wild-sea-buckthorn-berries',
        'pure-himalayan-gold-grade-shilajit-resin',
        'himalayan-shilajit-4-in-1-wellness-combo',
        'kashmiri-ashwagandha-pampore-saffron-root-extract',
      ];
    } else {
      preferredSlugs = [
        'pampore-grade-a1-mongra-saffron',
        'premium-kashmiri-saffron-reserve',
        'authentic-pampore-lacha-kashmiri-saffron',
        'royal-pampore-saffron-kashmiri-kahwa',
        'kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g',
        'kashmir-royal-kumkumadi-saffron-elixir',
      ];
    }
    const matched = preferredSlugs
      .map((ps) => activeProducts.find((p) => p.slug === ps))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    return (matched.length > 0 ? matched : activeProducts.slice(0, 6)).map(tProduct);
  };

  const handleCopyGuideLink = async (post: BlogPost) => {
    const shareUrl = `${window.location.origin}/blog/${post.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(true);
      notify(lang === 'hi' ? 'लेख का लिंक कॉपी हो गया!' : 'Article link copied for sharing & citations');
      window.setTimeout(() => setCopiedSlug(false), 2400);
    } catch {
      notify(shareUrl, 'info');
    }
  };

  const handleShareGuide = async (post: BlogPost) => {
    const shareUrl = `${window.location.origin}/blog/${post.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text: post.excerpt, url: shareUrl });
        return;
      } catch {
        // user dismissed
      }
    }
    handleCopyGuideLink(post);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      {selected ? (
        <ContentSeoMeta
          title={`${selected.title} | Kashmir Ayurveda`}
          description={selected.excerpt}
          path={`/blog/${selected.slug}`}
          keywords="Kashmiri Mongra Saffron, कश्मीरी केसर, saffron price per gram, health benefits of organic saffron, Pampore kesar, pure Shilajit, organic essential oils"
          article={{
            headline: selected.title,
            image: selected.imageUrl,
            datePublished: selected.publishedAt,
            author: selected.author,
          }}
        />
      ) : (
        <ContentSeoMeta
          title="Kashmiri Saffron, Shilajit & Essential Oils Research Guides | Kashmir Ayurveda Journal"
          description="Informative guides on Kashmiri Mongra saffron (कश्मीरी केसर), Indian saffron price per gram, pure Shilajit testing, Ladakh Sea Buckthorn & organic essential oils."
          path="/blog"
        />
      )}

      <div className="border-b border-[#EFE9E0] pb-6 mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B90E2E]">
          {ui.content.blogKicker}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-[#222222] mt-1 [text-wrap:balance]">
          {ui.content.blogTitle}
        </h1>
        <p className="text-sm text-[#5E5752] mt-2 max-w-2xl leading-relaxed">
          {lang === 'hi'
            ? 'पाम्पोर मोंगरा केसर के फायदे, केसर प्राइस पर ग्राम, शुद्ध शिलाजीत जांच और ऑर्गेनिक एसेंशियल ऑयल्स पर प्रामाणिक शोध लेख।'
            : 'In-depth botanical research on Pampore Mongra kesar, saffron price per gram, NABL-tested pure Shilajit, and wood-pressed Kashmiri oils.'}
        </p>
      </div>

      {selected ? (
        <article className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-6 sm:p-8 space-y-6 max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('/blog')}
              className="min-h-[40px] inline-flex items-center text-xs font-semibold text-[#B90E2E] hover:underline cursor-pointer"
            >
              ← {ui.content.backArticles}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyGuideLink(selected)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF6F0] border border-[#EFE9E0] text-xs font-medium text-[#222222] hover:border-[#B90E2E] cursor-pointer"
              >
                {copiedSlug ? (
                  <Check className="w-3.5 h-3.5 text-[#B90E2E]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#5E5752]" />
                )}
                <span>
                  {copiedSlug
                    ? lang === 'hi'
                      ? 'लिंक कॉपी हुआ'
                      : 'Copied Link'
                    : lang === 'hi'
                    ? 'गाइड लिंक कॉपी करें'
                    : 'Cite / Copy Link'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleShareGuide(selected)}
                aria-label="Share article"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#B90E2E] text-[#FAF6F0] text-xs font-semibold hover:bg-[#8E0921] cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'शेयर' : 'Share'}</span>
              </button>
            </div>
          </div>

          <h2 className="font-display text-2xl sm:text-4xl font-normal text-[#222222] leading-tight [text-wrap:balance]">
            {selected.title}
          </h2>
          <p className="text-xs text-[#5E5752]">
            {selected.author} ·{' '}
            {new Date(selected.publishedAt).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN')}
          </p>
          <img
            src={selected.imageUrl}
            alt={selected.title}
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full aspect-[16/9] object-cover rounded-xl bg-[#FAF6F0]"
          />
          <p className="text-base text-[#222222] leading-relaxed whitespace-pre-line">
            {selected.content}
          </p>

          <div className="pt-6 border-t border-[#EFE9E0] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B90E2E]">
                {lang === 'hi'
                  ? 'इस गाइड से जुड़े शुद्ध और नए उत्पाद देखें'
                  : 'Featured & New Formulations From This Guide'}
              </p>
              <Link
                to="/kashmiri-saffron"
                className="text-xs font-semibold text-[#B90E2E] hover:underline"
              >
                {lang === 'hi' ? 'कश्मीरी केसर गाइड हब →' : 'Kashmiri Saffron Hub →'}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {getArticleRecommendedProducts(selected).map((prod) => (
                <Link
                  key={prod.id}
                  to={`/product/${prod.slug}`}
                  className="p-3 rounded-lg bg-[#FAF6F0] border border-[#EFE9E0] hover:border-[#B90E2E] text-xs font-semibold text-[#222222] flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="line-clamp-1 block">{prod.name}</span>
                    <span className="text-[11px] font-medium text-[#B90E2E] tabular-nums">
                      ₹{prod.sellingPrice.toLocaleString('en-IN')} · {prod.weight}
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B90E2E] shrink-0" />
                </Link>
              ))}
            </div>

            {localizedBlogs.filter((b) => b.slug !== selected.slug).length > 0 && (
              <div className="pt-4 border-t border-[#EFE9E0] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="font-semibold text-[#5E5752]">
                  {lang === 'hi' ? 'अन्य शोध लेख:' : 'More Research Guides:'}
                </span>
                {localizedBlogs
                  .filter((b) => b.slug !== selected.slug)
                  .map((other) => (
                    <Link
                      key={other.id}
                      to={`/blog/${other.slug}`}
                      className="font-semibold text-[#B90E2E] hover:underline"
                    >
                      {other.title} →
                    </Link>
                  ))}
              </div>
            )}
          </div>
        </article>
      ) : (
        <div className="space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {localizedBlogs.map((post: BlogPost) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl overflow-hidden hover:border-[#B90E2E] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#FAF6F0] overflow-hidden">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="text-xs text-[#5E5752]">
                      {new Date(post.publishedAt).toLocaleDateString(
                        lang === 'hi' ? 'hi-IN' : 'en-IN'
                      )}{' '}
                      · {post.author}
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#222222] group-hover:text-[#B90E2E] transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-sm text-[#5E5752] line-clamp-3">{post.excerpt}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B90E2E] pt-3">
                    {lang === 'hi' ? 'पूरा गाइड पढ़ें' : 'Read Full Research Guide'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <section className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#222222]">
                {lang === 'hi'
                  ? 'ब्लॉग गाइड से सीधे हमारे प्रमुख व नए उत्पाद खरीदें'
                  : 'Shop Featured & New Himalayan Formulations Directly'}
              </h2>
              <Link
                to="/kashmiri-saffron"
                className="text-xs font-semibold text-[#B90E2E] hover:underline"
              >
                {lang === 'hi' ? 'कश्मीरी केसर पेज →' : 'Buy Kashmiri Saffron →'}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {activeProducts.map((rawProd) => {
                const lp = tProduct(rawProd);
                return (
                  <Link
                    key={rawProd.id}
                    to={`/product/${rawProd.slug}`}
                    className="p-3 rounded-lg bg-[#FAF6F0] border border-[#EFE9E0] hover:border-[#B90E2E] text-xs font-semibold text-[#222222] flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="truncate">{lp.name}</span>
                    <span className="text-[11px] text-[#B90E2E] shrink-0 tabular-nums">
                      ₹{rawProd.sellingPrice.toLocaleString('en-IN')}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export function FaqPage() {
  const { lang, ui } = useLanguage();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = FAQS_I18N[lang];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
      <ContentSeoMeta
        title="FAQs: Kashmiri Saffron, Ladakh Sea Buckthorn & Cold-Pressed Oils"
        description="Answers on verifying Pampore Mongra saffron purity, Ladakh Sea Buckthorn Omega-7 benefits, Badam/Walnut/Apricot oils, COD & Pan-India express shipping."
        path="/faq"
        faqs={faqs}
      />
      <div className="text-center mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B90E2E] mb-2">
          {lang === 'hi' ? 'शुद्धता और डिलीवरी सहायता' : 'Purity & Order Support'}
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#B90E2E]">
          {ui.content.faqTitle}
        </h1>
      </div>
      <div className="space-y-3.5">
        {faqs.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.q}
              className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-[20px] overflow-hidden shadow-[0_6px_18px_-10px_rgba(34,34,34,0.08)]"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 font-medium text-sm sm:text-base text-[#222222] cursor-pointer"
              >
                <span>{item.q}</span>
                <span className="w-7 h-7 rounded-full border-[1.5px] border-[#B90E2E] text-[#B90E2E] bg-white flex items-center justify-center shrink-0">
                  {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </span>
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-[#5E5752] leading-relaxed border-t border-[#EFE9E0] pt-3.5">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PolicyPage({
  policyKey,
}: {
  policyKey: keyof typeof POLICY_TRANSLATIONS;
}) {
  const { settings } = useStore();
  const { lang, ui } = useLanguage();
  const policy = POLICY_TRANSLATIONS[policyKey][lang];

  const pathMap: Record<keyof typeof POLICY_TRANSLATIONS, string> = {
    privacy: '/privacy-policy',
    terms: '/terms',
    shipping: '/shipping-policy',
    returnPolicy: '/return-policy',
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-8">
      <ContentSeoMeta
        title={`${policy.title} | Kashmir Ayurveda`}
        description={`${policy.title} for Kashmir Ayurveda orders dispatched from Gundbal, Pampore, Jammu & Kashmir.`}
        path={pathMap[policyKey]}
      />
      <div className="pb-6 border-b border-[#EFE9E0]">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B90E2E]">
          {settings.brandName} · {ui.content.legalLabel}
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-[#222222] mt-1">{policy.title}</h1>
      </div>
      <div className="space-y-6 bg-[#FFFFFF] p-8 rounded-2xl border border-[#EFE9E0]">
        {policy.sections.map((s) => (
          <section key={s.heading} className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#222222]">{s.heading}</h2>
            <p className="text-sm text-[#5E5752] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
