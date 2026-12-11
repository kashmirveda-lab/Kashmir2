import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterSubscribe({ tone = 'dark' }: { tone?: 'light' | 'dark' } = {}) {
  const { user, signInWithGoogle, notify } = useStore();
  const { ui } = useLanguage();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [needsGoogleAuth, setNeedsGoogleAuth] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subscribedEmail, setSubscribedEmail] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const isLight = tone === 'light';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setError(ui.newsletter.emptyErr);
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError(ui.newsletter.invalidErr);
      return;
    }

    setError('');
    setNeedsGoogleAuth(false);
    setSubmitting(true);
    try {
      const res = await api.subscribeNewsletter(trimmed);
      const message =
        res.message || 'Subscribed to Kashmir Ayurveda wellness notes and seasonal offers.';
      setSubscribedEmail(trimmed.toLowerCase());
      setSuccessMessage(message);
      setEmail('');
      notify(message, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Subscription failed. Please try again.';
      setError(msg);
      if (!user && msg.toLowerCase().includes('google')) {
        setNeedsGoogleAuth(true);
      }
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (subscribedEmail) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`rounded-2xl border p-4 text-xs space-y-2 ${
          isLight
            ? 'bg-white border-[#EFE9E0] text-[#222222]'
            : 'bg-[#8E0921] border-white/25 text-white'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <CheckCircle2
            className={`w-4 h-4 shrink-0 mt-0.5 ${isLight ? 'text-[#1B8A4B]' : 'text-[#DFF5E6]'}`}
          />
          <div className="space-y-1 min-w-0">
            <p className={`font-semibold ${isLight ? 'text-[#222222]' : 'text-white'}`}>
              {ui.newsletter.successTitle}
            </p>
            <p className={`leading-relaxed ${isLight ? 'text-[#5E5752]' : 'text-white/85'}`}>
              {successMessage} {ui.newsletter.confirmFor}{' '}
              <span
                className={`font-mono break-all ${isLight ? 'text-[#B90E2E]' : 'text-white font-semibold'}`}
              >
                {subscribedEmail}
              </span>
              .
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSubscribedEmail('');
            setSuccessMessage('');
            setError('');
          }}
          className={`text-[11px] font-semibold hover:underline cursor-pointer ${
            isLight ? 'text-[#B90E2E]' : 'text-white'
          }`}
        >
          {ui.newsletter.anotherEmail}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      {isLight ? (
        <div className="flex gap-2">
          <div className="relative flex-1 min-w-0">
            <Mail className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#8C837D]" />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder={ui.newsletter.placeholder}
              aria-label="Email address for wellness updates and promotions"
              aria-invalid={Boolean(error)}
              className={`w-full pl-9 pr-4 py-2.5 rounded-full border text-sm focus:outline-none transition-colors bg-white text-[#222222] placeholder:text-[#8C837D] ${
                error ? 'border-red-500 focus:border-red-500' : 'border-[#EFE9E0] focus:border-[#B90E2E]'
              }`}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-full text-xs font-semibold disabled:opacity-60 transition-colors shrink-0 cursor-pointer bg-[#B90E2E] text-white hover:bg-[#9A0A25]"
          >
            {submitting ? ui.newsletter.joining : ui.newsletter.join}
          </button>
        </div>
      ) : (
        <div
          className={`flex items-center rounded-2xl border px-4 py-1.5 backdrop-blur-xs transition-colors ${
            error
              ? 'bg-white/15 border-red-300'
              : 'bg-white/15 border-white/25 focus-within:border-white'
          }`}
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            placeholder={ui.newsletter.placeholder || 'E-mail'}
            aria-label="Email address for wellness updates and promotions"
            aria-invalid={Boolean(error)}
            className="flex-1 min-w-0 py-2 bg-transparent text-sm text-white placeholder:text-white/80 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            aria-label={ui.newsletter.join}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white hover:bg-white/15 disabled:opacity-60 transition-colors shrink-0 cursor-pointer"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className={`text-xs space-y-1.5 ${isLight ? 'text-red-700' : 'text-white/95 bg-black/25 px-3 py-1.5 rounded-xl'}`}
        >
          <p>{error}</p>
          {needsGoogleAuth && !user && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await signInWithGoogle();
                  setNeedsGoogleAuth(false);
                  setError('');
                  if (EMAIL_REGEX.test(email.trim())) {
                    const res = await api.subscribeNewsletter(email.trim());
                    setSubscribedEmail(email.trim().toLowerCase());
                    setSuccessMessage(
                      res.message || 'Subscribed to Kashmir Ayurveda wellness notes.'
                    );
                    setEmail('');
                  }
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Google sign-in failed');
                }
              }}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                isLight ? 'bg-[#B90E2E] text-white' : 'bg-white text-[#B90E2E]'
              }`}
            >
              Continue with Google &amp; Subscribe
            </button>
          )}
        </div>
      )}
    </form>
  );
}
