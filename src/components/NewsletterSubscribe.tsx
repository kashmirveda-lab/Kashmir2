import React, { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterSubscribe() {
  const { user, signInWithGoogle, notify } = useStore();
  const { ui } = useLanguage();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [needsGoogleAuth, setNeedsGoogleAuth] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subscribedEmail, setSubscribedEmail] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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
        className="rounded-lg bg-[#25312B] border border-[#36453E] p-3.5 text-xs text-[#EEF4F3] space-y-2"
      >
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#C2A073] shrink-0 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <p className="font-semibold text-white">{ui.newsletter.successTitle}</p>
            <p className="text-[#EEF4F3]/75 leading-relaxed">
              {successMessage} {ui.newsletter.confirmFor}{' '}
              <span className="font-mono text-[#C2A073] break-all">{subscribedEmail}</span>.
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
          className="text-[11px] font-medium text-[#C2A073] hover:underline cursor-pointer"
        >
          {ui.newsletter.anotherEmail}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1 min-w-0">
          <Mail className="w-3.5 h-3.5 text-[#EEF4F3]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            className={`w-full pl-8 pr-3.5 py-2.5 rounded-lg bg-[#25312B] border text-sm text-white placeholder:text-[#EEF4F3]/50 focus:outline-none transition-colors ${
              error
                ? 'border-red-400 focus:border-red-300'
                : 'border-[#36453E] focus:border-[#C2A073]'
            }`}
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2.5 rounded-lg bg-[#F6F8F9] text-[#0F172A] text-xs font-semibold hover:bg-[#DCE5E8] disabled:opacity-60 transition-colors shrink-0 cursor-pointer"
        >
          {submitting ? ui.newsletter.joining : ui.newsletter.join}
        </button>
      </div>
      {error && (
        <div role="alert" className="text-xs text-red-300 space-y-1.5">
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
              className="px-2.5 py-1 rounded bg-[#F6F8F9] text-[#0F172A] font-semibold cursor-pointer"
            >
              Continue with Google &amp; Subscribe
            </button>
          )}
        </div>
      )}
    </form>
  );
}
