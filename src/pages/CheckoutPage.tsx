import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, CreditCard, Lock, ShieldCheck, Sparkles, Tag, Truck, X } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import type { Address, PaymentMethod, ShippingAddress } from '../types';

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
    enabledMethods?: {
      cod: boolean;
      upi: boolean;
      card: boolean;
      netbanking: boolean;
      wallet: boolean;
    };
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

  useEffect(() => {
    api
      .getPaymentConfig()
      .then((res) => {
        setRazorpayReady(res.razorpayConfigured);
        setPaymentConfig(res);
        if (res.razorpayConfigured && res.enabledMethods?.cod === false) {
          setPaymentMethod('upi');
        }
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

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (pincodeInfo && !pincodeInfo.serviceable) {
      setErrorMsg('Sorry, this pincode is currently outside our serviceable courier network.');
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

      // Online payment via Razorpay (UPI / Card / NetBanking)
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
        theme: { color: '#243D32' },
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

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-4xl text-[#1C1E1B]">Your Cart is Empty</h1>
        <p className="text-sm text-[#5E5D57] mt-2">Add products before proceeding to checkout.</p>
        <Link
          to="/shop"
          className="inline-block mt-6 px-6 py-3 bg-[#243D32] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#182922]"
        >
          Shop Formulations
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E2DA] pb-6 mb-10">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-[#1C1E1B]">Secure Checkout</h1>
          <p className="text-xs text-[#5E5D57] mt-1">
            {user ? `Signed in as ${user.email}` : 'Checking out as Guest · Express Checkout'}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#243D32] font-medium">
          <Lock className="w-4 h-4" /> Server-Verified Pricing &amp; Inventory
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Address Quick Picker */}
          {savedAddresses.length > 0 && (
            <div className="bg-white border border-[#E6E2DA] rounded-xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8A877F] mb-3">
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
                    className="text-left p-3 rounded-lg border border-[#E6E2DA] hover:border-[#243D32] bg-[#FAF9F6] text-xs cursor-pointer"
                  >
                    <p className="font-semibold text-[#1C1E1B]">{sa.label}</p>
                    <p className="text-[#5E5D57] mt-0.5">
                      {sa.line1}, {sa.city} – {sa.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Details */}
          <div className="bg-white border border-[#E6E2DA] rounded-xl p-6 sm:p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1C1E1B]">
              1. Contact &amp; Delivery Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5E5D57] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5D57] mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  placeholder="+91 98..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5E5D57] mb-1">
                  Email Address * (for GST invoice &amp; tracking)
                </label>
                <input
                  type="email"
                  required
                  value={address.email}
                  onChange={(e) => setAddress({ ...address, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5E5D57] mb-1">
                  House / Flat / Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5E5D57] mb-1">
                  Landmark / Locality (Optional)
                </label>
                <input
                  type="text"
                  value={address.line2 || ''}
                  onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5D57] mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5D57] mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5D57] mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) =>
                    setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="6 digits"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
                />
              </div>
            </div>

            {pincodeInfo && (
              <div className="p-3 rounded-lg bg-[#F2EFE9] text-xs flex items-center gap-2 text-[#1C1E1B]">
                <Truck className="w-4 h-4 text-[#243D32] shrink-0" />
                <span>
                  {pincodeInfo.serviceable
                    ? `${pincodeInfo.regionName} · Estimated delivery in ${pincodeInfo.estimatedDays}`
                    : 'Pincode currently unserviceable.'}
                </span>
              </div>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white border border-[#E6E2DA] rounded-xl p-6 sm:p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1C1E1B]">
              2. Payment Method
            </h2>

            {!razorpayReady ? (
              <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-[#E6E2DA] text-xs text-[#1C1E1B] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#8F6B43] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Online Payment Gateway Notice</p>
                  <p className="text-[#5E5D57] mt-0.5">
                    Configure Razorpay Key ID &amp; Key Secret in Admin Console &rarr; Payments &amp; Shipping to activate instant UPI, Cards, and NetBanking. Cash on Delivery (COD) is active below.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-[#F2EFE9] border border-[#E6E2DA] text-xs text-[#1C1E1B] flex items-center justify-between gap-2">
                <span className="font-semibold">
                  Razorpay Checkout Active ({paymentConfig?.razorpayMode === 'live' ? 'Live Production' : 'Test Mode'})
                </span>
                <span className="text-[11px] font-mono text-[#5E5D57]">256-bit HMAC Verified</span>
              </div>
            )}

            <div className="space-y-3">
              {[
                {
                  id: 'cod',
                  title: 'Cash on Delivery (COD)',
                  subtitle: 'Pay via cash or UPI at your doorstep upon delivery.',
                  enabled: paymentConfig?.enabledMethods?.cod ?? true,
                },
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
                      ? 'border-[#243D32] bg-[#FAF9F6]'
                      : 'border-[#E6E2DA] bg-white'
                  } ${!opt.enabled ? 'opacity-60' : 'cursor-pointer'}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt.id}
                    disabled={!opt.enabled}
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id as PaymentMethod)}
                    className="mt-1 accent-[#243D32]"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#1C1E1B] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#243D32]" />
                      {opt.title}
                    </p>
                    <p className="text-xs text-[#5E5D57] mt-0.5">{opt.subtitle}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 bg-white border border-[#E6E2DA] rounded-xl p-6 sm:p-7 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#1C1E1B]">Order Summary</h2>

          <div className="divide-y divide-[#F2EFE9] max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.sku} className="py-3 flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-12 rounded-lg object-cover bg-[#F2EFE9] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#1C1E1B] truncate">{item.name}</p>
                  <p className="text-xs text-[#8A877F]">
                    {item.variantLabel} × {item.quantity}
                  </p>
                </div>
                <span className="text-xs font-semibold tabular-nums">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {festival && (
            <div className="p-3 rounded-lg bg-[#FAF9F6] border border-[#E6E2DA] text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[#1C1E1B] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#8F6B43]" />
                  {festival.nameEn} Offer
                </span>
                <span className="font-mono font-semibold text-[#243D32]">{festival.code}</span>
              </div>
              {activePromoCode === festival.code ? (
                discount > 0 ? (
                  <p className="text-[#243D32] font-medium">
                    Auto-applied {festival.discountPercent}% festival discount (-{formatINR(discount)})
                  </p>
                ) : promoRemainingForMin > 0 ? (
                  <p className="text-[#5E5D57]">
                    Add {formatINR(promoRemainingForMin)} more to automatically unlock {festival.discountPercent}% off
                  </p>
                ) : null
              ) : (
                <button
                  type="button"
                  onClick={restoreAutoFestivalPromo}
                  className="text-[#243D32] font-semibold underline cursor-pointer"
                >
                  Re-apply festival code {festival.code}
                </button>
              )}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <div className="relative flex-1">
              <Tag className="w-3.5 h-3.5 text-[#8A877F] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder={festival ? `Code (${festival.code}, PAMPORE10)` : 'Coupon code (PAMPORE10)'}
                className="w-full pl-8 pr-3 py-2 text-xs font-mono uppercase bg-[#FAF9F6] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#243D32]"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="px-4 py-2 text-xs font-medium border border-[#243D32] text-[#243D32] rounded-lg hover:bg-[#F2EFE9] cursor-pointer"
            >
              Apply
            </button>
          </div>

          {activePromoCode && (
            <div className="flex items-center justify-between text-xs text-[#5E5D57]">
              <span>
                Code: <strong className="font-mono text-[#243D32]">{activePromoCode}</strong>
                {promoIsAutoFestival ? ' (Auto Festival)' : ''}
              </span>
              <button
                type="button"
                onClick={clearPromoCode}
                className="inline-flex items-center gap-1 text-[#8A877F] hover:text-red-700 cursor-pointer"
              >
                <X className="w-3 h-3" /> Remove
              </button>
            </div>
          )}

          <div className="space-y-2 text-sm border-t border-[#E6E2DA] pt-4">
            <div className="flex justify-between">
              <span className="text-[#5E5D57]">Subtotal</span>
              <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#243D32] font-medium">
                <span>Festival / Coupon Discount ({activePromoCode})</span>
                <span className="tabular-nums">-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#5E5D57]">Shipping</span>
              <span className="tabular-nums">{shipping === 0 ? 'FREE' : formatINR(shipping)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E6E2DA] text-base font-semibold">
              <span>Payable Total</span>
              <span className="tabular-nums">{formatINR(total)}</span>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 space-y-2">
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
                  className="px-3 py-1.5 rounded-md bg-[#243D32] text-[#FAF9F6] font-medium hover:bg-[#182922] cursor-pointer"
                >
                  Continue with Google to Place Order
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#243D32] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#182922] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            {submitting
              ? 'Processing Order...'
              : paymentMethod === 'cod'
              ? `Place COD Order · ${formatINR(total)}`
              : `Pay ${formatINR(total)} Securely`}
          </button>

          <p className="text-xs text-[#8A877F] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#243D32]" />
            GST Tax Invoice generated automatically upon confirmation.
          </p>
        </div>
      </form>
    </div>
  );
}
