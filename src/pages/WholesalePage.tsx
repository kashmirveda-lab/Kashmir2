import React, { useState } from 'react';
import { Building2, CheckCircle2, FileCheck2, PackageCheck, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { ContentSeoMeta } from '../components/SeoMetaManager';

const ENQUIRY_TYPES = [
  { id: 'wholesale', label: 'Wholesale Supply' },
  { id: 'bulk', label: 'Bulk Order' },
  { id: 'quotation', label: 'Request a Quotation' },
  { id: 'distributor', label: 'Distributor Registration' },
  { id: 'private_label', label: 'Private Label / OEM' },
];

export function WholesalePage() {
  const { user, signInWithGoogle, notify, settings } = useStore();
  const [form, setForm] = useState({
    enquiryType: 'wholesale',
    businessName: '',
    contactName: '',
    phone: '',
    email: '',
    requiredProducts: '',
    requiredQuantity: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [needsGoogle, setNeedsGoogle] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNeedsGoogle(false);
    try {
      const res = await api.submitWholesale(form);
      setSubmittedId(res.id);
      notify('Wholesale enquiry submitted! Our Pampore trade desk will respond shortly.');
      setForm({
        enquiryType: 'wholesale',
        businessName: '',
        contactName: '',
        phone: '',
        email: '',
        requiredProducts: '',
        requiredQuantity: '',
        message: '',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Submission failed';
      if (!user && msg.toLowerCase().includes('google')) {
        setNeedsGoogle(true);
      }
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <ContentSeoMeta
        title="Wholesale Kashmiri Saffron, Sea Buckthorn & Cold-Pressed Oils"
        description="Partner directly with Kashmir Ayurveda in Pampore for B2B wholesale supply of ISO-3632 Mongra Saffron, Ladakh Sea Buckthorn Juice, Shilajit & Bulk Oils."
        path="/wholesale"
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#00796B]">
            B2B Trade &amp; Export Desk
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#0F172A] leading-tight">
            Wholesale, Bulk &amp; Private Label Partnerships
          </h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Partner directly with our Gundbal, Pampore harvest facility for retail pharmacies, luxury hotels, Ayurvedic clinics, corporate gifting, and custom private-label formulations.
          </p>

          <div className="space-y-4 pt-4">
            {[
              {
                icon: FileCheck2,
                title: 'Batch-Wise Lab Certificates (COA)',
                desc: 'Every wholesale shipment includes ISO-3632 saffron reports, NABL heavy-metal clearance, and FSSAI documentation.',
              },
              {
                icon: PackageCheck,
                title: 'Flexible Bulk & Retail Formats',
                desc: 'Available in 1kg bulk pouches, apothecary glass jars, or custom embossed private-label packaging.',
              },
              {
                icon: Building2,
                title: 'Regional Distributor Territories',
                desc: 'Protected retail margins and GST-compliant B2B tax invoicing across India and export hubs.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-5 rounded-xl bg-white border border-[#DCE5E8] flex items-start gap-3.5"
              >
                <item.icon className="w-5 h-5 text-[#0F172A] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A]">{item.title}</h2>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-xl bg-[#00796B] text-[#F6F8F9] text-xs space-y-1">
            <p className="font-semibold text-[#7DD3C0]">Direct Trade Desk</p>
            <p>{settings.address}</p>
            <p className="font-mono">
              {settings.phone} · {settings.supportEmail}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DCE5E8] rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-3xl font-semibold text-[#0F172A] mb-2">
            Submit Trade Enquiry
          </h2>
          <p className="text-xs text-[#475569] mb-6">
            Select your partnership type and share required products &amp; monthly volume.
          </p>

          {submittedId && (
            <div className="mb-6 p-4 rounded-xl bg-[#EEF4F3] border border-[#DCE5E8] flex items-start gap-3 text-sm text-[#0F172A]">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Enquiry Logged Successfully</p>
                <p className="text-xs mt-0.5">
                  Reference <span className="font-mono">{submittedId}</span> is now in our trade team queue. We respond with wholesale price tiers within 24 business hours.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-2">
                Enquiry Category *
              </label>
              <div className="flex flex-wrap gap-2">
                {ENQUIRY_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setForm({ ...form, enquiryType: t.id })}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      form.enquiryType === t.id
                        ? 'bg-[#00796B] text-[#F6F8F9] border-[#00796B]'
                        : 'bg-[#F6F8F9] text-[#0F172A] border-[#DCE5E8]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Business / Store Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="e.g. Veda Apothecary LLP"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Contact Person Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Business Email *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Required Products *
                </label>
                <input
                  type="text"
                  required
                  value={form.requiredProducts}
                  onChange={(e) => setForm({ ...form, requiredProducts: e.target.value })}
                  placeholder="e.g. Mongra Saffron, Shilajit, Raw Honey"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Required Quantity *
                </label>
                <input
                  type="text"
                  required
                  value={form.requiredQuantity}
                  onChange={(e) => setForm({ ...form, requiredQuantity: e.target.value })}
                  placeholder="e.g. 5 kg or 200 jars / month"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1">
                Additional Requirements / Packaging Notes
              </label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share target delivery city, private-label branding needs, or GST billing details..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
              />
            </div>

            {needsGoogle && !user && (
              <div className="p-3 rounded-lg bg-[#F6F8F9] border border-[#DCE5E8] text-xs text-[#0F172A] flex flex-wrap items-center justify-between gap-2">
                <span>Sign in with Google to submit your B2B trade enquiry directly.</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await signInWithGoogle();
                      setNeedsGoogle(false);
                      notify('Signed in! Click Request Wholesale Quotation to submit.');
                    } catch (err) {
                      notify(err instanceof Error ? err.message : 'Google sign-in failed', 'error');
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#00796B] text-[#F6F8F9] font-medium cursor-pointer"
                >
                  Continue with Google
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#00796B] text-[#F6F8F9] text-sm font-medium rounded-lg hover:bg-[#005B4F] cursor-pointer"
            >
              {submitting ? 'Submitting Enquiry...' : 'Request Wholesale Quotation'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
