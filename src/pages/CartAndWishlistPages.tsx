import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, Minus, Plus, ShoppingCart, Sparkles, Tag, Trash2, X } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/ProductCard';
import { NoIndexMeta } from '../components/SeoMetaManager';

export function CartPage() {
  const {
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    settings,
    notify,
    activeFestivalCampaign,
    activePromoCode,
    appliedPromoCoupon,
    promoDiscountAmount,
    promoRemainingForMin,
    promoIsAutoFestival,
    applyPromoCode,
    restoreAutoFestivalPromo,
    clearPromoCode,
  } = useStore();
  const { lang } = useLanguage();
  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await applyPromoCode(couponInput);
      setCouponInput('');
      notify(`Coupon ${res.code} applied (-${formatINR(res.discountAmount)})`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Invalid coupon', 'error');
    }
  };

  const discount = promoDiscountAmount;
  const netSubtotal = Math.max(0, cartSubtotal - discount);
  const shipping =
    cart.length === 0 ? 0 : netSubtotal >= settings.freeShippingThreshold ? 0 : settings.defaultShippingCharge;
  const total = netSubtotal + shipping;
  const festival = activeFestivalCampaign?.festival;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <NoIndexMeta title="Shopping Cart" />
      <h1 className="font-display text-4xl font-medium text-[#0F172A] mb-8">Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#DCE5E8] rounded-xl p-12 text-center">
          <ShoppingCart className="w-10 h-10 text-[#64748B] mx-auto mb-3 stroke-[1.5]" />
          <h2 className="font-display text-2xl font-medium text-[#0F172A]">Your cart is currently empty</h2>
          <p className="text-sm text-[#475569] mt-1.5">
            Discover GI-tagged Pampore saffron, pure Himalayan Shilajit, and raw Kashmiri honeys.
          </p>
          <Link
            to="/shop"
            className="inline-block mt-6 px-6 py-3 bg-[#00796B] hover:bg-[#005B4F] text-[#F6F8F9] text-sm font-medium rounded-lg transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#DCE5E8] rounded-xl divide-y divide-[#DCE5E8]">
            {cart.map((item) => (
              <div key={item.sku} className="p-6 flex flex-col sm:flex-row sm:items-center gap-5">
                <Link
                  to={`/product/${item.slug}`}
                  className="w-24 h-20 rounded-lg bg-[#EEF4F3] overflow-hidden shrink-0 border border-[#DCE5E8]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    className="font-display text-lg font-medium text-[#0F172A] hover:text-[#00796B]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {item.variantLabel} · <span className="font-mono">{item.sku}</span>
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A] mt-1 tabular-nums">
                    {formatINR(item.price)}
                  </p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-5">
                  <div className="inline-flex items-center border border-[#DCE5E8] rounded-lg bg-[#F6F8F9]">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.sku, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.sku, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="w-20 text-right font-semibold text-sm tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.sku)}
                    aria-label="Remove item"
                    className="text-[#64748B] hover:text-red-700 p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#DCE5E8] rounded-xl p-7 space-y-5">
            <h2 className="font-display text-2xl font-medium text-[#0F172A]">Order Summary</h2>

            {/* Auto-applied festival promo indicator */}
            {festival && (
              <div className="p-3.5 rounded-lg bg-[#F6F8F9] border border-[#DCE5E8] text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#0F172A] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#00796B]" />
                    {lang === 'hi' ? festival.nameHi : festival.nameEn}
                  </span>
                  <span className="font-mono font-semibold text-[#0F172A]">{festival.code}</span>
                </div>
                {activePromoCode === festival.code ? (
                  discount > 0 ? (
                    <p className="text-[#0F172A] font-medium">
                      {lang === 'hi'
                        ? `स्वतः ${festival.discountPercent}% त्यौहार छूट लागू (-${formatINR(discount)})`
                        : `${festival.discountPercent}% auto festival discount applied (-${formatINR(discount)})`}
                    </p>
                  ) : promoRemainingForMin > 0 ? (
                    <p className="text-[#475569]">
                      {lang === 'hi'
                        ? `कोड स्वतः लागू होगा: ₹${promoRemainingForMin} और जोड़ें`
                        : `Add ${formatINR(promoRemainingForMin)} more to unlock automatic ${festival.discountPercent}% off`}
                    </p>
                  ) : null
                ) : (
                  <button
                    type="button"
                    onClick={restoreAutoFestivalPromo}
                    className="text-[#0F172A] font-medium underline cursor-pointer"
                  >
                    {lang === 'hi'
                      ? `स्वतः त्यौहार कोड ${festival.code} पुनः लागू करें`
                      : `Re-apply festival code ${festival.code}`}
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder={festival ? `Code (e.g. ${festival.code}, PAMPORE10)` : 'Coupon (e.g. PAMPORE10)'}
                  className="w-full pl-8 pr-3 py-2 text-xs font-mono uppercase bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium border border-[#DCE5E8] text-[#0F172A] rounded-lg hover:bg-[#EEF4F3] cursor-pointer"
              >
                Apply
              </button>
            </form>

            {activePromoCode && (
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>
                  Active Code: <strong className="font-mono text-[#0F172A]">{activePromoCode}</strong>
                  {promoIsAutoFestival ? ' (Festival Auto)' : appliedPromoCoupon ? ` (${appliedPromoCoupon.discountValue}% off)` : ''}
                </span>
                <button
                  type="button"
                  onClick={clearPromoCode}
                  aria-label="Remove promo code"
                  className="inline-flex items-center gap-1 text-[#64748B] hover:text-red-700 cursor-pointer"
                >
                  <X className="w-3 h-3" /> Remove
                </button>
              </div>
            )}

            <div className="space-y-2.5 text-sm border-t border-[#DCE5E8] pt-4">
              <div className="flex justify-between">
                <span className="text-[#475569]">Subtotal</span>
                <span className="tabular-nums font-medium">{formatINR(cartSubtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#0F172A] font-medium">
                  <span>Discount ({activePromoCode})</span>
                  <span className="tabular-nums">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#475569]">Estimated Shipping</span>
                <span className="tabular-nums font-medium">
                  {shipping === 0 ? 'FREE' : formatINR(shipping)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#DCE5E8] text-base font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate('/checkout', { state: { couponCode: activePromoCode || '' } })
              }
              className="w-full py-3.5 bg-[#00796B] text-[#F6F8F9] text-sm font-medium rounded-lg hover:bg-[#005B4F] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const { products, wishlistIds } = useStore();
  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <NoIndexMeta title="Wishlist" />
      <div className="border-b border-[#DCE5E8] pb-6 mb-10">
        <h1 className="font-display text-4xl font-medium text-[#0F172A]">Your Wishlist</h1>
        <p className="text-sm text-[#475569] mt-1.5">
          Saved Ayurvedic formulations for your daily Himalayan ritual.
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#DCE5E8] rounded-xl p-12 text-center">
          <Heart className="w-10 h-10 text-[#64748B] mx-auto mb-3 stroke-[1.5]" />
          <h2 className="font-display text-2xl font-medium text-[#0F172A]">No saved products yet</h2>
          <p className="text-sm text-[#475569] mt-1">
            Tap the heart icon on any product to save it here.
          </p>
          <Link
            to="/shop"
            className="inline-block mt-6 px-6 py-3 bg-[#00796B] hover:bg-[#005B4F] text-[#F6F8F9] text-sm font-medium rounded-lg transition-colors"
          >
            Browse Formulations
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
