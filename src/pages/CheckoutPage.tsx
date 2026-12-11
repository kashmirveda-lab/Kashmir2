import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Lock,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { NoIndexMeta } from '../components/SeoMetaManager';
import type {
  Address,
  PaymentMethod,
  PublicPaymentGatewayOption,
  ShippingAddress,
} from '../types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

interface ActiveGatewaySession {
  gatewayId: string;
  gatewayName: string;
  providerCode: string;
  mode: 'test' | 'live';
  gatewayOrderId: string;
  amount: number;
  sessionToken: string;
  checkoutUrl?: string | null;
  publicKey?: string | null;
}

export function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    clearCart,
    user,
    signInWithGoogle,
    settings,
    notify,
    sessionId,
    activeFestivalCampaign,
    activePromoCode,
    promoDiscountAmount,
    promoRemainingForMin,
    promoIsAutoFestival,
    applyPromoCode,
    restoreAutoFestivalPromo,
    clearPromoCode,
  } = useStore();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [address, setAddress] = useState<ShippingAddress>({
    fullName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [razorpayReady, setRazorpayReady] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState<{
    razorpayConfigured: boolean;
    razorpayMode?: 'test' | 'live';
    codEnabled?: boolean;
    codLimitEnabled?: boolean;
    codMinOrderAmount?: number;
    codMaxOrderAmount?: number;
    enabledMethods?: {
      cod: boolean;
      upi: boolean;
      card: boolean;
      netbanking: boolean;
      wallet: boolean;
    };
    activeGateways?: PublicPaymentGatewayOption[];
  } | null>(null);
  const [pincodeInfo, setPincodeInfo] = useState<{
    serviceable: boolean;
    codAvailable: boolean;
    estimatedDays: string;
    shippingCharge: number;
    regionName: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Modal state for non-Razorpay gateways (Cashfree, PhonePe, Paytm, PayU, Stripe, Direct UPI, Custom)
  const [gatewaySession, setGatewaySession] = useState<ActiveGatewaySession | null>(null);
  const [gatewayTxRef, setGatewayTxRef] = useState('');
  const [verifyingGateway, setVerifyingGateway] = useState(false);

  useEffect(() => {
    api
      .getPaymentConfig()
      .then((res) => {
        setRazorpayReady(res.razorpayConfigured);
        setPaymentConfig(res);
      })
      .catch(() => {});

    if (user) {
      api
        .getAddresses()
        .then((res) => {
          setSavedAddresses(res.addresses);
          const def = res.addresses.find((a) => a.isDefault) || res.addresses[0];
          if (def) {
            setAddress({
              fullName: def.fullName,
              phone: def.phone,
              email: user.email,
              line1: def.line1,
              line2: def.line2,
              city: def.city,
              state: def.state,
              pincode: def.pincode,
            });
          }
        })
        .catch(() => {});
    }
  }, [user]);

  // Check pincode when 6 digits entered
  useEffect(() => {
    if (address.pincode.length === 6) {
      api
        .checkPincode(address.pincode)
        .then((res) => setPincodeInfo(res))
        .catch(() => setPincodeInfo(null));
    } else {
      setPincodeInfo(null);
    }
  }, [address.pincode]);

  // Track abandoned cart when email or phone entered
  useEffect(() => {
    if ((address.email.includes('@') || address.phone.length >= 10) && cart.length > 0) {
      const timer = setTimeout(() => {
        api
          .trackAbandonedCart({
            sessionId,
            email: address.email,
            phone: address.phone,
            items: cart.map((c) => ({ name: c.name, quantity: c.quantity, price: c.price })),
            subtotal: cartSubtotal,
          })
          .catch(() => {});
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [address.email, address.phone, cart, cartSubtotal, sessionId]);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await applyPromoCode(couponCode);
      setCouponCode('');
      notify(`Coupon ${res.code} applied (-${formatINR(res.discountAmount)})`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Coupon invalid', 'error');
    }
  };

  const discount = promoDiscountAmount;
  const effectiveCouponCode = discount > 0 && activePromoCode ? activePromoCode : undefined;
  const netSubtotal = Math.max(0, cartSubtotal - discount);
  const baseShipping = pincodeInfo ? pincodeInfo.shippingCharge : settings.defaultShippingCharge;
  const shipping = netSubtotal >= settings.freeShippingThreshold ? 0 : baseShipping;
  const total = netSubtotal + shipping;
  const festival = activeFestivalCampaign?.festival;

  const activeGateways = useMemo(
    () =>
      paymentConfig?.activeGateways ||
      settings.publicPaymentConfig?.activeGateways ||
      [],
    [paymentConfig?.activeGateways, settings.publicPaymentConfig?.activeGateways]
  );

  const nonRazorpayGateways = useMemo(
    () => activeGateways.filter((g) => g.kind !== 'razorpay'),
    [activeGateways]
  );

  // Evaluate live COD eligibility against master toggle, min/max amount limits, and pincode
  const codEligibility = useMemo(() => {
    const codEnabled =
      paymentConfig?.codEnabled ?? settings.publicPaymentConfig?.codEnabled ?? true;
    const codLimitEnabled =
      paymentConfig?.codLimitEnabled ??
      settings.publicPaymentConfig?.codLimitEnabled ??
      true;
    const codMin =
      paymentConfig?.codMinOrderAmount ??
      settings.publicPaymentConfig?.codMinOrderAmount ??
      0;
    const codMax =
      paymentConfig?.codMaxOrderAmount ??
      settings.publicPaymentConfig?.codMaxOrderAmount ??
      25000;

    if (!codEnabled) {
      return {
        allowed: false,
        reason: 'Cash on Delivery is currently disabled by store settings. Please pay online.',
        rangeLabel: 'COD Disabled',
      };
    }

    if (pincodeInfo && pincodeInfo.serviceable && !pincodeInfo.codAvailable) {
      return {
        allowed: false,
        reason: `Cash on Delivery is not available for pincode ${address.pincode} (${pincodeInfo.regionName}). Please pay online.`,
        rangeLabel: 'Unavailable for Pincode',
      };
    }

    let rangeLabel = 'All order amounts eligible';
    if (codLimitEnabled) {
      if (codMin > 0 && codMax > 0) {
        rangeLabel = `Allowed on orders ${formatINR(codMin)} – ${formatINR(codMax)}`;
      } else if (codMin > 0) {
        rangeLabel = `Minimum COD order: ${formatINR(codMin)}`;
      } else if (codMax > 0) {
        rangeLabel = `Maximum COD order: ${formatINR(codMax)}`;
      }

      if (codMin > 0 && total < codMin) {
        return {
          allowed: false,
          reason: `COD requires a minimum order of ${formatINR(codMin)} (current payable total: ${formatINR(total)}). Add items or choose an online payment option.`,
          rangeLabel,
        };
      }
      if (codMax > 0 && total > codMax) {
        return {
          allowed: false,
          reason: `COD is available only up to ${formatINR(codMax)} (current payable total: ${formatINR(total)}). Please pay online for higher-value orders.`,
          rangeLabel,
        };
      }
    }

    return {
      allowed: true,
      reason: '',
      rangeLabel,
    };
  }, [
    paymentConfig,
    settings.publicPaymentConfig,
    pincodeInfo,
    address.pincode,
    total,
  ]);

  const firstOnlineOptionId = useMemo(() => {
    if (razorpayReady) {
      if (paymentConfig?.enabledMethods?.upi !== false) return 'upi';
      if (paymentConfig?.enabledMethods?.card !== false) return 'card';
      if (paymentConfig?.enabledMethods?.netbanking !== false) return 'netbanking';
    }
    if (nonRazorpayGateways.length > 0) {
      return nonRazorpayGateways[0].id;
    }
    return null;
  }, [razorpayReady, paymentConfig?.enabledMethods, nonRazorpayGateways]);

  // Automatically switch off COD if COD becomes ineligible while an online option is active
  useEffect(() => {
    if (paymentMethod === 'cod' && !codEligibility.allowed && firstOnlineOptionId) {
      setPaymentMethod(firstOnlineOptionId);
    }
  }, [paymentMethod, codEligibility.allowed, firstOnlineOptionId]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (pincodeInfo && !pincodeInfo.serviceable) {
      setErrorMsg('Sorry, this pincode is currently outside our serviceable courier network.');
      return;
    }

    if (paymentMethod === 'cod' && !codEligibility.allowed) {
      setErrorMsg(codEligibility.reason);
      return;
    }

    const orderItems = cart.map((c) => ({
      productId: c.productId,
      variantLabel: c.variantLabel,
      quantity: c.quantity,
    }));

    setSubmitting(true);
    try {
      if (paymentMethod === 'cod') {
        const res = await api.placeCodOrder({
          shippingAddress: address,
          items: orderItems,
          couponCode: effectiveCouponCode,
          sessionId,
        });
        clearCart();
        navigate(`/order-confirmed/${res.order.orderNumber}`, { state: { order: res.order } });
        return;
      }

      // Check if selected method is a configured non-Razorpay gateway
      const selectedCustomGateway = nonRazorpayGateways.find((g) => g.id === paymentMethod);
      if (selectedCustomGateway) {
        const session = await api.createGatewaySession({
          gatewayId: selectedCustomGateway.id,
          items: orderItems,
          couponCode: effectiveCouponCode,
          shippingAddress: address,
        });
        setGatewaySession(session);
        setGatewayTxRef(`TXN-${Date.now().toString(36).toUpperCase()}`);
        setSubmitting(false);
        return;
      }

      // Standard Razorpay Checkout (UPI / Card / NetBanking)
      const rzpOrder = await api.createRazorpayOrder({
        items: orderItems,
        couponCode: effectiveCouponCode,
        shippingAddress: address,
      });

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay Checkout SDK. Check network connection.');
      }

      const rzp = new window.Razorpay({
        key: rzpOrder.keyId,
        amount: rzpOrder.amount,
        currency: 'INR',
        name: settings.brandName,
        description: 'Kashmir Ayurveda Wellness Order',
        order_id: rzpOrder.razorpayOrderId,
        prefill: {
          name: address.fullName,
          email: address.email,
          contact: address.phone,
        },
        theme: { color: '#B90E2E' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verified = await api.verifyRazorpayPayment({
              ...response,
              shippingAddress: address,
              items: orderItems,
              couponCode: effectiveCouponCode,
              paymentMethod: paymentMethod as 'razorpay' | 'upi' | 'card' | 'netbanking',
              sessionId,
            });
            clearCart();
            navigate(`/order-confirmed/${verified.order.orderNumber}`, {
              state: { order: verified.order },
            });
          } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : 'Payment verification failed');
          } finally {
            setSubmitting(false);
          }
        },
      });
      rzp.open();
      setSubmitting(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Order submission failed');
      setSubmitting(false);
    }
  };

  const handleConfirmGatewayPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gatewaySession) return;
    if (gatewayTxRef.trim().length < 4) {
      notify('Enter a valid payment / UPI UTR transaction reference.', 'error');
      return;
    }

    setVerifyingGateway(true);
    try {
      const orderItems = cart.map((c) => ({
        productId: c.productId,
        variantLabel: c.variantLabel,
        quantity: c.quantity,
      }));
      const res = await api.verifyGatewayPayment({
        sessionToken: gatewaySession.sessionToken,
        gatewayOrderId: gatewaySession.gatewayOrderId,
        gatewayTransactionId: gatewayTxRef.trim(),
        shippingAddress: address,
        items: orderItems,
        couponCode: effectiveCouponCode,
        sessionId,
      });
      setGatewaySession(null);
      clearCart();
      navigate(`/order-confirmed/${res.order.orderNumber}`, { state: { order: res.order } });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gateway verification failed');
      setGatewaySession(null);
    } finally {
      setVerifyingGateway(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <NoIndexMeta title="Checkout" />
        <h1 className="font-display text-4xl text-[#222222]">Your Cart is Empty</h1>
        <p className="text-sm text-[#5E5752] mt-2">Add products before proceeding to checkout.</p>
        <Link
          to="/shop"
          className="inline-block mt-6 px-6 py-3 bg-[#B90E2E] text-white text-sm font-semibold rounded-full hover:bg-[#8E0921]"
        >
          Shop Formulations
        </Link>
      </div>
    );
  }

  const hasAnyOnlineGateway = razorpayReady || nonRazorpayGateways.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <NoIndexMeta title="Secure Checkout" />
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE9E0] pb-6 mb-10">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-[#222222]">
            Secure Checkout
          </h1>
          <p className="text-xs text-[#5E5752] mt-1">
            {user ? `Signed in as ${user.email}` : 'Checking out as Guest · Express Checkout'}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#222222] font-medium">
          <Lock className="w-4 h-4 text-[#B90E2E]" /> Server-Verified Pricing &amp; Inventory
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Address Quick Picker */}
          {savedAddresses.length > 0 && (
            <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5E5752] mb-3">
                Saved Addresses
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((sa) => (
                  <button
                    key={sa.id}
                    type="button"
                    onClick={() =>
                      setAddress({
                        fullName: sa.fullName,
                        phone: sa.phone,
                        email: user?.email || address.email,
                        line1: sa.line1,
                        line2: sa.line2,
                        city: sa.city,
                        state: sa.state,
                        pincode: sa.pincode,
                      })
                    }
                    className="text-left p-3 rounded-lg border border-[#EFE9E0] hover:border-[#B90E2E] bg-[#FAF6F0] text-xs cursor-pointer"
                  >
                    <p className="font-semibold text-[#222222]">{sa.label}</p>
                    <p className="text-[#5E5752] mt-0.5">
                      {sa.line1}, {sa.city} – {sa.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Details */}
          <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-xl p-6 sm:p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#222222]">
              1. Contact &amp; Delivery Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  placeholder="+91 98..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  Email Address * (for order bill &amp; tracking)
                </label>
                <input
                  type="email"
                  required
                  value={address.email}
                  onChange={(e) => setAddress({ ...address, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  House / Flat / Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  Landmark / Locality (Optional)
                </label>
                <input
                  type="text"
                  value={address.line2 || ''}
                  onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="6 digits"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
            </div>

            {pincodeInfo && (
              <div className="p-3 rounded-lg bg-[#FCEEEF] border border-[#F3D5DB] text-xs flex flex-wrap items-center justify-between gap-2 text-[#222222]">
                <span className="inline-flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#B90E2E] shrink-0" />
                  <span>
                    {pincodeInfo.serviceable
                      ? `${pincodeInfo.regionName} · Estimated delivery in ${pincodeInfo.estimatedDays}`
                      : 'Pincode currently unserviceable.'}
                  </span>
                </span>
                {settings.defaultShippingPartner && (
                  <span className="text-[11px] font-semibold text-[#8E0921]">
                    Dispatch: {settings.defaultShippingPartner}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-xl p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold text-[#222222]">
                2. Payment Method
              </h2>
              <span className="text-[11px] font-medium text-[#5E5752]">
                COD Limit: {codEligibility.rangeLabel}
              </span>
            </div>

            {!hasAnyOnlineGateway ? (
              <div className="p-3.5 rounded-lg bg-[#FAF6F0] border border-[#EFE9E0] text-xs text-[#222222] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#B90E2E] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Online Payment Gateway Notice</p>
                  <p className="text-[#5E5752] mt-0.5">
                    Configure Razorpay, Cashfree, PhonePe, Paytm, or any custom payment gateway in Admin Console &rarr; Payments &amp; Shipping. Cash on Delivery (COD) is available when eligible below.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-[#FCEEEF] border border-[#F3D5DB] text-xs text-[#222222] flex items-center justify-between gap-2">
                <span className="font-semibold text-[#8E0921]">
                  {razorpayReady
                    ? `Online Checkout Active (${paymentConfig?.razorpayMode === 'live' ? 'Live Production' : 'Test Mode'})`
                    : `${nonRazorpayGateways.map((g) => g.name).join(', ')} Active`}
                </span>
                <span className="text-[11px] font-mono text-[#8E0921]">256-bit HMAC Verified</span>
              </div>
            )}

            <div className="space-y-3">
              {/* Cash on Delivery Card */}
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${
                  paymentMethod === 'cod' && codEligibility.allowed
                    ? 'border-[#B90E2E] bg-[#FAF6F0]'
                    : 'border-[#EFE9E0] bg-[#FFFFFF]'
                } ${!codEligibility.allowed ? 'opacity-70 bg-[#FAF6F0]' : 'cursor-pointer'}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  disabled={!codEligibility.allowed}
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-[#B90E2E]"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#222222] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#B90E2E]" />
                      Cash on Delivery (COD)
                    </p>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                        codEligibility.allowed
                          ? 'bg-[#FCEEEF] text-[#8E0921] border-[#F3D5DB]'
                          : 'bg-[#FCEEEF] text-[#B90E2E] border-[#F3D5DB]'
                      }`}
                    >
                      {codEligibility.allowed ? codEligibility.rangeLabel : 'Unavailable'}
                    </span>
                  </div>
                  <p className="text-xs text-[#5E5752] mt-0.5">
                    {codEligibility.allowed
                      ? 'Pay via cash or UPI at your doorstep upon delivery.'
                      : codEligibility.reason}
                  </p>
                </div>
              </label>

              {/* Razorpay Methods */}
              {[
                {
                  id: 'upi',
                  title: 'UPI (GPay, PhonePe, Paytm, BHIM)',
                  subtitle: 'Instant Razorpay UPI payment with backend cryptographic verification.',
                  enabled: paymentConfig?.enabledMethods?.upi ?? razorpayReady,
                },
                {
                  id: 'card',
                  title: 'Credit & Debit Cards',
                  subtitle: 'Visa, Mastercard, RuPay via Razorpay encrypted checkout.',
                  enabled: paymentConfig?.enabledMethods?.card ?? razorpayReady,
                },
                {
                  id: 'netbanking',
                  title: 'Net Banking (All Major Indian Banks)',
                  subtitle: 'HDFC, ICICI, SBI, Axis & 50+ banks via Razorpay.',
                  enabled: paymentConfig?.enabledMethods?.netbanking ?? razorpayReady,
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${
                    paymentMethod === opt.id
                      ? 'border-[#B90E2E] bg-[#FAF6F0]'
                      : 'border-[#EFE9E0] bg-[#FFFFFF]'
                  } ${!opt.enabled ? 'opacity-60' : 'cursor-pointer'}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.id}
                    disabled={!opt.enabled}
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id as PaymentMethod)}
                    className="mt-1 accent-[#B90E2E]"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#222222] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#B90E2E]" />
                      {opt.title}
                    </p>
                    <p className="text-xs text-[#5E5752] mt-0.5">{opt.subtitle}</p>
                  </div>
                </label>
              ))}

              {/* Any Active Built-in or Custom Gateways */}
              {nonRazorpayGateways.map((gw) => (
                <label
                  key={gw.id}
                  className={`flex items-start gap-3 p-4 rounded-xl border transition-colors cursor-pointer ${
                    paymentMethod === gw.id
                      ? 'border-[#B90E2E] bg-[#FAF6F0]'
                      : 'border-[#EFE9E0] bg-[#FFFFFF] hover:border-[#B90E2E]/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={gw.id}
                    checked={paymentMethod === gw.id}
                    onChange={() => setPaymentMethod(gw.id)}
                    className="mt-1 accent-[#B90E2E]"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-[#222222] flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#B90E2E]" />
                        {gw.name}
                      </p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FCEEEF] text-[#8E0921] border border-[#F3D5DB]">
                        {gw.methods.join(' · ')}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E5752] mt-0.5">{gw.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#EFE9E0] rounded-xl p-6 sm:p-7 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#222222]">Order Summary</h2>

          <div className="divide-y divide-[#EFE9E0] max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.sku} className="py-3 flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-12 rounded-lg object-cover bg-[#FAF6F0] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#222222] truncate">{item.name}</p>
                  <p className="text-xs text-[#5E5752]">
                    {item.variantLabel} × {item.quantity}
                  </p>
                </div>
                <span className="text-xs font-semibold tabular-nums text-[#222222]">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {festival && (
            <div className="p-3 rounded-lg bg-[#FCEEEF] border border-[#F3D5DB] text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#222222] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B90E2E]" />
                  {festival.nameEn} Offer
                </span>
                <span className="font-mono font-semibold text-[#B90E2E]">{festival.code}</span>
              </div>
              {activePromoCode === festival.code ? (
                discount > 0 ? (
                  <p className="text-[#B90E2E] font-medium">
                    Auto-applied {festival.discountPercent}% festival discount (-{formatINR(discount)})
                  </p>
                ) : promoRemainingForMin > 0 ? (
                  <p className="text-[#5E5752]">
                    Add {formatINR(promoRemainingForMin)} more to automatically unlock {festival.discountPercent}% off
                  </p>
                ) : null
              ) : (
                <button
                  type="button"
                  onClick={restoreAutoFestivalPromo}
                  className="text-[#B90E2E] font-semibold underline cursor-pointer"
                >
                  Re-apply festival code {festival.code}
                </button>
              )}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <div className="relative flex-1">
              <Tag className="w-3.5 h-3.5 text-[#5E5752] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder={festival ? `Code (${festival.code}, PAMPORE10)` : 'Coupon code (PAMPORE10)'}
                className="w-full pl-8 pr-3 py-2 text-xs font-mono uppercase bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="px-4 py-2 text-xs font-medium border border-[#B90E2E] text-[#B90E2E] rounded-lg hover:bg-[#FCEEEF] cursor-pointer"
            >
              Apply
            </button>
          </div>

          {activePromoCode && (
            <div className="flex items-center justify-between text-xs text-[#5E5752]">
              <span>
                Code: <strong className="font-mono text-[#222222]">{activePromoCode}</strong>
                {promoIsAutoFestival ? ' (Auto Festival)' : ''}
              </span>
              <button
                type="button"
                onClick={clearPromoCode}
                className="inline-flex items-center gap-1 text-[#5E5752] hover:text-[#B90E2E] cursor-pointer"
              >
                <X className="w-3 h-3" /> Remove
              </button>
            </div>
          )}

          <div className="space-y-2 text-sm border-t border-[#EFE9E0] pt-4">
            <div className="flex justify-between">
              <span className="text-[#5E5752]">Subtotal</span>
              <span className="tabular-nums text-[#222222]">{formatINR(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#B90E2E] font-medium">
                <span>Festival / Coupon Discount ({activePromoCode})</span>
                <span className="tabular-nums">-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#5E5752]">Shipping</span>
              <span className="tabular-nums text-[#222222]">{shipping === 0 ? 'FREE' : formatINR(shipping)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#EFE9E0] text-base font-semibold text-[#222222]">
              <span>Payable Total</span>
              <span className="tabular-nums">{formatINR(total)}</span>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#FCEEEF] border border-[#F3D5DB] text-xs text-[#B90E2E] space-y-2">
              <p>{errorMsg}</p>
              {!user && errorMsg.toLowerCase().includes('google') && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await signInWithGoogle();
                      setErrorMsg('');
                      notify('Signed in with Google! Click Place COD Order to complete.');
                    } catch (err) {
                      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed');
                    }
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#B90E2E] text-white font-medium hover:bg-[#8E0921] cursor-pointer"
                >
                  Continue with Google to Place Order
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || (paymentMethod === 'cod' && !codEligibility.allowed)}
            className="w-full py-3.5 bg-[#B90E2E] text-white text-sm font-semibold rounded-full hover:bg-[#8E0921] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            {submitting
              ? 'Processing Order...'
              : paymentMethod === 'cod'
              ? `Place COD Order · ${formatINR(total)}`
              : `Pay ${formatINR(total)} Securely`}
          </button>

          <p className="text-xs text-[#5E5752] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B90E2E]" />
            Order bill generated automatically upon confirmation.
          </p>
        </div>
      </form>

      {/* Secure Payment Gateway Verification Modal for Built-in / Custom Gateways */}
      {gatewaySession && (
        <div
          className="fixed inset-0 z-50 bg-[#8E0921]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Complete Gateway Payment"
        >
          <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#EFE9E0] pb-3.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B90E2E]">
                  {gatewaySession.gatewayName} · {gatewaySession.mode.toUpperCase()}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#222222] mt-0.5">
                  Complete Online Payment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGatewaySession(null)}
                aria-label="Close payment window"
                className="p-1.5 rounded-lg text-[#5E5752] hover:bg-[#FAF6F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF6F0] border border-[#EFE9E0] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5E5752]">Order Reference</span>
                <span className="font-mono font-semibold text-[#222222]">
                  {gatewaySession.gatewayOrderId}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5E5752]">Payable Amount</span>
                <span className="text-base font-bold text-[#B90E2E] tabular-nums">
                  {formatINR(gatewaySession.amount)}
                </span>
              </div>
              {gatewaySession.publicKey && (
                <div className="flex items-center justify-between pt-1 border-t border-[#EFE9E0]">
                  <span className="text-[#5E5752]">
                    {gatewaySession.providerCode === 'upi_direct'
                      ? 'Merchant UPI ID'
                      : 'Merchant Key'}
                  </span>
                  <span className="font-mono font-semibold text-[#222222]">
                    {gatewaySession.publicKey}
                  </span>
                </div>
              )}
            </div>

            {gatewaySession.checkoutUrl && (
              <a
                href={gatewaySession.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-[#B90E2E] text-[#B90E2E] text-xs font-semibold hover:bg-[#FCEEEF]"
              >
                Open {gatewaySession.gatewayName} Checkout Page
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            <form onSubmit={handleConfirmGatewayPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#5E5752] mb-1">
                  Payment Reference / UTR Number
                </label>
                <input
                  type="text"
                  required
                  value={gatewayTxRef}
                  onChange={(e) => setGatewayTxRef(e.target.value)}
                  placeholder="Enter gateway transaction ID or UPI UTR"
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setGatewaySession(null)}
                  className="flex-1 py-2.5 rounded-full border border-[#EFE9E0] text-xs font-semibold text-[#5E5752] hover:bg-[#FAF6F0] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifyingGateway}
                  className="flex-1 py-2.5 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {verifyingGateway ? 'Verifying...' : 'Confirm & Place Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
