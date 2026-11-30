import React, { useEffect, useState } from 'react';
import {
  Check,
  CreditCard,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Truck,
} from 'lucide-react';
import { api } from '../../lib/api';
import type {
  PaymentIntegrationsSettings,
  ShippingIntegrationsSettings,
  SiteSettings,
} from '../../types';

function IntegrationSwitch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
        checked ? 'bg-[#0D3B49] border-[#0D3B49]' : 'bg-[#D2DEE6] border-[#D2DEE6]'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

function buildPaymentState(settings: SiteSettings): PaymentIntegrationsSettings {
  const src = settings.paymentIntegrations;
  return {
    codEnabled: src?.codEnabled ?? true,
    codMaxOrderAmount: src?.codMaxOrderAmount ?? 25000,
    razorpay: {
      enabled: src?.razorpay?.enabled ?? true,
      mode: src?.razorpay?.mode === 'live' ? 'live' : 'test',
      keyId: src?.razorpay?.keyId || '',
      hasKeySecret: Boolean(src?.razorpay?.hasKeySecret),
      keySecretMasked: src?.razorpay?.keySecretMasked || '',
      hasWebhookSecret: Boolean(src?.razorpay?.hasWebhookSecret),
      webhookSecretMasked: src?.razorpay?.webhookSecretMasked || '',
      upiEnabled: src?.razorpay?.upiEnabled ?? true,
      cardEnabled: src?.razorpay?.cardEnabled ?? true,
      netbankingEnabled: src?.razorpay?.netbankingEnabled ?? true,
      walletEnabled: src?.razorpay?.walletEnabled ?? true,
    },
    cashfree: {
      enabled: Boolean(src?.cashfree?.enabled),
      mode: src?.cashfree?.mode === 'production' ? 'production' : 'sandbox',
      appId: src?.cashfree?.appId || '',
      hasSecretKey: Boolean(src?.cashfree?.hasSecretKey),
      secretKeyMasked: src?.cashfree?.secretKeyMasked || '',
    },
    phonepe: {
      enabled: Boolean(src?.phonepe?.enabled),
      merchantId: src?.phonepe?.merchantId || '',
      saltIndex: src?.phonepe?.saltIndex || '1',
      hasSaltKey: Boolean(src?.phonepe?.hasSaltKey),
      saltKeyMasked: src?.phonepe?.saltKeyMasked || '',
    },
    paytm: {
      enabled: Boolean(src?.paytm?.enabled),
      merchantId: src?.paytm?.merchantId || '',
      website: src?.paytm?.website || 'DEFAULT',
      hasMerchantKey: Boolean(src?.paytm?.hasMerchantKey),
      merchantKeyMasked: src?.paytm?.merchantKeyMasked || '',
    },
  };
}

function buildShippingState(settings: SiteSettings): ShippingIntegrationsSettings {
  const src = settings.shippingIntegrations;
  return {
    shiprocket: {
      enabled: Boolean(src?.shiprocket?.enabled),
      apiEmail: src?.shiprocket?.apiEmail || '',
      pickupLocation: src?.shiprocket?.pickupLocation || 'Pampore Primary Hub',
      channelId: src?.shiprocket?.channelId || '',
      hasPassword: Boolean(src?.shiprocket?.hasPassword),
      passwordMasked: src?.shiprocket?.passwordMasked || '',
      hasToken: Boolean(src?.shiprocket?.hasToken),
      tokenMasked: src?.shiprocket?.tokenMasked || '',
    },
    dtdc: {
      enabled: Boolean(src?.dtdc?.enabled),
      customerCode: src?.dtdc?.customerCode || '',
      serviceType: src?.dtdc?.serviceType || 'EXPRESS',
      hasApiKey: Boolean(src?.dtdc?.hasApiKey),
      apiKeyMasked: src?.dtdc?.apiKeyMasked || '',
    },
    vrl: {
      enabled: Boolean(src?.vrl?.enabled),
      customerCode: src?.vrl?.customerCode || '',
      branchCode: src?.vrl?.branchCode || '',
      hasApiKey: Boolean(src?.vrl?.hasApiKey),
      apiKeyMasked: src?.vrl?.apiKeyMasked || '',
    },
    delhivery: {
      enabled: Boolean(src?.delhivery?.enabled),
      clientName: src?.delhivery?.clientName || '',
      warehouseName: src?.delhivery?.warehouseName || 'Kashmir Ayurveda Pampore',
      hasApiToken: Boolean(src?.delhivery?.hasApiToken),
      apiTokenMasked: src?.delhivery?.apiTokenMasked || '',
    },
    bluedart: {
      enabled: src?.bluedart?.enabled ?? true,
      loginId: src?.bluedart?.loginId || '',
      customerCode: src?.bluedart?.customerCode || '',
      areaCode: src?.bluedart?.areaCode || 'SXR',
      hasLicenceKey: Boolean(src?.bluedart?.hasLicenceKey),
      licenceKeyMasked: src?.bluedart?.licenceKeyMasked || '',
    },
    indiapost: {
      enabled: Boolean(src?.indiapost?.enabled),
      customerId: src?.indiapost?.customerId || '',
      contractNumber: src?.indiapost?.contractNumber || '',
    },
  };
}

export function PaymentAndShippingSection({
  settings,
  onReload,
  notify,
}: {
  settings: SiteSettings;
  onReload: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [payment, setPayment] = useState<PaymentIntegrationsSettings>(() =>
    buildPaymentState(settings)
  );
  const [shipping, setShipping] = useState<ShippingIntegrationsSettings>(() =>
    buildShippingState(settings)
  );
  const [defaultPartner, setDefaultPartner] = useState<string>(
    settings.defaultShippingPartner || 'Blue Dart Express'
  );

  // Ephemeral secret input states (never pre-populated with raw secrets)
  const [rzpSecretInput, setRzpSecretInput] = useState('');
  const [rzpWebhookInput, setRzpWebhookInput] = useState('');
  const [showRzpSecret, setShowRzpSecret] = useState(false);
  const [clearRzpSecret, setClearRzpSecret] = useState(false);
  const [clearRzpWebhook, setClearRzpWebhook] = useState(false);

  const [cfSecretInput, setCfSecretInput] = useState('');
  const [ppSaltInput, setPpSaltInput] = useState('');
  const [ptmKeyInput, setPtmKeyInput] = useState('');

  const [srPassInput, setSrPassInput] = useState('');
  const [showSrPass, setShowSrPass] = useState(false);
  const [dtdcKeyInput, setDtdcKeyInput] = useState('');
  const [vrlKeyInput, setVrlKeyInput] = useState('');
  const [dlvTokenInput, setDlvTokenInput] = useState('');
  const [bdKeyInput, setBdKeyInput] = useState('');

  const [saving, setSaving] = useState(false);
  const [testingRzp, setTestingRzp] = useState(false);
  const [testingSr, setTestingSr] = useState(false);

  useEffect(() => {
    setPayment(buildPaymentState(settings));
    setShipping(buildShippingState(settings));
    setDefaultPartner(settings.defaultShippingPartner || 'Blue Dart Express');
    setRzpSecretInput('');
    setRzpWebhookInput('');
    setClearRzpSecret(false);
    setClearRzpWebhook(false);
    setCfSecretInput('');
    setPpSaltInput('');
    setPtmKeyInput('');
    setSrPassInput('');
    setDtdcKeyInput('');
    setVrlKeyInput('');
    setDlvTokenInput('');
    setBdKeyInput('');
  }, [settings]);

  const handleSaveIntegrations = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.adminSaveSettings({
        ...settings,
        defaultShippingPartner: defaultPartner,
        paymentIntegrations: {
          ...payment,
          razorpay: {
            ...payment.razorpay,
            ...(rzpSecretInput.trim() ? { keySecret: rzpSecretInput.trim() } : {}),
            ...(rzpWebhookInput.trim() ? { webhookSecret: rzpWebhookInput.trim() } : {}),
            ...(clearRzpSecret ? { clearKeySecret: true } : {}),
            ...(clearRzpWebhook ? { clearWebhookSecret: true } : {}),
          },
          cashfree: {
            ...payment.cashfree,
            ...(cfSecretInput.trim() ? { secretKey: cfSecretInput.trim() } : {}),
          },
          phonepe: {
            ...payment.phonepe,
            ...(ppSaltInput.trim() ? { saltKey: ppSaltInput.trim() } : {}),
          },
          paytm: {
            ...payment.paytm,
            ...(ptmKeyInput.trim() ? { merchantKey: ptmKeyInput.trim() } : {}),
          },
        },
        shippingIntegrations: {
          ...shipping,
          shiprocket: {
            ...shipping.shiprocket,
            ...(srPassInput.trim() ? { apiPassword: srPassInput.trim() } : {}),
          },
          dtdc: {
            ...shipping.dtdc,
            ...(dtdcKeyInput.trim() ? { apiKey: dtdcKeyInput.trim() } : {}),
          },
          vrl: {
            ...shipping.vrl,
            ...(vrlKeyInput.trim() ? { apiKey: vrlKeyInput.trim() } : {}),
          },
          delhivery: {
            ...shipping.delhivery,
            ...(dlvTokenInput.trim() ? { apiToken: dlvTokenInput.trim() } : {}),
          },
          bluedart: {
            ...shipping.bluedart,
            ...(bdKeyInput.trim() ? { licenceKey: bdKeyInput.trim() } : {}),
          },
        },
      });
      notify('Payment gateways & shipping partner integrations saved securely');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save integration settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestRazorpay = async () => {
    setTestingRzp(true);
    try {
      const res = await api.adminTestRazorpay({
        keyId: payment.razorpay.keyId,
        ...(rzpSecretInput.trim() ? { keySecret: rzpSecretInput.trim() } : {}),
      });
      notify(res.message || 'Razorpay connection verified!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Razorpay verification failed', 'error');
    } finally {
      setTestingRzp(false);
    }
  };

  const handleTestShiprocket = async () => {
    setTestingSr(true);
    try {
      const res = await api.adminTestShiprocket({
        apiEmail: shipping.shiprocket.apiEmail,
        ...(srPassInput.trim() ? { apiPassword: srPassInput.trim() } : {}),
      });
      notify(res.message || 'Shiprocket authenticated!', 'success');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Shiprocket authentication failed', 'error');
    } finally {
      setTestingSr(false);
    }
  };

  return (
    <form onSubmit={handleSaveIntegrations} className="space-y-8">
      {/* Header Bar */}
      <div className="bg-white border border-[#D2DEE6] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
            Payment Gateways &amp; Shipping Integrations
          </h2>
          <p className="text-xs text-[#3E5360] mt-1">
            Configure Razorpay, Cashfree, PhonePe, Paytm, and Indian courier partners (Shiprocket, DTDC, VRL Logistics, Delhivery, Blue Dart, India Post). Secret keys stay encrypted/masked on the server.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg hover:bg-[#155464] cursor-pointer disabled:opacity-50"
        >
          <Check className="w-4 h-4" />
          {saving ? 'Saving All Integrations...' : 'Save Payment & Shipping Settings'}
        </button>
      </div>

      {/* SECTION 1: PAYMENT GATEWAYS */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-[#0D3B49]" />
          <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
            Payment Gateways (Checkout)
          </h3>
        </div>

        {/* Primary Razorpay Card */}
        <div className="bg-white border-2 border-[#0D3B49]/30 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D2DEE6] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#0D3B49] text-[#E6AA3A] flex items-center justify-center font-bold text-sm">
                RZP
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-display text-xl font-semibold text-[#0F1F28]">
                    Razorpay Checkout (UPI, Cards, NetBanking, Wallets)
                  </h4>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                      payment.razorpay.enabled &&
                      payment.razorpay.keyId &&
                      payment.razorpay.hasKeySecret
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {payment.razorpay.enabled &&
                    payment.razorpay.keyId &&
                    payment.razorpay.hasKeySecret
                      ? `Connected · ${payment.razorpay.mode.toUpperCase()}`
                      : 'Keys Required'}
                  </span>
                </div>
                <p className="text-xs text-[#647987] mt-0.5">
                  Powers server-verified HMAC SHA-256 Razorpay payments on your live Checkout page.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTestRazorpay}
                disabled={testingRzp}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#0D3B49] text-[#0D3B49] rounded-lg hover:bg-[#EBF1F5] cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingRzp ? 'animate-spin' : ''}`} />
                {testingRzp ? 'Verifying...' : 'Verify Razorpay Keys'}
              </button>
              <IntegrationSwitch
                checked={payment.razorpay.enabled}
                label="Enable Razorpay gateway"
                onToggle={() =>
                  setPayment((p) => ({
                    ...p,
                    razorpay: { ...p.razorpay, enabled: !p.razorpay.enabled },
                  }))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">Environment Mode</label>
              <select
                value={payment.razorpay.mode}
                onChange={(e) =>
                  setPayment((p) => ({
                    ...p,
                    razorpay: { ...p.razorpay, mode: e.target.value as 'test' | 'live' },
                  }))
                }
                className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg font-semibold"
              >
                <option value="test">Test / Sandbox Mode (rzp_test_...)</option>
                <option value="live">Live Production Mode (rzp_live_...)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">Razorpay Key ID</label>
              <input
                type="text"
                value={payment.razorpay.keyId}
                onChange={(e) =>
                  setPayment((p) => ({
                    ...p,
                    razorpay: { ...p.razorpay, keyId: e.target.value },
                  }))
                }
                placeholder="rzp_live_xxxxxxxxxxxxxx"
                className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-[#3E5360]">Razorpay Key Secret</label>
                {payment.razorpay.hasKeySecret && !clearRzpSecret && (
                  <button
                    type="button"
                    onClick={() => {
                      setClearRzpSecret(true);
                      setRzpSecretInput('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showRzpSecret ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={rzpSecretInput}
                  onChange={(e) => {
                    setRzpSecretInput(e.target.value);
                    if (clearRzpSecret) setClearRzpSecret(false);
                  }}
                  placeholder={
                    payment.razorpay.hasKeySecret && !clearRzpSecret
                      ? `Saved: ${payment.razorpay.keySecretMasked}`
                      : 'Enter Razorpay Key Secret'
                  }
                  className="w-full px-3 py-2 pr-9 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowRzpSecret((v) => !v)}
                  aria-label="Toggle Razorpay Key Secret visibility"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#647987] cursor-pointer"
                >
                  {showRzpSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs items-end">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-[#3E5360]">
                  Razorpay Webhook Secret (Optional)
                </label>
                {payment.razorpay.hasWebhookSecret && !clearRzpWebhook && (
                  <button
                    type="button"
                    onClick={() => {
                      setClearRzpWebhook(true);
                      setRzpWebhookInput('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>
              <input
                type="password"
                autoComplete="new-password"
                value={rzpWebhookInput}
                onChange={(e) => {
                  setRzpWebhookInput(e.target.value);
                  if (clearRzpWebhook) setClearRzpWebhook(false);
                }}
                placeholder={
                  payment.razorpay.hasWebhookSecret && !clearRzpWebhook
                    ? `Saved: ${payment.razorpay.webhookSecretMasked}`
                    : 'whsec_xxxxxxxxxxxxxxxx'
                }
                className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 p-3 rounded-lg bg-[#F6F9FB] border border-[#D2DEE6]">
              <span className="font-semibold text-[#0F1F28]">Enabled Razorpay Methods:</span>
              {(
                [
                  ['upiEnabled', 'UPI / QR'],
                  ['cardEnabled', 'Cards'],
                  ['netbankingEnabled', 'NetBanking'],
                  ['walletEnabled', 'Wallets'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(payment.razorpay[field])}
                    onChange={(e) =>
                      setPayment((p) => ({
                        ...p,
                        razorpay: { ...p.razorpay, [field]: e.target.checked },
                      }))
                    }
                    className="accent-[#0D3B49]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* COD & Other Gateways Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* COD */}
          <div className="bg-white border border-[#D2DEE6] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-bold text-sm text-[#0F1F28]">Cash on Delivery</p>
              <IntegrationSwitch
                checked={payment.codEnabled}
                label="Toggle Cash on Delivery"
                onToggle={() => setPayment((p) => ({ ...p, codEnabled: !p.codEnabled }))}
              />
            </div>
            <div>
              <label className="block text-[#647987] mb-1">Max COD Order Limit (₹)</label>
              <input
                type="number"
                value={payment.codMaxOrderAmount}
                onChange={(e) =>
                  setPayment((p) => ({ ...p, codMaxOrderAmount: Number(e.target.value) }))
                }
                className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg tabular-nums"
              />
            </div>
          </div>

          {/* Cashfree */}
          <div className="bg-white border border-[#D2DEE6] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-bold text-sm text-[#0F1F28]">Cashfree Payments</p>
              <IntegrationSwitch
                checked={payment.cashfree.enabled}
                label="Toggle Cashfree"
                onToggle={() =>
                  setPayment((p) => ({
                    ...p,
                    cashfree: { ...p.cashfree, enabled: !p.cashfree.enabled },
                  }))
                }
              />
            </div>
            <input
              type="text"
              placeholder="Cashfree App ID"
              value={payment.cashfree.appId}
              onChange={(e) =>
                setPayment((p) => ({
                  ...p,
                  cashfree: { ...p.cashfree, appId: e.target.value },
                }))
              }
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder={
                payment.cashfree.hasSecretKey
                  ? `Saved: ${payment.cashfree.secretKeyMasked}`
                  : 'Cashfree Secret Key'
              }
              value={cfSecretInput}
              onChange={(e) => setCfSecretInput(e.target.value)}
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>

          {/* PhonePe */}
          <div className="bg-white border border-[#D2DEE6] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-bold text-sm text-[#0F1F28]">PhonePe Business</p>
              <IntegrationSwitch
                checked={payment.phonepe.enabled}
                label="Toggle PhonePe"
                onToggle={() =>
                  setPayment((p) => ({
                    ...p,
                    phonepe: { ...p.phonepe, enabled: !p.phonepe.enabled },
                  }))
                }
              />
            </div>
            <input
              type="text"
              placeholder="Merchant ID (Mxxxxxxxxx)"
              value={payment.phonepe.merchantId}
              onChange={(e) =>
                setPayment((p) => ({
                  ...p,
                  phonepe: { ...p.phonepe, merchantId: e.target.value },
                }))
              }
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder={
                payment.phonepe.hasSaltKey
                  ? `Saved: ${payment.phonepe.saltKeyMasked}`
                  : 'PhonePe Salt Key'
              }
              value={ppSaltInput}
              onChange={(e) => setPpSaltInput(e.target.value)}
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>

          {/* Paytm */}
          <div className="bg-white border border-[#D2DEE6] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-bold text-sm text-[#0F1F28]">Paytm Gateway</p>
              <IntegrationSwitch
                checked={payment.paytm.enabled}
                label="Toggle Paytm"
                onToggle={() =>
                  setPayment((p) => ({
                    ...p,
                    paytm: { ...p.paytm, enabled: !p.paytm.enabled },
                  }))
                }
              />
            </div>
            <input
              type="text"
              placeholder="Paytm MID"
              value={payment.paytm.merchantId}
              onChange={(e) =>
                setPayment((p) => ({
                  ...p,
                  paytm: { ...p.paytm, merchantId: e.target.value },
                }))
              }
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder={
                payment.paytm.hasMerchantKey
                  ? `Saved: ${payment.paytm.merchantKeyMasked}`
                  : 'Merchant Key'
              }
              value={ptmKeyInput}
              onChange={(e) => setPtmKeyInput(e.target.value)}
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
        </div>
      </section>

      {/* SECTION 2: SHIPPING & LOGISTICS PARTNERS */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#0D3B49]" />
            <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
              Shipping &amp; Courier Integrations
            </h3>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label className="font-semibold text-[#3E5360]">Default Dispatch Partner:</label>
            <select
              value={defaultPartner}
              onChange={(e) => setDefaultPartner(e.target.value)}
              className="px-3 py-2 bg-white border border-[#D2DEE6] rounded-lg font-semibold text-[#0F1F28]"
            >
              <option value="Shiprocket">Shiprocket (Multi-Courier)</option>
              <option value="DTDC Courier">DTDC Courier</option>
              <option value="VRL Logistics">VRL Logistics</option>
              <option value="Delhivery">Delhivery Express</option>
              <option value="Blue Dart Express">Blue Dart Express</option>
              <option value="India Post Speed Post">India Post Speed Post</option>
            </select>
          </div>
        </div>

        {/* Shiprocket Featured Card */}
        <div className="bg-white border-2 border-[#C97A16]/40 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D2DEE6] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-display text-xl font-semibold text-[#0F1F28]">
                  Shiprocket Logistics Aggregator
                </h4>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                    shipping.shiprocket.hasToken
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-[#F6F9FB] text-[#647987] border-[#D2DEE6]'
                  }`}
                >
                  {shipping.shiprocket.hasToken ? 'Token Active' : 'Ready to Authenticate'}
                </span>
              </div>
              <p className="text-xs text-[#647987] mt-0.5">
                Sync orders from Pampore Primary Hub across 25+ Indian couriers with 1-click AWB generation.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTestShiprocket}
                disabled={testingSr}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#C97A16] text-[#9A580A] rounded-lg hover:bg-amber-50 cursor-pointer disabled:opacity-50"
              >
                <KeyRound className="w-3.5 h-3.5" />
                {testingSr ? 'Connecting...' : 'Authenticate Shiprocket'}
              </button>
              <IntegrationSwitch
                checked={shipping.shiprocket.enabled}
                label="Toggle Shiprocket"
                onToggle={() =>
                  setShipping((s) => ({
                    ...s,
                    shiprocket: { ...s.shiprocket, enabled: !s.shiprocket.enabled },
                  }))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">Shiprocket API Email</label>
              <input
                type="email"
                value={shipping.shiprocket.apiEmail}
                onChange={(e) =>
                  setShipping((s) => ({
                    ...s,
                    shiprocket: { ...s.shiprocket, apiEmail: e.target.value },
                  }))
                }
                placeholder="api-user@kashmirayurveda.in"
                className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">API User Password</label>
              <div className="relative">
                <input
                  type={showSrPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={srPassInput}
                  onChange={(e) => setSrPassInput(e.target.value)}
                  placeholder={
                    shipping.shiprocket.hasPassword
                      ? `Saved: ${shipping.shiprocket.passwordMasked}`
                      : 'Enter API Password'
                  }
                  className="w-full px-3 py-2 pr-9 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowSrPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#647987] cursor-pointer"
                >
                  {showSrPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">Pickup Hub Nickname</label>
              <input
                type="text"
                value={shipping.shiprocket.pickupLocation}
                onChange={(e) =>
                  setShipping((s) => ({
                    ...s,
                    shiprocket: { ...s.shiprocket, pickupLocation: e.target.value },
                  }))
                }
                placeholder="Pampore Primary Hub"
                className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">Channel ID (Optional)</label>
              <input
                type="text"
                value={shipping.shiprocket.channelId}
                onChange={(e) =>
                  setShipping((s) => ({
                    ...s,
                    shiprocket: { ...s.shiprocket, channelId: e.target.value },
                  }))
                }
                placeholder="e.g. 4829102"
                className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Direct Courier Cards: DTDC, VRL Logistics, Delhivery, Blue Dart, India Post */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {/* DTDC */}
          <div className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#EBF1F5] pb-2.5">
              <div>
                <h4 className="font-bold text-sm text-[#0F1F28]">DTDC Express</h4>
                <p className="text-[11px] text-[#647987]">Pan-India Air &amp; Surface Parcels</p>
              </div>
              <IntegrationSwitch
                checked={shipping.dtdc.enabled}
                label="Toggle DTDC"
                onToggle={() =>
                  setShipping((s) => ({
                    ...s,
                    dtdc: { ...s.dtdc, enabled: !s.dtdc.enabled },
                  }))
                }
              />
            </div>
            <input
              type="text"
              placeholder="DTDC Customer Code"
              value={shipping.dtdc.customerCode}
              onChange={(e) =>
                setShipping((s) => ({
                  ...s,
                  dtdc: { ...s.dtdc, customerCode: e.target.value },
                }))
              }
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <select
              value={shipping.dtdc.serviceType}
              onChange={(e) =>
                setShipping((s) => ({
                  ...s,
                  dtdc: { ...s.dtdc, serviceType: e.target.value },
                }))
              }
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            >
              <option value="EXPRESS">DTDC Lite / Express</option>
              <option value="PREMIUM">DTDC Plus / Blue Priority</option>
              <option value="SURFACE">DTDC Surface Economy</option>
            </select>
            <input
              type="password"
              autoComplete="new-password"
              placeholder={
                shipping.dtdc.hasApiKey
                  ? `Saved: ${shipping.dtdc.apiKeyMasked}`
                  : 'DTDC API Key'
              }
              value={dtdcKeyInput}
              onChange={(e) => setDtdcKeyInput(e.target.value)}
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>

          {/* VRL Logistics */}
          <div className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#EBF1F5] pb-2.5">
              <div>
                <h4 className="font-bold text-sm text-[#0F1F28]">VRL Logistics</h4>
                <p className="text-[11px] text-[#647987]">Bulk Wholesale &amp; Surface Cargo</p>
              </div>
              <IntegrationSwitch
                checked={shipping.vrl.enabled}
                label="Toggle VRL Logistics"
                onToggle={() =>
                  setShipping((s) => ({
                    ...s,
                    vrl: { ...s.vrl, enabled: !s.vrl.enabled },
                  }))
                }
              />
            </div>
            <input
              type="text"
              placeholder="VRL Client / Account Code"
              value={shipping.vrl.customerCode}
              onChange={(e) =>
                setShipping((s) => ({
                  ...s,
                  vrl: { ...s.vrl, customerCode: e.target.value },
                }))
              }
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="text"
              placeholder="Dispatch Branch Code (e.g. JMU / SXR)"
              value={shipping.vrl.branchCode}
              onChange={(e) =>
                setShipping((s) => ({
                  ...s,
                  vrl: { ...s.vrl, branchCode: e.target.value },
                }))
              }
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder={
                shipping.vrl.hasApiKey ? `Saved: ${shipping.vrl.apiKeyMasked}` : 'VRL API Key'
              }
              value={vrlKeyInput}
              onChange={(e) => setVrlKeyInput(e.target.value)}
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>

          {/* Delhivery */}
          <div className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#EBF1F5] pb-2.5">
              <div>
                <h4 className="font-bold text-sm text-[#0F1F28]">Delhivery One</h4>
                <p className="text-[11px] text-[#647987]">D2C Express &amp; COD Remittance</p>
              </div>
              <IntegrationSwitch
                checked={shipping.delhivery.enabled}
                label="Toggle Delhivery"
                onToggle={() =>
                  setShipping((s) => ({
                    ...s,
                    delhivery: { ...s.delhivery, enabled: !s.delhivery.enabled },
                  }))
                }
              />
            </div>
            <input
              type="text"
              placeholder="Delhivery Client Name"
              value={shipping.delhivery.clientName}
              onChange={(e) =>
                setShipping((s) => ({
                  ...s,
                  delhivery: { ...s.delhivery, clientName: e.target.value },
                }))
              }
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="text"
              placeholder="Registered Warehouse Name"
              value={shipping.delhivery.warehouseName}
              onChange={(e) =>
                setShipping((s) => ({
                  ...s,
                  delhivery: { ...s.delhivery, warehouseName: e.target.value },
                }))
              }
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder={
                shipping.delhivery.hasApiToken
                  ? `Saved: ${shipping.delhivery.apiTokenMasked}`
                  : 'Delhivery API Token'
              }
              value={dlvTokenInput}
              onChange={(e) => setDlvTokenInput(e.target.value)}
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>

          {/* Blue Dart */}
          <div className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#EBF1F5] pb-2.5">
              <div>
                <h4 className="font-bold text-sm text-[#0F1F28]">Blue Dart Express</h4>
                <p className="text-[11px] text-[#647987]">Priority Air Dispatch from Srinagar</p>
              </div>
              <IntegrationSwitch
                checked={shipping.bluedart.enabled}
                label="Toggle Blue Dart"
                onToggle={() =>
                  setShipping((s) => ({
                    ...s,
                    bluedart: { ...s.bluedart, enabled: !s.bluedart.enabled },
                  }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Customer Code"
                value={shipping.bluedart.customerCode}
                onChange={(e) =>
                  setShipping((s) => ({
                    ...s,
                    bluedart: { ...s.bluedart, customerCode: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
              <input
                type="text"
                placeholder="Area (SXR)"
                value={shipping.bluedart.areaCode}
                onChange={(e) =>
                  setShipping((s) => ({
                    ...s,
                    bluedart: { ...s.bluedart, areaCode: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
            <input
              type="text"
              placeholder="Login ID"
              value={shipping.bluedart.loginId}
              onChange={(e) =>
                setShipping((s) => ({
                  ...s,
                  bluedart: { ...s.bluedart, loginId: e.target.value },
                }))
              }
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder={
                shipping.bluedart.hasLicenceKey
                  ? `Saved: ${shipping.bluedart.licenceKeyMasked}`
                  : 'Blue Dart Licence Key'
              }
              value={bdKeyInput}
              onChange={(e) => setBdKeyInput(e.target.value)}
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>

          {/* India Post */}
          <div className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#EBF1F5] pb-2.5">
              <div>
                <h4 className="font-bold text-sm text-[#0F1F28]">India Post Speed Post</h4>
                <p className="text-[11px] text-[#647987]">Rural &amp; Remote PIN Code Reach</p>
              </div>
              <IntegrationSwitch
                checked={shipping.indiapost.enabled}
                label="Toggle India Post"
                onToggle={() =>
                  setShipping((s) => ({
                    ...s,
                    indiapost: { ...s.indiapost, enabled: !s.indiapost.enabled },
                  }))
                }
              />
            </div>
            <input
              type="text"
              placeholder="BNPL Customer ID"
              value={shipping.indiapost.customerId}
              onChange={(e) =>
                setShipping((s) => ({
                  ...s,
                  indiapost: { ...s.indiapost, customerId: e.target.value },
                }))
              }
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="text"
              placeholder="Contract Number (Optional)"
              value={shipping.indiapost.contractNumber}
              onChange={(e) =>
                setShipping((s) => ({
                  ...s,
                  indiapost: { ...s.indiapost, contractNumber: e.target.value },
                }))
              }
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <div className="flex items-center gap-1.5 text-[11px] text-[#3E5360] pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0D3B49]" />
              Covers 19,000+ Himalayan &amp; rural PIN codes.
            </div>
          </div>
        </div>
      </section>
    </form>
  );
}
