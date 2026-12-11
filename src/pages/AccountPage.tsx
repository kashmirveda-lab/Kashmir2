import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  LogOut,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Trash2,
  Truck,
  User as UserIcon,
} from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { downloadGstInvoiceHtml, InvoiceModal, resolveOrderInvoiceMeta } from '../components/InvoiceAndLabel';
import { LoyaltyRewards } from '../components/LoyaltyRewards';
import { NoIndexMeta } from '../components/SeoMetaManager';
import type { Address, Order, OrderTrackingInfo } from '../types';

export function AccountPage() {
  const { user, setUser, signInWithGoogle, signOut, settings, notify } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referredBy, setReferredBy] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [expandedTrackingOrder, setExpandedTrackingOrder] = useState<string | null>(null);
  const [liveTrackingMap, setLiveTrackingMap] = useState<Record<string, OrderTrackingInfo>>({});
  const [trackingLoadingMap, setTrackingLoadingMap] = useState<Record<string, boolean>>({});
  const [trackingErrorMap, setTrackingErrorMap] = useState<Record<string, string>>({});
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: true,
  });

  const handleFetchLiveTracking = async (orderNumber: string) => {
    setTrackingLoadingMap((prev) => ({ ...prev, [orderNumber]: true }));
    setTrackingErrorMap((prev) => ({ ...prev, [orderNumber]: '' }));
    try {
      const res = await api.getLiveAccountOrderTracking(orderNumber);
      if (res.tracking) {
        setLiveTrackingMap((prev) => ({ ...prev, [orderNumber]: res.tracking! }));
      }
      if (res.order) {
        setOrders((prev) =>
          prev.map((o) => (o.orderNumber === orderNumber ? res.order : o))
        );
      }
    } catch (err) {
      setTrackingErrorMap((prev) => ({
        ...prev,
        [orderNumber]:
          err instanceof Error ? err.message : 'Unable to fetch live carrier tracking right now.',
      }));
    } finally {
      setTrackingLoadingMap((prev) => ({ ...prev, [orderNumber]: false }));
    }
  };

  const toggleLiveTracking = (orderNumber: string) => {
    if (expandedTrackingOrder === orderNumber) {
      setExpandedTrackingOrder(null);
      return;
    }
    setExpandedTrackingOrder(orderNumber);
    if (!liveTrackingMap[orderNumber]) {
      void handleFetchLiveTracking(orderNumber);
    }
  };

  useEffect(() => {
    if (user) {
      api
        .getMyOrders()
        .then((r) => {
          setOrders(r.orders);
          if (r.orders[0]?.orderNumber) {
            setExpandedTrackingOrder(r.orders[0].orderNumber);
            void handleFetchLiveTracking(r.orders[0].orderNumber);
          }
        })
        .catch(() => {});
      api.getAddresses().then((r) => setAddresses(r.addresses)).catch(() => {});
    }
  }, [user]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email, password });
        setUser(res.user);
        notify(`Welcome back, ${res.user.name}`);
        if (res.user.role === 'admin') navigate('/admin');
      } else {
        const res = await api.register({ name, email, phone, password, referredBy });
        setUser(res.user);
        notify(`Welcome to Kashmir Ayurveda, ${res.user.name}`);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Authentication failed', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setAuthLoading(true);
    try {
      const signedIn = await signInWithGoogle();
      notify(`Welcome, ${signedIn.name}`);
      if (signedIn.role === 'admin') navigate('/admin');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Google Sign-In failed', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    notify('Signed out');
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.addAddress(newAddr);
      setAddresses((prev) => [res.address, ...prev]);
      setShowAddAddr(false);
      notify('Address saved');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save address', 'error');
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <NoIndexMeta title="Customer Account" />
        <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-8 space-y-6">
          <div className="text-center">
            <h1 className="font-display text-3xl font-semibold text-[#222222]">
              {mode === 'login' ? 'Customer Sign In' : 'Create Account'}
            </h1>
            <p className="text-xs text-[#5E5752] mt-1">
              Manage orders, saved addresses, and referral rewards.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={authLoading}
            className="w-full py-3 px-4 bg-[#FFFFFF] border border-[#EFE9E0] hover:border-[#B90E2E] hover:bg-[#FAF6F0] text-[#222222] text-sm font-medium rounded-full flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#EFE9E0]" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-[#5E5752]">or email</span>
            <div className="flex-grow border-t border-[#EFE9E0]" />
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-[#FCEEEF] rounded-lg">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 text-xs font-medium rounded-md cursor-pointer ${
                mode === 'login' ? 'bg-[#B90E2E] text-[#FAF6F0]' : 'text-[#5E5752]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2 text-xs font-medium rounded-md cursor-pointer ${
                mode === 'register' ? 'bg-[#B90E2E] text-[#FAF6F0]' : 'text-[#5E5752]'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#5E5752] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5752] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#5E5752] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E5752] mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  Referral Code (Optional)
                </label>
                <input
                  type="text"
                  value={referredBy}
                  onChange={(e) => setReferredBy(e.target.value)}
                  placeholder="e.g. MEERA10"
                  className="w-full px-3.5 py-2.5 text-sm font-mono uppercase bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-[#B90E2E] text-[#FAF6F0] text-sm font-semibold rounded-full hover:bg-[#8E0921] cursor-pointer transition-colors"
            >
              {authLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="pt-4 border-t border-[#EFE9E0] text-xs text-[#5E5752]">
              <p>Sign in with Google or your registered Kashmir Ayurveda email to view orders and live shipment updates.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <NoIndexMeta title="My Account" />
      <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#B90E2E] text-[#FAF6F0] flex items-center justify-center">
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#222222]">{user.name}</h1>
            <p className="text-xs text-[#5E5752]">
              {user.email} · Referral Code:{' '}
              <span className="font-mono font-semibold text-[#B90E2E]">{user.referralCode}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2 bg-[#B90E2E] text-[#FAF6F0] text-xs font-medium rounded-full hover:bg-[#8E0921]"
            >
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#EFE9E0] text-[#222222] text-xs font-medium rounded-full hover:bg-[#FAF6F0] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      <LoyaltyRewards user={user} orders={orders} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Order History */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#222222] flex items-center gap-2">
            <Package className="w-5 h-5 text-[#B90E2E]" /> Order History ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <p className="text-sm text-[#5E5752]">You haven&apos;t placed any orders yet.</p>
          ) : (
            <div className="divide-y divide-[#EFE9E0]">
              {orders.map((ord) => {
                const invMeta = resolveOrderInvoiceMeta(ord, settings.gstRatePercent);
                return (
                  <div key={ord.id} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-sm font-semibold text-[#222222]">
                          {ord.orderNumber}
                        </span>
                        <span className="text-[11px] font-mono text-[#5E5752] ml-2.5">
                          ({invMeta.invoiceNumber})
                        </span>
                        <span className="text-xs text-[#5E5752] ml-2.5">
                          {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-medium uppercase px-2.5 py-0.5 rounded bg-[#FCEEEF] text-[#B90E2E]">
                          {ord.orderStatus.replace('_', ' ')}
                        </span>
                        <span className="text-sm font-semibold tabular-nums text-[#222222]">
                          {formatINR(ord.totalAmount)}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-[#5E5752]">
                      {ord.items.map((i) => `${i.name} (${i.quantity})`).join(', ')}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <button
                        type="button"
                        onClick={() => toggleLiveTracking(ord.orderNumber)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#222222] hover:underline cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5 text-[#B90E2E]" />
                        {expandedTrackingOrder === ord.orderNumber
                          ? 'Hide Live Tracking'
                          : 'Live Courier Tracking'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(ord)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#5E5752] hover:text-[#B90E2E] hover:underline cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" /> View Order Bill
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadGstInvoiceHtml(ord, settings)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#B90E2E] hover:underline cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Bill
                      </button>
                      <Link
                        to={`/track-order?order=${ord.orderNumber}`}
                        className="text-xs font-medium text-[#222222] hover:underline"
                      >
                        Track / Return
                      </Link>
                    </div>

                    {expandedTrackingOrder === ord.orderNumber && (
                      <div className="mt-3 p-4 rounded-xl bg-[#FAF6F0] border border-[#EFE9E0] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-medium text-[#222222] inline-flex items-center gap-1.5">
                              <Truck className="w-3.5 h-3.5 text-[#B90E2E]" />
                              {liveTrackingMap[ord.orderNumber]?.courierPartner ||
                                ord.shippingPartner ||
                                settings.defaultShippingPartner ||
                                'Courier Partner'}
                            </span>
                            {(liveTrackingMap[ord.orderNumber]?.trackingNumber || ord.trackingNumber) && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono text-[#222222]">
                                  AWB: {liveTrackingMap[ord.orderNumber]?.trackingNumber || ord.trackingNumber}
                                </span>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            disabled={Boolean(trackingLoadingMap[ord.orderNumber])}
                            onClick={() => handleFetchLiveTracking(ord.orderNumber)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFFFF] border border-[#EFE9E0] text-[11px] font-medium text-[#222222] hover:bg-[#FCEEEF] cursor-pointer disabled:opacity-60"
                          >
                            <RefreshCw
                              className={`w-3 h-3 ${
                                trackingLoadingMap[ord.orderNumber] ? 'animate-spin' : ''
                              }`}
                            />
                            {trackingLoadingMap[ord.orderNumber] ? 'Syncing...' : 'Refresh Live Status'}
                          </button>
                        </div>

                        {trackingErrorMap[ord.orderNumber] && (
                          <p className="text-xs text-[#B90E2E]">{trackingErrorMap[ord.orderNumber]}</p>
                        )}

                        {liveTrackingMap[ord.orderNumber] ? (
                          (() => {
                            const tr = liveTrackingMap[ord.orderNumber];
                            const safeUrl =
                              tr.trackingUrl && /^https:\/\//i.test(tr.trackingUrl)
                                ? tr.trackingUrl
                                : '';
                            return (
                              <div className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <span className="font-semibold text-[#222222]">
                                    {tr.carrierStatus || ord.orderStatus.replace('_', ' ').toUpperCase()} ·{' '}
                                    <span className="font-normal text-[#5E5752]">{tr.currentLocation}</span>
                                  </span>
                                  <span className="font-semibold text-[#222222] tabular-nums">
                                    ETA: {tr.estimatedDelivery}
                                  </span>
                                </div>

                                <div className="h-1.5 w-full bg-[#EFE9E0] rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#B90E2E] transition-all duration-300"
                                    style={{ width: `${Math.min(100, Math.max(10, tr.progressPercent || 20))}%` }}
                                  />
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5E5752]">
                                  <span>
                                    {tr.liveProviderSynced ? 'Live Carrier API Synced' : 'Dispatch Timeline'}
                                    {tr.providerMessage ? ` · ${tr.providerMessage}` : ''}
                                  </span>
                                  <span className="tabular-nums">
                                    Updated {new Date(tr.lastSyncedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>

                                {safeUrl && (
                                  <a
                                    href={safeUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-medium text-[#B90E2E] hover:underline"
                                  >
                                    Open Carrier Portal <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}

                                <div className="space-y-2 pt-2 border-t border-[#EFE9E0]">
                                  {tr.checkpoints.map((cp) => (
                                    <div key={cp.id} className="flex items-start gap-2.5 text-xs">
                                      {cp.completed ? (
                                        <CheckCircle2 className="w-4 h-4 text-[#B90E2E] shrink-0 mt-0.5" />
                                      ) : (
                                        <Clock className="w-4 h-4 text-[#5E5752] shrink-0 mt-0.5" />
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                          <span
                                            className={`font-medium ${
                                              cp.completed ? 'text-[#222222]' : 'text-[#5E5752]'
                                            }`}
                                          >
                                            {cp.title}
                                          </span>
                                          <span className="text-[11px] font-mono text-[#5E5752] tabular-nums">
                                            {Number.isNaN(Date.parse(cp.timestamp))
                                              ? cp.timestamp
                                              : new Date(cp.timestamp).toLocaleDateString('en-IN', {
                                                  day: 'numeric',
                                                  month: 'short',
                                                })}
                                          </span>
                                        </div>
                                        <p className="text-[11px] text-[#5E5752]">
                                          {cp.location} · {cp.detail}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })()
                        ) : (
                          <p className="text-xs text-[#5E5752]">
                            Loading carrier checkpoint updates...
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Address Book */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#222222] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#B90E2E]" /> Saved Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddAddr(!showAddAddr)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#B90E2E] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add New
            </button>
          </div>

          {showAddAddr && (
            <form onSubmit={handleAddAddress} className="p-4 bg-[#FAF6F0] rounded-xl border border-[#EFE9E0] space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Label (Home/Work)"
                  value={newAddr.label}
                  onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                  className="px-3 py-2 text-xs bg-[#FFFFFF] border border-[#EFE9E0] rounded-lg text-[#222222]"
                />
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newAddr.fullName}
                  onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                  className="px-3 py-2 text-xs bg-[#FFFFFF] border border-[#EFE9E0] rounded-lg text-[#222222]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  className="px-3 py-2 text-xs bg-[#FFFFFF] border border-[#EFE9E0] rounded-lg text-[#222222]"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Pincode"
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                  className="px-3 py-2 text-xs font-mono bg-[#FFFFFF] border border-[#EFE9E0] rounded-lg text-[#222222]"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Street Address"
                value={newAddr.line1}
                onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[#FFFFFF] border border-[#EFE9E0] rounded-lg text-[#222222]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="px-3 py-2 text-xs bg-[#FFFFFF] border border-[#EFE9E0] rounded-lg text-[#222222]"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  className="px-3 py-2 text-xs bg-[#FFFFFF] border border-[#EFE9E0] rounded-lg text-[#222222]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#B90E2E] text-[#FAF6F0] text-xs font-semibold rounded-full hover:bg-[#8E0921] cursor-pointer transition-colors"
              >
                Save Address
              </button>
            </form>
          )}

          <div className="space-y-3">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-4 rounded-xl bg-[#FAF6F0] border border-[#EFE9E0] flex justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-medium text-[#222222]">
                    {addr.label} · {addr.fullName}
                  </p>
                  <p className="text-[#5E5752] mt-1">
                    {addr.line1}, {addr.city}, {addr.state} – {addr.pincode}
                  </p>
                  <p className="text-[#5E5752] mt-0.5">{addr.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await api.deleteAddress(addr.id);
                    setAddresses((prev) => prev.filter((a) => a.id !== addr.id));
                  }}
                  aria-label="Delete address"
                  className="text-[#5E5752] hover:text-[#B90E2E] self-start cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {invoiceOrder && (
        <InvoiceModal
          order={invoiceOrder}
          settings={settings}
          mode="invoice"
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </div>
  );
}
