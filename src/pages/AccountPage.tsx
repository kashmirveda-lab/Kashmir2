import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, FileText, LogOut, MapPin, Package, Plus, Trash2, User as UserIcon } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { downloadGstInvoiceHtml, InvoiceModal, resolveOrderInvoiceMeta } from '../components/InvoiceAndLabel';
import { LoyaltyRewards } from '../components/LoyaltyRewards';
import type { Address, Order } from '../types';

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

  useEffect(() => {
    if (user) {
      api.getMyOrders().then((r) => setOrders(r.orders)).catch(() => {});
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
        <div className="bg-white border border-[#D2DEE6] rounded-xl p-8 space-y-6">
          <div className="text-center">
            <h1 className="font-display text-3xl font-semibold text-[#0F1F28]">
              {mode === 'login' ? 'Customer Sign In' : 'Create Account'}
            </h1>
            <p className="text-xs text-[#3E5360] mt-1">
              Manage orders, saved addresses, and referral rewards.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={authLoading}
            className="w-full py-3 px-4 bg-white border border-[#D2DEE6] hover:border-[#0D3B49] hover:bg-[#F6F9FB] text-[#0F1F28] text-sm font-semibold rounded-lg flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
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
            <div className="flex-grow border-t border-[#D2DEE6]" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-[#647987]">or email</span>
            <div className="flex-grow border-t border-[#D2DEE6]" />
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EBF1F5] rounded-lg">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 text-xs font-semibold rounded-md cursor-pointer ${
                mode === 'login' ? 'bg-[#0D3B49] text-white' : 'text-[#3E5360]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2 text-xs font-semibold rounded-md cursor-pointer ${
                mode === 'register' ? 'bg-[#0D3B49] text-white' : 'text-[#3E5360]'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#3E5360] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3E5360] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3E5360] mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#3E5360] mb-1">
                  Referral Code (Optional)
                </label>
                <input
                  type="text"
                  value={referredBy}
                  onChange={(e) => setReferredBy(e.target.value)}
                  placeholder="e.g. MEERA10"
                  className="w-full px-3.5 py-2.5 text-sm font-mono uppercase bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-[#0D3B49] text-white text-sm font-semibold rounded-lg hover:bg-[#155464] cursor-pointer"
            >
              {authLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="pt-4 border-t border-[#D2DEE6] text-xs text-[#647987] space-y-1">
              <p>Demo Customer: <span className="font-mono">meera@example.com</span> / <span className="font-mono">Meera@2026</span></p>
              <p>
                Store Owner? <Link to="/admin" className="text-[#0D3B49] font-semibold underline">Open Admin Portal</Link>
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="bg-white border border-[#D2DEE6] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#0D3B49] text-white flex items-center justify-center">
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#0F1F28]">{user.name}</h1>
            <p className="text-xs text-[#3E5360]">
              {user.email} · Referral Code:{' '}
              <span className="font-mono font-semibold text-[#C97A16]">{user.referralCode}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2 bg-[#C97A16] text-[#07242C] text-xs font-bold rounded-lg"
            >
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#D2DEE6] text-xs font-semibold rounded-lg hover:bg-[#F6F9FB] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      <LoyaltyRewards user={user} orders={orders} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Order History */}
        <div className="lg:col-span-7 bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#0F1F28] flex items-center gap-2">
            <Package className="w-5 h-5 text-[#0D3B49]" /> Order History ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <p className="text-sm text-[#3E5360]">You haven&apos;t placed any orders yet.</p>
          ) : (
            <div className="divide-y divide-[#D2DEE6]">
              {orders.map((ord) => {
                const invMeta = resolveOrderInvoiceMeta(ord, settings.gstRatePercent);
                return (
                  <div key={ord.id} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-sm font-bold text-[#0F1F28]">
                          {ord.orderNumber}
                        </span>
                        <span className="text-[11px] font-mono text-[#0D3B49] ml-2.5">
                          ({invMeta.invoiceNumber})
                        </span>
                        <span className="text-xs text-[#647987] ml-2.5">
                          {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded bg-[#EBF1F5] text-[#0D3B49]">
                          {ord.orderStatus.replace('_', ' ')}
                        </span>
                        <span className="text-sm font-bold tabular-nums">
                          {formatINR(ord.totalAmount)}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-[#3E5360]">
                      {ord.items.map((i) => `${i.name} (${i.quantity})`).join(', ')}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(ord)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3B49] hover:underline cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" /> View GST Invoice
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadGstInvoiceHtml(ord, settings)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8253A] hover:underline cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Invoice
                      </button>
                      <Link
                        to={`/track-order?order=${ord.orderNumber}`}
                        className="text-xs font-semibold text-[#C97A16] hover:underline"
                      >
                        Track / Return
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Address Book */}
        <div className="lg:col-span-5 bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#0F1F28] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#0D3B49]" /> Saved Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddAddr(!showAddAddr)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3B49] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add New
            </button>
          </div>

          {showAddAddr && (
            <form onSubmit={handleAddAddress} className="p-4 bg-[#F6F9FB] rounded-xl border border-[#D2DEE6] space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Label (Home/Work)"
                  value={newAddr.label}
                  onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#D2DEE6] rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newAddr.fullName}
                  onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#D2DEE6] rounded-lg"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#D2DEE6] rounded-lg"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Pincode"
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                  className="px-3 py-2 text-xs font-mono bg-white border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Street Address"
                value={newAddr.line1}
                onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-[#D2DEE6] rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#D2DEE6] rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Save Address
              </button>
            </form>
          )}

          <div className="space-y-3">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-4 rounded-xl bg-[#F6F9FB] border border-[#D2DEE6] flex justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#0F1F28]">
                    {addr.label} · {addr.fullName}
                  </p>
                  <p className="text-[#3E5360] mt-1">
                    {addr.line1}, {addr.city}, {addr.state} – {addr.pincode}
                  </p>
                  <p className="text-[#647987] mt-0.5">{addr.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await api.deleteAddress(addr.id);
                    setAddresses((prev) => prev.filter((a) => a.id !== addr.id));
                  }}
                  aria-label="Delete address"
                  className="text-[#647987] hover:text-red-700 self-start cursor-pointer"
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
