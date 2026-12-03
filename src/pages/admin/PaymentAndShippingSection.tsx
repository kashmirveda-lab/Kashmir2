import React, { useEffect, useState } from 'react';
import {
  Check,
  CreditCard,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Truck,
} from 'lucide-react';
import { api } from '../../lib/api';
import type {
  CustomCourierPartner,
  CustomPaymentGateway,
  PaymentIntegrationsSettings,
  ShippingIntegrationsSettings,
  SiteSettings,
} from '../../types';

const BUILTIN_COURIER_OPTIONS = [
  'Shiprocket',
  'DTDC Courier',
  'VRL Logistics',
  'Delhivery',
  'Blue Dart Express',
  'India Post Speed Post',
];

const PAYMENT_GATEWAY_PRESETS: Array<{
  label: string;
  providerCode: string;
  description: string;
  publicPlaceholder: string;
}> = [
  {
    label: 'PayU India',
    providerCode: 'payu',
    description: 'PayU UPI, Cards, NetBanking & EMI',
    publicPlaceholder: 'Merchant Key / Salt Key',
  },
  {
    label: 'Stripe Checkout',
    providerCode: 'stripe',
    description: 'International & Indian Cards, Apple Pay / Wallets',
    publicPlaceholder: 'pk_live_... or pk_test_...',
  },
  {
    label: 'Easebuzz',
    providerCode: 'easebuzz',
    description: 'Easebuzz UPI, RuPay, Cards & NetBanking',
    publicPlaceholder: 'Merchant Key',
  },
  {
    label: 'Instamojo',
    providerCode: 'instamojo',
    description: 'Instamojo Smart Links, UPI & Cards',
    publicPlaceholder: 'Client ID / Public Key',
  },
  {
    label: 'CCAvenue',
    providerCode: 'ccavenue',
    description: 'CCAvenue Cards, NetBanking & EMI',
    publicPlaceholder: 'Merchant ID / Access Code',
  },
  {
    label: 'Direct UPI / QR',
    providerCode: 'upi_direct',
    description: 'Accept direct UPI payments with transaction UTR confirmation',
    publicPlaceholder: 'Merchant UPI ID (e.g. kashmirayurveda@icici)',
  },
  {
    label: 'Custom Gateway',
    providerCode: 'custom',
    description: 'Custom payment provider checkout integration',
    publicPlaceholder: 'Merchant ID / Public Key',
  },
];

const COURIER_PRESETS: Array<{
  label: string;
  code: string;
  coverage: string;
  estimatedDays: string;
  trackingUrlTemplate: string;
}> = [
  {
    label: 'Xpressbees',
    code: 'xpressbees',
    coverage: 'Pan-India D2C Air & Surface',
    estimatedDays: '3–5 Business Days',
    trackingUrlTemplate: 'https://www.xpressbees.com/shipment/tracking?awbNo={awb}',
  },
  {
    label: 'Ecom Express',
    code: 'ecom_express',
    coverage: 'Pan-India & Tier-2/3 COD Reach',
    estimatedDays: '3–6 Business Days',
    trackingUrlTemplate: 'https://ecomexpress.in/tracking/?awb_field={awb}',
  },
  {
    label: 'Shadowfax',
    code: 'shadowfax',
    coverage: 'Express Hyperlocal & Metro Delivery',
    estimatedDays: '2–4 Business Days',
    trackingUrlTemplate: 'https://tracker.shadowfax.in/#/track/{awb}',
  },
  {
    label: 'Trackon Courier',
    code: 'trackon',
    coverage: 'North & Metro Surface/Air Parcels',
    estimatedDays: '3–5 Business Days',
    trackingUrlTemplate: 'https://www.trackon.in/courier-tracking?awbno={awb}',
  },
  {
    label: 'Ekart Logistics',
    code: 'ekart',
    coverage: 'Pan-India COD & Prepaid Fulfillment',
    estimatedDays: '3–5 Business Days',
    trackingUrlTemplate: 'https://ekartlogistics.com/ekartlogistics-web/shipmenttrack/{awb}',
  },
  {
    label: 'FedEx India',
    code: 'fedex',
    coverage: 'Priority Air & Wholesale Express',
    estimatedDays: '2–4 Business Days',
    trackingUrlTemplate: 'https://www.fedex.com/fedextrack/?trknbr={awb}',
  },
  {
    label: 'Custom Courier',
    code: 'custom_courier',
    coverage: 'All-India Courier Network',
    estimatedDays: '3–5 Business Days',
    trackingUrlTemplate: '',
  },
];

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
    codLimitEnabled: src?.codLimitEnabled ?? true,
    codMinOrderAmount: src?.codMinOrderAmount ?? 0,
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
    customGateways: Array.isArray(src?.customGateways) ? src.customGateways : [],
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
    customCouriers: Array.isArray(src?.customCouriers) ? src.customCouriers : [],
  };
}

function buildCodLimitSummary(payment: PaymentIntegrationsSettings): { en: string; hi: string } {
  if (!payment.codEnabled) {
    return {
      en: 'Cash on Delivery is turned OFF. Customers can only pay via active online gateways.',
      hi: 'कैश ऑन डिलीवरी (COD) अभी बंद है। ग्राहक केवल ऑनलाइन पेमेंट गेटवे से ऑर्डर कर पाएंगे।',
    };
  }
  if (!payment.codLimitEnabled) {
    return {
      en: 'COD is ON with NO order amount limit — available on all serviceable pincodes regardless of cart total.',
      hi: 'COD बिना किसी ऑर्डर राशि सीमा के चालू है — सभी सेवा योग्य पिनकोड पर हर ऑर्डर पर उपलब्ध।',
    };
  }
  const minAmt = Math.max(0, Number(payment.codMinOrderAmount || 0));
  const maxAmt = Math.max(0, Number(payment.codMaxOrderAmount || 0));
  if (minAmt > 0 && maxAmt > 0) {
    return {
      en: `COD allowed for orders from ₹${minAmt.toLocaleString('en-IN')} up to ₹${maxAmt.toLocaleString('en-IN')}. Automatically disabled below ₹${minAmt.toLocaleString('en-IN')} or above ₹${maxAmt.toLocaleString('en-IN')}.`,
      hi: `COD ₹${minAmt.toLocaleString('en-IN')} से ₹${maxAmt.toLocaleString('en-IN')} तक के ऑर्डर पर उपलब्ध रहेगा। इस सीमा से कम या अधिक होने पर COD बंद रहेगा।`,
    };
  }
  if (minAmt > 0) {
    return {
      en: `COD allowed for orders of ₹${minAmt.toLocaleString('en-IN')} and above (no upper cap).`,
      hi: `COD ₹${minAmt.toLocaleString('en-IN')} और उससे अधिक के ऑर्डर पर उपलब्ध रहेगा (कोई अधिकतम सीमा नहीं)।`,
    };
  }
  if (maxAmt > 0) {
    return {
      en: `COD allowed for orders up to ₹${maxAmt.toLocaleString('en-IN')}. Orders above ₹${maxAmt.toLocaleString('en-IN')} require online payment.`,
      hi: `COD अधिकतम ₹${maxAmt.toLocaleString('en-IN')} तक के ऑर्डर पर उपलब्ध रहेगा। इससे अधिक राशि पर ऑनलाइन पेमेंट अनिवार्य होगा।`,
    };
  }
  return {
    en: 'COD is ON without a min/max cap.',
    hi: 'COD न्यूनतम/अधिकतम सीमा के बिना चालू है।',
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

  // Custom Gateway form & ephemeral secret drafts
  const [showAddGateway, setShowAddGateway] = useState(false);
  const [newGateway, setNewGateway] = useState({
    name: '',
    providerCode: 'payu',
    mode: 'live' as 'test' | 'live',
    publicKey: '',
    secretKey: '',
    webhookSecret: '',
    description: '',
    checkoutUrl: '',
    supportsUpi: true,
    supportsCard: true,
    supportsNetbanking: true,
    supportsWallet: false,
    enabled: true,
  });
  const [customGwSecretInputs, setCustomGwSecretInputs] = useState<
    Record<string, { secretKey?: string; webhookSecret?: string }>
  >({});

  // Custom Courier form & ephemeral API key drafts
  const [showAddCourier, setShowAddCourier] = useState(false);
  const [newCourier, setNewCourier] = useState({
    name: '',
    code: 'custom_courier',
    coverage: 'All-India Courier Network',
    estimatedDays: '3–5 Business Days',
    trackingUrlTemplate: '',
    apiKey: '',
    codSupported: true,
    enabled: true,
  });
  const [customCourierKeyInputs, setCustomCourierKeyInputs] = useState<Record<string, string>>({});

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
    setCustomGwSecretInputs({});
    setCustomCourierKeyInputs({});
  }, [settings]);

  const customGateways = payment.customGateways || [];
  const customCouriers = shipping.customCouriers || [];
  const allDispatchPartnerNames = Array.from(
    new Set([
      ...BUILTIN_COURIER_OPTIONS,
      ...customCouriers.map((c) => c.name).filter(Boolean),
    ])
  );

  const handleSaveIntegrations = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      payment.codEnabled &&
      payment.codLimitEnabled &&
      payment.codMaxOrderAmount > 0 &&
      payment.codMinOrderAmount > payment.codMaxOrderAmount
    ) {
      notify('Minimum COD amount cannot exceed Maximum COD amount.', 'error');
      return;
    }

    setSaving(true);
    try {
      const preparedCustomGateways = customGateways.map((gw) => {
        const draft = customGwSecretInputs[gw.id];
        return {
          ...gw,
          ...(draft?.secretKey?.trim() ? { secretKey: draft.secretKey.trim() } : {}),
          ...(draft?.webhookSecret?.trim()
            ? { webhookSecret: draft.webhookSecret.trim() }
            : {}),
        };
      });

      const preparedCustomCouriers = customCouriers.map((c) => {
        const draftKey = customCourierKeyInputs[c.id];
        return {
          ...c,
          ...(draftKey?.trim() ? { apiKey: draftKey.trim() } : {}),
        };
      });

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
          customGateways: preparedCustomGateways,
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
          customCouriers: preparedCustomCouriers,
        },
      });
      notify('Payment gateways, COD limits & courier partners saved securely');
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save integration settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCustomGateway = () => {
    const cleanName = newGateway.name.trim();
    if (!cleanName) {
      notify('Enter a Payment Gateway name (e.g. PayU, Stripe, Direct UPI).', 'error');
      return;
    }
    const id = `gw_${Date.now().toString(36)}`;
    const created: CustomPaymentGateway = {
      id,
      name: cleanName,
      providerCode: newGateway.providerCode || 'custom',
      mode: newGateway.mode,
      enabled: newGateway.enabled,
      isDefault: false,
      publicKey: newGateway.publicKey.trim(),
      description: newGateway.description.trim(),
      checkoutUrl: newGateway.checkoutUrl.trim(),
      supportsUpi: newGateway.supportsUpi,
      supportsCard: newGateway.supportsCard,
      supportsNetbanking: newGateway.supportsNetbanking,
      supportsWallet: newGateway.supportsWallet,
    };

    setPayment((prev) => ({
      ...prev,
      customGateways: [...(prev.customGateways || []), created],
    }));

    if (newGateway.secretKey.trim() || newGateway.webhookSecret.trim()) {
      setCustomGwSecretInputs((prev) => ({
        ...prev,
        [id]: {
          ...(newGateway.secretKey.trim() ? { secretKey: newGateway.secretKey.trim() } : {}),
          ...(newGateway.webhookSecret.trim()
            ? { webhookSecret: newGateway.webhookSecret.trim() }
            : {}),
        },
      }));
    }

    setNewGateway({
      name: '',
      providerCode: 'payu',
      mode: 'live',
      publicKey: '',
      secretKey: '',
      webhookSecret: '',
      description: '',
      checkoutUrl: '',
      supportsUpi: true,
      supportsCard: true,
      supportsNetbanking: true,
      supportsWallet: false,
      enabled: true,
    });
    setShowAddGateway(false);
    notify(`${cleanName} added — click "Save Payment & Shipping Settings" to publish.`, 'info');
  };

  const handleAddCustomCourier = () => {
    const cleanName = newCourier.name.trim();
    if (!cleanName) {
      notify('Enter a Courier Partner name (e.g. Xpressbees, Ecom Express).', 'error');
      return;
    }
    const id = `cour_${Date.now().toString(36)}`;
    const created: CustomCourierPartner = {
      id,
      name: cleanName,
      code:
        newCourier.code ||
        cleanName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .slice(0, 32),
      coverage: newCourier.coverage.trim() || 'Pan-India Express',
      estimatedDays: newCourier.estimatedDays.trim() || '3–5 Business Days',
      trackingUrlTemplate: newCourier.trackingUrlTemplate.trim(),
      codSupported: newCourier.codSupported,
      enabled: newCourier.enabled,
    };

    setShipping((prev) => ({
      ...prev,
      customCouriers: [...(prev.customCouriers || []), created],
    }));

    if (newCourier.apiKey.trim()) {
      setCustomCourierKeyInputs((prev) => ({
        ...prev,
        [id]: newCourier.apiKey.trim(),
      }));
    }

    setNewCourier({
      name: '',
      code: 'custom_courier',
      coverage: 'All-India Courier Network',
      estimatedDays: '3–5 Business Days',
      trackingUrlTemplate: '',
      apiKey: '',
      codSupported: true,
      enabled: true,
    });
    setShowAddCourier(false);
    notify(`${cleanName} added — click "Save Payment & Shipping Settings" to apply.`, 'info');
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

  const codSummary = buildCodLimitSummary(payment);

  return (
    <form onSubmit={handleSaveIntegrations} className="space-y-8">
      {/* Header Bar */}
      <div className="bg-white border border-[#D2DEE6] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
            Payment Gateways, COD Limits &amp; Courier Partners
          </h2>
          <p className="text-xs text-[#3E5360] mt-1">
            Add any payment gateway, manage Cash on Delivery ON/OFF &amp; Min/Max amount limits, and configure built-in or custom courier partners. Secret keys stay masked &amp; stored only on the server.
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

      {/* SECTION 0: CASH ON DELIVERY (COD) MASTER & ORDER AMOUNT LIMIT RULES */}
      <section className="bg-white border-2 border-[#0D3B49]/25 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D2DEE6] pb-4">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
              Cash on Delivery (COD) &amp; Order Amount Limits
            </h3>
            <p className="text-xs text-[#647987] mt-0.5">
              Turn COD ON or OFF globally, and turn order amount limits ON or OFF to control the exact ₹ range allowed for COD.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <label className="flex items-center gap-2.5 text-xs font-semibold text-[#0F1F28]">
              <span>COD Available:</span>
              <IntegrationSwitch
                checked={payment.codEnabled}
                label="Toggle Cash on Delivery Master Switch"
                onToggle={() => setPayment((p) => ({ ...p, codEnabled: !p.codEnabled }))}
              />
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  payment.codEnabled
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {payment.codEnabled ? 'ON' : 'OFF'}
              </span>
            </label>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-[#0F1F28]">
              <span>COD Limit Rule:</span>
              <IntegrationSwitch
                checked={payment.codLimitEnabled}
                label="Toggle Cash on Delivery Order Amount Limit"
                onToggle={() =>
                  setPayment((p) => ({ ...p, codLimitEnabled: !p.codLimitEnabled }))
                }
              />
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  payment.codLimitEnabled
                    ? 'bg-[#E6F4F1] text-[#00695C] border border-[#B2DFDB]'
                    : 'bg-[#F6F9FB] text-[#647987] border border-[#D2DEE6]'
                }`}
              >
                {payment.codLimitEnabled ? 'ON' : 'OFF'}
              </span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs items-end">
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">
              Minimum Order for COD (₹) — 0 = No Min
            </label>
            <input
              type="number"
              min={0}
              disabled={!payment.codEnabled || !payment.codLimitEnabled}
              value={payment.codMinOrderAmount}
              onChange={(e) =>
                setPayment((p) => ({
                  ...p,
                  codMinOrderAmount: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg tabular-nums font-semibold disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">
              Maximum Order for COD (₹) — 0 = No Max
            </label>
            <input
              type="number"
              min={0}
              disabled={!payment.codEnabled || !payment.codLimitEnabled}
              value={payment.codMaxOrderAmount}
              onChange={(e) =>
                setPayment((p) => ({
                  ...p,
                  codMaxOrderAmount: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg tabular-nums font-semibold disabled:opacity-50"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '₹299 – ₹2,500', min: 299, max: 2500 },
              { label: '₹499 – ₹5,000', min: 499, max: 5000 },
              { label: 'Up to ₹10,000', min: 0, max: 10000 },
              { label: 'Up to ₹25,000', min: 0, max: 25000 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setPayment((p) => ({
                    ...p,
                    codEnabled: true,
                    codLimitEnabled: true,
                    codMinOrderAmount: preset.min,
                    codMaxOrderAmount: preset.max,
                  }))
                }
                className="px-2.5 py-1.5 rounded-lg border border-[#D2DEE6] bg-[#F6F9FB] hover:border-[#0D3B49] text-[11px] font-semibold text-[#0F1F28] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#F6F9FB] border border-[#D2DEE6] text-xs space-y-1">
          <p className="font-semibold text-[#0F1F28]">{codSummary.en}</p>
          <p className="text-[#475569]">{codSummary.hi}</p>
        </div>
      </section>

      {/* SECTION 1: PAYMENT GATEWAYS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#0D3B49]" />
            <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
              Payment Gateways (Checkout)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowAddGateway((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg hover:bg-[#155464] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Any Payment Gateway
          </button>
        </div>

        {/* Add Custom Payment Gateway Drawer/Form */}
        {showAddGateway && (
          <div className="bg-white border-2 border-[#00796B]/40 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EBF1F5] pb-3">
              <div>
                <h4 className="font-display text-lg font-semibold text-[#0F1F28]">
                  Add Any Payment Gateway (PayU, Stripe, Easebuzz, Direct UPI, Custom)
                </h4>
                <p className="text-[11px] text-[#647987]">
                  Choose a quick preset or enter custom provider details. All active gateways appear immediately in Customer Checkout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddGateway(false)}
                className="text-xs text-[#647987] hover:text-[#0F1F28] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {PAYMENT_GATEWAY_PRESETS.map((preset) => (
                <button
                  key={preset.providerCode}
                  type="button"
                  onClick={() =>
                    setNewGateway((prev) => ({
                      ...prev,
                      name: preset.label,
                      providerCode: preset.providerCode,
                      description: preset.description,
                    }))
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    newGateway.providerCode === preset.providerCode
                      ? 'bg-[#0D3B49] text-white border-[#0D3B49]'
                      : 'bg-[#F6F9FB] text-[#0F1F28] border-[#D2DEE6] hover:border-[#0D3B49]'
                  }`}
                >
                  + {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">Gateway Name *</label>
                <input
                  type="text"
                  value={newGateway.name}
                  onChange={(e) => setNewGateway((g) => ({ ...g, name: e.target.value }))}
                  placeholder="e.g. PayU India / Direct UPI"
                  className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">Provider Code</label>
                <input
                  type="text"
                  value={newGateway.providerCode}
                  onChange={(e) => setNewGateway((g) => ({ ...g, providerCode: e.target.value }))}
                  placeholder="payu / stripe / upi_direct"
                  className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">Mode</label>
                <select
                  value={newGateway.mode}
                  onChange={(e) =>
                    setNewGateway((g) => ({ ...g, mode: e.target.value as 'test' | 'live' }))
                  }
                  className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg font-semibold"
                >
                  <option value="live">Live Production</option>
                  <option value="test">Test / Sandbox</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">
                  Merchant ID / Public Key / UPI VPA
                </label>
                <input
                  type="text"
                  value={newGateway.publicKey}
                  onChange={(e) => setNewGateway((g) => ({ ...g, publicKey: e.target.value }))}
                  placeholder={
                    PAYMENT_GATEWAY_PRESETS.find((p) => p.providerCode === newGateway.providerCode)
                      ?.publicPlaceholder || 'Public Key / UPI ID'
                  }
                  className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">
                  Secret Key / Salt Key (Server-Encrypted)
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newGateway.secretKey}
                  onChange={(e) => setNewGateway((g) => ({ ...g, secretKey: e.target.value }))}
                  placeholder="Optional secret key"
                  className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">
                  Hosted Payment URL (Optional)
                </label>
                <input
                  type="url"
                  value={newGateway.checkoutUrl}
                  onChange={(e) => setNewGateway((g) => ({ ...g, checkoutUrl: e.target.value }))}
                  placeholder="https://checkout.example.com/..."
                  className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-semibold text-[#3E5360] mb-1">
                  Checkout Description
                </label>
                <input
                  type="text"
                  value={newGateway.description}
                  onChange={(e) => setNewGateway((g) => ({ ...g, description: e.target.value }))}
                  placeholder="Shown to customer under this payment option"
                  className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div className="flex items-end justify-end">
                <button
                  type="button"
                  onClick={handleAddCustomGateway}
                  className="w-full px-4 py-2 bg-[#00796B] hover:bg-[#005B4F] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Add Gateway to Store
                </button>
              </div>
            </div>
          </div>
        )}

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

        {/* Built-in Gateways Grid: Cashfree, PhonePe, Paytm */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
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

        {/* Custom Added Payment Gateways */}
        {customGateways.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {customGateways.map((gw) => (
              <div key={gw.id} className="bg-white border border-[#00796B]/30 rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-[#EBF1F5] pb-2.5">
                  <div>
                    <p className="font-bold text-sm text-[#0F1F28]">{gw.name}</p>
                    <p className="text-[11px] font-mono text-[#647987]">
                      {gw.providerCode} · {gw.mode.toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <IntegrationSwitch
                      checked={gw.enabled}
                      label={`Toggle ${gw.name}`}
                      onToggle={() =>
                        setPayment((p) => ({
                          ...p,
                          customGateways: (p.customGateways || []).map((item) =>
                            item.id === gw.id ? { ...item, enabled: !item.enabled } : item
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPayment((p) => ({
                          ...p,
                          customGateways: (p.customGateways || []).filter(
                            (item) => item.id !== gw.id
                          ),
                        }))
                      }
                      aria-label={`Remove ${gw.name}`}
                      className="text-red-700 hover:bg-red-50 p-1 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Merchant ID / Public Key / UPI ID"
                  value={gw.publicKey}
                  onChange={(e) =>
                    setPayment((p) => ({
                      ...p,
                      customGateways: (p.customGateways || []).map((item) =>
                        item.id === gw.id ? { ...item, publicKey: e.target.value } : item
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />

                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder={
                    gw.hasSecretKey ? `Saved: ${gw.secretKeyMasked}` : 'Secret / Salt Key'
                  }
                  value={customGwSecretInputs[gw.id]?.secretKey || ''}
                  onChange={(e) =>
                    setCustomGwSecretInputs((prev) => ({
                      ...prev,
                      [gw.id]: { ...prev[gw.id], secretKey: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
            ))}
          </div>
        )}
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

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-2">
              <label className="font-semibold text-[#3E5360]">Default Dispatch Partner:</label>
              <select
                value={defaultPartner}
                onChange={(e) => setDefaultPartner(e.target.value)}
                className="px-3 py-2 bg-white border border-[#D2DEE6] rounded-lg font-semibold text-[#0F1F28]"
              >
                {allDispatchPartnerNames.map((partnerName) => (
                  <option key={partnerName} value={partnerName}>
                    {partnerName}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowAddCourier((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg hover:bg-[#155464] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Any Courier Partner
            </button>
          </div>
        </div>

        {/* Add Custom Courier Partner Form */}
        {showAddCourier && (
          <div className="bg-white border-2 border-[#00796B]/40 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EBF1F5] pb-3">
              <div>
                <h4 className="font-display text-lg font-semibold text-[#0F1F28]">
                  Add Any Courier Partner (Xpressbees, Ecom Express, Shadowfax, Trackon, Custom)
                </h4>
                <p className="text-[11px] text-[#647987]">
                  Newly added couriers automatically appear in Default Dispatch Partner and Order Management AWB assignment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCourier(false)}
                className="text-xs text-[#647987] hover:text-[#0F1F28] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {COURIER_PRESETS.map((preset) => (
                <button
                  key={preset.code}
                  type="button"
                  onClick={() =>
                    setNewCourier((prev) => ({
                      ...prev,
                      name: preset.label,
                      code: preset.code,
                      coverage: preset.coverage,
                      estimatedDays: preset.estimatedDays,
                      trackingUrlTemplate: preset.trackingUrlTemplate,
                    }))
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                    newCourier.code === preset.code
                      ? 'bg-[#0D3B49] text-white border-[#0D3B49]'
                      : 'bg-[#F6F9FB] text-[#0F1F28] border-[#D2DEE6] hover:border-[#0D3B49]'
                  }`}
                >
                  + {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">
                  Courier Partner Name *
                </label>
                <input
                  type="text"
                  value={newCourier.name}
                  onChange={(e) => setNewCourier((c) => ({ ...c, name: e.target.value }))}
                  placeholder="e.g. Xpressbees Express"
                  className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">Coverage Area</label>
                <input
                  type="text"
                  value={newCourier.coverage}
                  onChange={(e) => setNewCourier((c) => ({ ...c, coverage: e.target.value }))}
                  placeholder="Pan-India Air & Surface"
                  className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">
                  Estimated Delivery Time
                </label>
                <input
                  type="text"
                  value={newCourier.estimatedDays}
                  onChange={(e) => setNewCourier((c) => ({ ...c, estimatedDays: e.target.value }))}
                  placeholder="3–5 Business Days"
                  className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-semibold text-[#3E5360] mb-1">
                  Tracking URL Template (use {'{awb}'} placeholder)
                </label>
                <input
                  type="url"
                  value={newCourier.trackingUrlTemplate}
                  onChange={(e) =>
                    setNewCourier((c) => ({ ...c, trackingUrlTemplate: e.target.value }))
                  }
                  placeholder="https://courier.example.com/track?awb={awb}"
                  className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">
                  API Key / Token (Optional)
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newCourier.apiKey}
                  onChange={(e) => setNewCourier((c) => ({ ...c, apiKey: e.target.value }))}
                  placeholder="Courier API Token"
                  className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div className="md:col-span-2 flex items-center gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-[#0F1F28]">
                  <input
                    type="checkbox"
                    checked={newCourier.codSupported}
                    onChange={(e) =>
                      setNewCourier((c) => ({ ...c, codSupported: e.target.checked }))
                    }
                    className="accent-[#0D3B49]"
                  />
                  <span>Supports Cash on Delivery (COD) Collection</span>
                </label>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAddCustomCourier}
                  className="w-full px-4 py-2 bg-[#00796B] hover:bg-[#005B4F] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Add Courier Partner
                </button>
              </div>
            </div>
          </div>
        )}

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

          {/* Custom Added Courier Cards */}
          {customCouriers.map((cour) => (
            <div key={cour.id} className="bg-white border border-[#00796B]/30 rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2 border-b border-[#EBF1F5] pb-2.5">
                <div>
                  <h4 className="font-bold text-sm text-[#0F1F28]">{cour.name}</h4>
                  <p className="text-[11px] text-[#647987]">
                    {cour.coverage} · {cour.estimatedDays}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <IntegrationSwitch
                    checked={cour.enabled}
                    label={`Toggle ${cour.name}`}
                    onToggle={() =>
                      setShipping((s) => ({
                        ...s,
                        customCouriers: (s.customCouriers || []).map((item) =>
                          item.id === cour.id ? { ...item, enabled: !item.enabled } : item
                        ),
                      }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShipping((s) => ({
                        ...s,
                        customCouriers: (s.customCouriers || []).filter(
                          (item) => item.id !== cour.id
                        ),
                      }))
                    }
                    aria-label={`Remove ${cour.name}`}
                    className="text-red-700 hover:bg-red-50 p-1 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                placeholder="Tracking URL Template (https://...{awb})"
                value={cour.trackingUrlTemplate || ''}
                onChange={(e) =>
                  setShipping((s) => ({
                    ...s,
                    customCouriers: (s.customCouriers || []).map((item) =>
                      item.id === cour.id
                        ? { ...item, trackingUrlTemplate: e.target.value }
                        : item
                    ),
                  }))
                }
                className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />

              <input
                type="password"
                autoComplete="new-password"
                placeholder={
                  cour.hasApiKey ? `Saved: ${cour.apiKeyMasked}` : 'Courier API Key / Token'
                }
                value={customCourierKeyInputs[cour.id] || ''}
                onChange={(e) =>
                  setCustomCourierKeyInputs((prev) => ({
                    ...prev,
                    [cour.id]: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
