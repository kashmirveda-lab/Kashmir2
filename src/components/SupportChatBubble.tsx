import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { api, buildWhatsAppLink } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

type SupportChannel = 'email' | 'whatsapp';

export function SupportChatBubble() {
  const { user, signInWithGoogle, settings, notify } = useStore();
  const { lang } = useLanguage();

  const [open, setOpen] = useState(false);
  const [channel, setChannel] = useState<SupportChannel>('email');

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [needsGoogle, setNeedsGoogle] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || '');
      setEmail((prev) => prev || user.email || '');
      setPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const quickSubjects =
    lang === 'hi'
      ? ['उत्पाद सलाह', 'ऑर्डर स्थिति', 'थोक पूछताछ']
      : ['Product Guidance', 'Order Status', 'Wholesale / Bulk'];

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setNeedsGoogle(false);

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanSubject = (subject.trim() || 'Storefront Support Inquiry').slice(0, 200);
    const cleanMessage = message.trim();

    if (!cleanName || cleanName.length > 120) {
      setFormError(
        lang === 'hi' ? 'कृपया अपना नाम लिखें (1–120 अक्षर)।' : 'Please enter your name (1–120 characters).'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) || cleanEmail.length > 160) {
      setFormError(
        lang === 'hi' ? 'कृपया मान्य ईमेल पता दर्ज करें।' : 'Please enter a valid email address.'
      );
      return;
    }
    if (cleanMessage.length < 5 || cleanMessage.length > 2500) {
      setFormError(
        lang === 'hi'
          ? 'कृपया कम से कम 5 अक्षरों का संदेश लिखें।'
          : 'Please write an inquiry message (5–2500 characters).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitContact({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone.slice(0, 32),
        subject: cleanSubject,
        message: cleanMessage,
      });
      setSentId(res.id);
      setSubject('');
      setMessage('');
      notify(
        lang === 'hi'
          ? 'आपका संदेश हमारी सपोर्ट टीम को भेज दिया गया है।'
          : 'Inquiry sent to our Pampore support team!'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send inquiry.';
      setFormError(msg);
      if (!user && msg.toLowerCase().includes('google')) {
        setNeedsGoogle(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = [
    'Namaste Kashmir Ayurveda Support,',
    name.trim() ? `Name: ${name.trim()}` : '',
    subject.trim() ? `Topic: ${subject.trim()}` : '',
    message.trim() || 'I have a quick inquiry about your Himalayan formulations.',
  ]
    .filter(Boolean)
    .join('\n');

  const mailtoHref = `mailto:${encodeURIComponent(settings.supportEmail)}?subject=${encodeURIComponent(
    subject.trim() || 'Kashmir Ayurveda Support Inquiry'
  )}&body=${encodeURIComponent(
    [
      name.trim() ? `Name: ${name.trim()}` : '',
      phone.trim() ? `Phone: ${phone.trim()}` : '',
      '',
      message.trim(),
    ]
      .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
      .join('\n')
  )}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 no-print">
      {open && (
        <section
          id="support-chat-panel"
          role="dialog"
          aria-label={lang === 'hi' ? 'सपोर्ट पूछताछ चैट' : 'Customer Support Inquiry'}
          className="w-[min(calc(100vw-2rem),380px)] rounded-3xl bg-white border border-[#EFE9E0] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          {/* Header */}
          <div className="bg-[#B90E2E] text-white px-5 py-4 flex items-start justify-between gap-3 border-b border-[#9A0A25]">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80">
                {settings.brandName} · Pampore Desk
              </p>
              <h3 className="font-display text-xl font-semibold text-white leading-tight mt-0.5">
                {lang === 'hi' ? 'ग्राहक सहायता केंद्र' : 'How can we help you?'}
              </h3>
              <p className="text-[11px] text-white/85 mt-0.5">
                {lang === 'hi'
                  ? 'ईमेल या WhatsApp पर सीधे संपर्क करें'
                  : 'Message our team directly via Email or WhatsApp'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={lang === 'hi' ? 'चैट बंद करें' : 'Close support chat'}
              className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Channel Tabs */}
          <div className="grid grid-cols-2 bg-[#FAF6F0] border-b border-[#EFE9E0] p-1.5 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setChannel('email');
                setFormError('');
              }}
              className={`py-2 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                channel === 'email'
                  ? 'bg-white text-[#222222] shadow-xs border border-[#EFE9E0]'
                  : 'text-[#5E5752] hover:text-[#B90E2E]'
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-[#B90E2E]" />
              {lang === 'hi' ? 'ईमेल पूछताछ' : 'Email Support'}
            </button>
            <button
              type="button"
              onClick={() => {
                setChannel('whatsapp');
                setFormError('');
              }}
              className={`py-2 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                channel === 'whatsapp'
                  ? 'bg-[#B90E2E] text-white shadow-xs'
                  : 'text-[#5E5752] hover:text-[#B90E2E]'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-5 max-h-[70vh] overflow-y-auto">
            {channel === 'email' ? (
              sentId ? (
                <div className="py-4 text-center space-y-3">
                  <div className="w-11 h-11 rounded-full bg-[#DFF5E6] text-[#1B8A4B] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-xl font-semibold text-[#222222]">
                      {lang === 'hi' ? 'संदेश प्राप्त हुआ!' : 'Inquiry Received!'}
                    </p>
                    <p className="text-xs text-[#5E5752] leading-relaxed">
                      {lang === 'hi'
                        ? `हमारी टीम जल्द ही ${settings.supportEmail} से जवाब देगी।`
                        : `Our support desk (${settings.supportEmail}) will reply shortly.`}
                    </p>
                    <p className="text-[11px] font-mono text-[#8C837D]">Ref: {sentId}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSentId(null)}
                    className="px-4 py-2 text-xs font-semibold rounded-full border border-[#B90E2E] text-[#B90E2E] hover:bg-[#FCEEEF] cursor-pointer"
                  >
                    {lang === 'hi' ? 'नया संदेश भेजें' : 'Send Another Inquiry'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEmailSubmit} className="space-y-3" noValidate>
                  <div className="flex flex-wrap gap-1.5">
                    {quickSubjects.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setSubject(preset)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                          subject === preset
                            ? 'bg-[#B90E2E] text-white border-[#B90E2E]'
                            : 'bg-[#FAF6F0] text-[#5E5752] border-[#EFE9E0] hover:border-[#B90E2E]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={lang === 'hi' ? 'आपका नाम *' : 'Your Name *'}
                      aria-label="Your Name"
                      className="w-full px-3.5 py-2 text-xs bg-[#FAF6F0] border border-[#EFE9E0] rounded-xl focus:outline-none focus:border-[#B90E2E]"
                    />
                    <input
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={lang === 'hi' ? 'ईमेल *' : 'Your Email *'}
                      aria-label="Your Email"
                      className="w-full px-3.5 py-2 text-xs bg-[#FAF6F0] border border-[#EFE9E0] rounded-xl focus:outline-none focus:border-[#B90E2E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="tel"
                      maxLength={32}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={lang === 'hi' ? 'फ़ोन (वैकल्पिक)' : 'Phone (Optional)'}
                      aria-label="Phone Number"
                      className="w-full px-3.5 py-2 text-xs bg-[#FAF6F0] border border-[#EFE9E0] rounded-xl focus:outline-none focus:border-[#B90E2E]"
                    />
                    <input
                      type="text"
                      maxLength={200}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={lang === 'hi' ? 'विषय' : 'Subject / Topic'}
                      aria-label="Subject"
                      className="w-full px-3.5 py-2 text-xs bg-[#FAF6F0] border border-[#EFE9E0] rounded-xl focus:outline-none focus:border-[#B90E2E]"
                    />
                  </div>

                  <div>
                    <textarea
                      rows={3}
                      required
                      minLength={5}
                      maxLength={2500}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder={
                        lang === 'hi'
                          ? 'अपना प्रश्न या ऑर्डर सहायता विवरण यहाँ लिखें...'
                          : 'Write your question, product inquiry, or order note...'
                      }
                      aria-label="Inquiry message"
                      className="w-full px-3.5 py-2 text-xs bg-[#FAF6F0] border border-[#EFE9E0] rounded-xl focus:outline-none focus:border-[#B90E2E]"
                    />
                    <div className="flex items-center justify-between text-[10px] text-[#8C837D] mt-1">
                      <span>To: {settings.supportEmail}</span>
                      <span className="tabular-nums">{message.trim().length}/2500</span>
                    </div>
                  </div>

                  {formError && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-800 space-y-2">
                      <p>{formError}</p>
                      <div className="flex flex-wrap gap-2">
                        {needsGoogle && !user && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await signInWithGoogle();
                                setNeedsGoogle(false);
                                setFormError('');
                                notify('Signed in! Click Send Inquiry to submit.');
                              } catch (err) {
                                setFormError(
                                  err instanceof Error ? err.message : 'Google sign-in failed'
                                );
                              }
                            }}
                            className="px-3 py-1 rounded-full bg-[#B90E2E] text-white font-semibold cursor-pointer"
                          >
                            Continue with Google
                          </button>
                        )}
                        <a
                          href={mailtoHref}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#B90E2E] text-[#B90E2E] font-semibold bg-white hover:bg-[#FCEEEF]"
                        >
                          <Mail className="w-3 h-3" /> Open Email App
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-2.5 px-4 rounded-full bg-[#B90E2E] text-white text-xs font-semibold hover:bg-[#9A0A25] disabled:opacity-60 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {submitting
                        ? lang === 'hi'
                          ? 'भेजा जा रहा है...'
                          : 'Sending...'
                        : lang === 'hi'
                        ? 'ईमेल पूछताछ भेजें'
                        : 'Send Email Inquiry'}
                    </button>
                    <a
                      href={mailtoHref}
                      title={`Compose directly to ${settings.supportEmail}`}
                      className="p-2.5 rounded-full border border-[#EFE9E0] text-[#5E5752] hover:text-[#B90E2E] hover:border-[#B90E2E] transition-colors"
                      aria-label={`Open email client for ${settings.supportEmail}`}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </form>
              )
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#5E5752] leading-relaxed">
                  {lang === 'hi'
                    ? 'अपना संदेश लिखें और सीधे हमारे WhatsApp सपोर्ट डेस्क से चैट शुरू करें।'
                    : 'Type a quick note below and open a direct WhatsApp chat with our Pampore team.'}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {quickSubjects.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSubject(preset)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                        subject === preset
                          ? 'bg-[#B90E2E] text-white border-[#B90E2E]'
                          : 'bg-[#FAF6F0] text-[#5E5752] border-[#EFE9E0] hover:border-[#B90E2E]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === 'hi' ? 'आपका नाम (वैकल्पिक)' : 'Your Name (Optional)'}
                  aria-label="Your Name for WhatsApp"
                  className="w-full px-3.5 py-2 text-xs bg-[#FAF6F0] border border-[#EFE9E0] rounded-xl focus:outline-none focus:border-[#B90E2E]"
                />

                <textarea
                  rows={3}
                  maxLength={1000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    lang === 'hi'
                      ? 'WhatsApp पर पूछने के लिए अपना प्रश्न लिखें...'
                      : 'Write your message for WhatsApp...'
                  }
                  aria-label="WhatsApp message"
                  className="w-full px-3.5 py-2 text-xs bg-[#FAF6F0] border border-[#EFE9E0] rounded-xl focus:outline-none focus:border-[#B90E2E]"
                />

                <a
                  href={buildWhatsAppLink(settings.whatsappNumber, whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-full bg-[#1B8A4B] text-white text-xs font-semibold hover:bg-[#15723D] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  {lang === 'hi'
                    ? `WhatsApp पर भेजें (${settings.whatsappNumber})`
                    : `Start WhatsApp Chat (${settings.whatsappNumber})`}
                </a>
              </div>
            )}
          </div>

          {/* Footer Contact Bar */}
          <div className="px-4 py-2.5 bg-[#FAF6F0] border-t border-[#EFE9E0] flex items-center justify-between text-[11px] text-[#5E5752]">
            <a href={`mailto:${settings.supportEmail}`} className="hover:text-[#B90E2E] truncate">
              {settings.supportEmail}
            </a>
            <span className="font-mono shrink-0">{settings.phone}</span>
          </div>
        </section>
      )}

      {/* Floating Trigger Bubble */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="support-chat-panel"
        aria-label={open ? 'Close support chat' : 'Open customer support chat'}
        className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#B90E2E] text-white border border-white/25 shadow-xl text-xs font-semibold hover:bg-[#9A0A25] transition-all cursor-pointer"
      >
        {open ? (
          <X className="w-4 h-4" />
        ) : (
          <MessageCircle className="w-4 h-4" />
        )}
        <span className="hidden sm:inline">
          {open
            ? lang === 'hi'
              ? 'बंद करें'
              : 'Close'
            : lang === 'hi'
            ? 'सहायता · ईमेल / WhatsApp'
            : 'Support · Email / WhatsApp'}
        </span>
      </button>
    </div>
  );
}
