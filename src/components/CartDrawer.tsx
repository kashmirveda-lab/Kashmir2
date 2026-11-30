import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    settings,
    activePromoCode,
    appliedPromoCoupon,
    promoDiscountAmount,
    promoRemainingForMin,
    promoIsAutoFestival,
  } = useStore();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  if (!cartOpen) return null;

  const netSubtotal = Math.max(0, cartSubtotal - promoDiscountAmount);
  const remainingForFree = Math.max(0, settings.freeShippingThreshold - netSubtotal);
  const progress = Math.min(100, (netSubtotal / settings.freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div
        className="fixed inset-0 bg-[#14221D]/45 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 w-full max-w-md bg-[#FFFFFF] h-full flex flex-col border-l border-[#E1E8E3] shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-[#E1E8E3] bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#174136]" />
            <h2 className="font-display text-2xl font-semibold text-[#14221D]">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#4B5D56] hover:bg-[#F2F6F3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="px-6 py-3.5 bg-[#F7F9F7] border-b border-[#E1E8E3] space-y-2">
          <p className="text-xs font-medium text-[#14221D]">
            {remainingForFree === 0
              ? 'Your order qualifies for complimentary express shipping.'
              : `Add ${formatINR(remainingForFree)} more for complimentary express shipping.`}
          </p>
          <div className="h-1.5 w-full bg-[#E2E7E3] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#164A36] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          {activePromoCode && (
            <p className="text-[11px] font-medium text-[#174136] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C88228] shrink-0" />
              {promoDiscountAmount > 0 ? (
                <span>
                  {lang === 'hi' ? 'स्वतः लागू त्यौहार कोड:' : promoIsAutoFestival ? 'Auto Festival Code:' : 'Applied Code:'}{' '}
                  <strong className="font-mono">{activePromoCode}</strong> (-{formatINR(promoDiscountAmount)})
                </span>
              ) : promoRemainingForMin > 0 && appliedPromoCoupon ? (
                <span>
                  {lang === 'hi'
                    ? `${activePromoCode} (${appliedPromoCoupon.discountValue}% छूट) अनलॉक करने के लिए ${formatINR(promoRemainingForMin)} और जोड़ें`
                    : `Add ${formatINR(promoRemainingForMin)} more to unlock ${activePromoCode} (${appliedPromoCoupon.discountValue}% OFF)`}
                </span>
              ) : null}
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E1E8E3]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#6E8078] mb-3" />
              <p className="font-display text-2xl text-[#14221D]">Your bag is empty</p>
              <p className="text-sm text-[#4B5D56] mt-1 max-w-xs">
                Explore pure Pampore saffron, Himalayan Shilajit, and raw Kashmiri honeys.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="mt-5 px-5 py-2.5 bg-[#174136] text-[#FFFFFF] text-sm font-semibold rounded-lg hover:bg-[#215749] cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.sku} className="py-4 flex gap-4">
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setCartOpen(false)}
                  className="w-20 h-20 rounded-lg bg-[#F7F9F7] overflow-hidden shrink-0 border border-[#E1E8E3]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="text-sm font-semibold text-[#14221D] hover:text-[#174136] line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.sku)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#6E8078] hover:text-red-700 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#6E8078] mt-0.5">{item.variantLabel}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#E1E8E3] rounded-lg bg-white">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.sku, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#14221D] hover:bg-[#F2F6F3] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.sku, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#14221D] hover:bg-[#F2F6F3] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#14221D] tabular-nums">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E1E8E3] space-y-3">
            {promoDiscountAmount > 0 && (
              <div className="flex items-center justify-between text-xs font-semibold text-[#174136]">
                <span>Festival Savings ({activePromoCode})</span>
                <span className="tabular-nums">-{formatINR(promoDiscountAmount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#4B5D56]">
                {promoDiscountAmount > 0 ? 'Estimated Total' : 'Subtotal (Inclusive of GST)'}
              </span>
              <span className="text-lg font-semibold text-[#14221D] tabular-nums">
                {formatINR(netSubtotal)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/cart');
                }}
                className="py-3 px-4 border border-[#164A36] text-[#164A36] text-sm font-semibold rounded-lg hover:bg-[#F7F8F5] transition-colors cursor-pointer"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="py-3 px-4 bg-[#D9531E] text-[#FFFFFF] text-sm font-semibold rounded-lg hover:bg-[#C04415] transition-colors cursor-pointer"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
