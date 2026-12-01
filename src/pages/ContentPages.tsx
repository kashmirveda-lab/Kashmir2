import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { FAQS_I18N, POLICY_TRANSLATIONS } from '../lib/translations';
import { Artisans } from '../components/Artisans';
import type { BlogPost } from '../types';

export function AboutPage() {
  const { settings } = useStore();
  const { lang, ui } = useLanguage();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-14">
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6B43]">
          {ui.content.aboutKicker}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#1C1E1B]">
          {lang === 'hi'
            ? 'पाम्पोर की करेवा पहाड़ियों और लद्दाख से प्रेरित विरासत'
            : settings.storyTitle}
        </h1>
        <p className="text-base text-[#5E5D57] leading-relaxed">
          {lang === 'hi'
            ? 'भारत की ऐतिहासिक केसर राजधानी गुंदबल, पाम्पोर में जन्मे कश्मीर आयुर्वेद की साझेदारी पीढ़ी-दर-पीढ़ी केसर उत्पादकों, जंगली शहद संग्रहकर्ताओं और आयुर्वेदिक वैद्यों से जुड़ी है। हर जार कम तापमान पर, छोटे बैचों में और लैब-परीक्षण के बाद पैक किया जाता है।'
            : settings.storyBody}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#E6E2DA] bg-[#F2EFE9]">
          <img
            src={settings.storyImageUrl}
            alt="Pampore Saffron Fields, Kashmir"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#1C2521]/85 to-transparent text-[#FAF9F6]">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#DFC69E] font-semibold">
              {ui.home.pamporeLabel}
            </p>
            <p className="font-display text-lg">
              {lang === 'hi' ? 'केसर के खेत और वन शहद' : 'Saffron Terraces & Forest Honeys'}
            </p>
          </div>
        </div>
        <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-[#E6E2DA] bg-[#F2EFE9]">
          <img
            src="/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg"
            alt="Leh-Ladakh Sea Buckthorn Valleys"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#1C2521]/85 to-transparent text-[#FAF9F6]">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#DFC69E] font-semibold">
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
          <div key={item.title} className="bg-white p-7 rounded-xl border border-[#E6E2DA]">
            <h2 className="font-display text-2xl font-semibold text-[#1C1E1B]">{item.title}</h2>
            <p className="text-sm text-[#5E5D57] mt-2 leading-relaxed">{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="pt-8 border-t border-[#E6E2DA]">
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
      <div className="lg:col-span-5 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6B43]">
          {ui.content.contactKicker}
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-[#1C1E1B]">
          {ui.content.contactTitle}
        </h1>
        <p className="text-sm text-[#5E5D57] leading-relaxed">{ui.content.contactSubtitle}</p>

        <div className="space-y-4 pt-2 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#243D32] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1C1E1B]">{ui.content.harvestCenter}</p>
              <p className="text-[#5E5D57]">{settings.address}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#243D32] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1C1E1B]">{ui.content.phoneLabel}</p>
              <p className="font-mono text-[#5E5D57]">{settings.phone}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#243D32] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1C1E1B]">{ui.content.supportLabel}</p>
              <p className="text-[#5E5D57]">{settings.supportEmail}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-[#E6E2DA] rounded-xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5E5D57] mb-1">
                {ui.content.fullName}
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E5D57] mb-1">
                {ui.content.email}
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5E5D57] mb-1">
                {ui.content.phone}
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E5D57] mb-1">
                {ui.content.subject}
              </label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5E5D57] mb-1">
              {ui.content.message}
            </label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
            />
          </div>
          {needsGoogle && !user && (
            <div className="p-3 rounded-lg bg-[#FAF9F6] border border-[#E6E2DA] text-xs text-[#1C1E1B] flex flex-wrap items-center justify-between gap-2">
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
                className="px-3 py-1.5 rounded-lg bg-[#243D32] text-[#FAF9F6] font-medium cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          )}
          <button
            type="submit"
            disabled={sending}
            className="w-full py-3 bg-[#243D32] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#182922] cursor-pointer"
          >
            {sending ? ui.content.sendingBtn : ui.content.sendBtn}
          </button>
        </form>
      </div>
    </div>
  );
}

export function BlogPage() {
  const { blogs } = useStore();
  const { lang, ui, tBlog } = useLanguage();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const localizedBlogs = blogs.map(tBlog);
  const selected = selectedId ? localizedBlogs.find((b) => b.id === selectedId) || null : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
      <div className="border-b border-[#E6E2DA] pb-6 mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6B43]">
          {ui.content.blogKicker}
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-[#1C1E1B] mt-1">
          {ui.content.blogTitle}
        </h1>
      </div>

      {selected ? (
        <article className="bg-white border border-[#E6E2DA] rounded-xl p-8 space-y-6 max-w-3xl mx-auto">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="text-xs font-medium text-[#243D32] hover:underline cursor-pointer"
          >
            ← {ui.content.backArticles}
          </button>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1E1B]">
            {selected.title}
          </h2>
          <p className="text-xs text-[#8A877F]">
            {selected.author} ·{' '}
            {new Date(selected.publishedAt).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN')}
          </p>
          <img
            src={selected.imageUrl}
            alt={selected.title}
            referrerPolicy="no-referrer"
            className="w-full aspect-[16/9] object-cover rounded-xl bg-[#F2EFE9]"
          />
          <p className="text-base text-[#1C1E1B] leading-relaxed whitespace-pre-line">
            {selected.content}
          </p>
        </article>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {localizedBlogs.map((post: BlogPost) => (
            <article
              key={post.id}
              onClick={() => setSelectedId(post.id)}
              className="bg-white border border-[#E6E2DA] rounded-xl overflow-hidden cursor-pointer hover:border-[#243D32] transition-colors"
            >
              <div className="aspect-[4/3] bg-[#F2EFE9]">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-2">
                <p className="text-xs text-[#8A877F]">
                  {new Date(post.publishedAt).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN')} ·{' '}
                  {post.author}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#1C1E1B]">
                  {post.title}
                </h2>
                <p className="text-sm text-[#5E5D57] line-clamp-3">{post.excerpt}</p>
              </div>
            </article>
          ))}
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
      <h1 className="font-display text-4xl font-semibold tracking-tight text-[#1C1E1B] mb-8">
        {ui.content.faqTitle}
      </h1>
      <div className="space-y-3">
        {faqs.map((item, idx) => (
          <div key={item.q} className="bg-white border border-[#E6E2DA] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-[#1C1E1B] cursor-pointer"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform text-[#5E5D57] ${
                  openIdx === idx ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openIdx === idx && (
              <div className="px-6 pb-5 text-sm text-[#5E5D57] leading-relaxed border-t border-[#F2EFE9] pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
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

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-8">
      <div className="pb-6 border-b border-[#E6E2DA]">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6B43]">
          {settings.brandName} · {ui.content.legalLabel}
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-[#1C1E1B] mt-1">{policy.title}</h1>
      </div>
      <div className="space-y-6 bg-white p-8 rounded-xl border border-[#E6E2DA]">
        {policy.sections.map((s) => (
          <section key={s.heading} className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-[#1C1E1B]">{s.heading}</h2>
            <p className="text-sm text-[#5E5D57] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
