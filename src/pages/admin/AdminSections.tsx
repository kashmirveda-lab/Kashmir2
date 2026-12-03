import React, { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  Mail,
  MessageCircle,
  Plus,
  Printer,
  RefreshCw,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api, buildWhatsAppLink, formatINR } from '../../lib/api';
import { useOrderStatusNotification } from '../../hooks/useOrderStatusNotification';
import type {
  Banner,
  BlogPost,
  Category,
  ContactEnquiry,
  Coupon,
  NotificationLog,
  Order,
  PincodeRule,
  Review,
  SiteSettings,
  User,
  WholesaleEnquiry,
} from '../../types';

const PENDING_ORDER_STATES = new Set(['pending', 'placed', 'confirmed', 'processing']);

function formatOrderStage(status: string): string {
  const clean = status.replace(/_/g, ' ');
  if (PENDING_ORDER_STATES.has(status) && status !== 'pending') {
    return `Pending (${clean})`;
  }
  return clean;
}

// ==================== ORDERS SECTION ====================
export function AdminOrdersSection({
  orders,
  courierPartners,
  onReload,
  onOpenInvoice,
  notify,
  autoSyncEnabled,
  onToggleAutoSync,
  lastSyncedAt,
}: {
  orders: Order[];
  courierPartners?: string[];
  onReload: () => Promise<void>;
  onOpenInvoice: (order: Order, mode: 'invoice' | 'label') => void;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
  autoSyncEnabled?: boolean;
  onToggleAutoSync?: () => void;
  lastSyncedAt?: string | null;
}) {
  const [filter, setFilter] = useState('all');
  const [syncingNow, setSyncingNow] = useState(false);
  const [trackingEdit, setTrackingEdit] = useState<Record<string, { awb: string; partner: string }>>({});
  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>([]);

  const loadNotificationLogs = useCallback(async () => {
    try {
      const res = await api.adminGetNotifications();
      setNotificationLogs(res.notifications || []);
    } catch {
      // Keep existing logs if transient failure
    }
  }, []);

  useEffect(() => {
    void loadNotificationLogs();
  }, [loadNotificationLogs]);

  const {
    updatingOrderId,
    notifyingOrderId,
    lastDispatched,
    dismissDispatch,
    triggerStatusUpdate,
    resendNotification,
  } = useOrderStatusNotification({
    onReload: async () => {
      await onReload();
      await loadNotificationLogs();
    },
    notify,
  });

  const filtered =
    filter === 'all'
      ? orders
      : filter === 'pending'
      ? orders.filter((o) => PENDING_ORDER_STATES.has(o.orderStatus))
      : orders.filter((o) => o.orderStatus === filter);

  const updateStatus = async (order: Order, nextStatus: string, paymentStatus?: string) => {
    const edit = trackingEdit[order.id];
    await triggerStatusUpdate(order, nextStatus, {
      paymentStatus: paymentStatus || order.paymentStatus,
      trackingNumber: edit?.awb ?? order.trackingNumber ?? undefined,
      shippingPartner: edit?.partner ?? order.shippingPartner ?? undefined,
    });
  };

  const handleManualNotify = async (order: Order) => {
    await resendNotification(order);
    await loadNotificationLogs();
  };

  const logsByOrderId = notificationLogs.reduce<Record<string, NotificationLog[]>>((acc, item) => {
    if (!acc[item.orderId]) acc[item.orderId] = [];
    acc[item.orderId].push(item);
    return acc;
  }, {});

  const incomingOrders = orders.filter((o) => o.orderStatus === 'placed');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
            Order Management ({orders.length})
          </h2>
          <p className="text-xs text-[#647987] mt-1">
            Website orders arrive automatically. Accept incoming orders to confirm &amp; notify customers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {onToggleAutoSync && (
            <button
              type="button"
              onClick={onToggleAutoSync}
              className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                autoSyncEnabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-white border-[#D2DEE6] text-[#3E5360]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  autoSyncEnabled ? 'bg-emerald-600 animate-pulse' : 'bg-[#647987]'
                }`}
              />
              {autoSyncEnabled ? 'Auto-Sync Live' : 'Auto-Sync Paused'}
            </button>
          )}
          <button
            type="button"
            disabled={syncingNow}
            onClick={async () => {
              setSyncingNow(true);
              try {
                await onReload();
              } finally {
                setSyncingNow(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-[#D2DEE6] rounded-lg hover:bg-[#F6F9FB] cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingNow ? 'animate-spin' : ''}`} />
            {syncingNow ? 'Syncing...' : 'Refresh Orders'}
          </button>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-semibold bg-white border border-[#D2DEE6] rounded-lg"
          >
            <option value="all">All Statuses ({orders.length})</option>
            <option value="placed">New Website Orders — Awaiting Acceptance ({incomingOrders.length})</option>
            <option value="pending">Pending Fulfillment (All)</option>
            <option value="confirmed">Confirmed / Accepted</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="return_requested">Return Requested</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Automatic Incoming Orders Acceptance Queue */}
      <div className="bg-white border border-[#243D32]/25 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
                Incoming Website Orders ({incomingOrders.length})
              </h3>
              <p className="text-xs text-[#647987]">
                {lastSyncedAt
                  ? `Live feed synced at ${new Date(lastSyncedAt).toLocaleTimeString('en-IN')}`
                  : 'New website checkout orders appear here automatically for quick acceptance.'}
              </p>
            </div>
          </div>
          {incomingOrders.length > 0 && filter !== 'placed' && (
            <button
              type="button"
              onClick={() => setFilter('placed')}
              className="text-xs font-semibold text-[#243D32] hover:underline cursor-pointer"
            >
              Filter to New Orders Only
            </button>
          )}
        </div>

        {incomingOrders.length === 0 ? (
          <p className="text-xs text-[#3E5360] bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg px-4 py-3">
            No pending website orders waiting for acceptance right now. Any new order placed on the storefront will appear here automatically.
          </p>
        ) : (
          <div className="space-y-2.5">
            {incomingOrders.map((ord) => {
              const isUpdating = updatingOrderId === ord.id;
              return (
                <div
                  key={`incoming-${ord.id}`}
                  className="bg-[#FAF9F6] border border-[#D2DEE6] rounded-lg p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono font-bold text-sm text-[#0F1F28]">
                        {ord.orderNumber}
                      </span>
                      <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                        New Website Order
                      </span>
                      <span className="text-xs text-[#647987]">
                        {ord.paymentMethod.toUpperCase()} · {ord.paymentStatus}
                      </span>
                      <span className="text-xs font-bold text-[#0F1F28] tabular-nums">
                        {formatINR(ord.totalAmount)}
                      </span>
                    </div>
                    <p className="text-xs text-[#3E5360]">
                      {ord.customerName} ({ord.customerPhone}) · {ord.shippingAddress.city},{' '}
                      {ord.shippingAddress.state} – {ord.shippingAddress.pincode}
                    </p>
                    <p className="text-[11px] text-[#647987] truncate max-w-2xl">
                      {ord.items.map((i) => `${i.name} (${i.variantLabel}) × ${i.quantity}`).join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => updateStatus(ord, 'confirmed')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#243D32] hover:bg-[#1A2E25] text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isUpdating ? 'Accepting...' : 'Accept Order'}
                    </button>
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => updateStatus(ord, 'cancelled')}
                      className="px-3 py-2 border border-red-200 bg-white text-red-700 hover:bg-red-50 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {lastDispatched && (
        <div className="bg-[#F6F9FB] border border-[#C97A16]/50 rounded-xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#C97A16] shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0D3B49]">
                  Notification Hook Triggered · {lastDispatched.orderNumber}
                </p>
                <p className="text-xs text-[#3E5360]">
                  Transition: <span className="font-semibold capitalize">{formatOrderStage(lastDispatched.previousStatus)}</span>{' '}
                  &rarr; <span className="font-semibold capitalize">{lastDispatched.newStatus}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissDispatch}
              aria-label="Dismiss notification summary"
              className="p-1 text-[#647987] hover:text-[#0F1F28] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {lastDispatched.logs.map((log) => (
              <div
                key={log.id}
                className="bg-white border border-[#D2DEE6] rounded-lg p-3 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#0F1F28]">
                    {log.channel === 'email' ? (
                      <Mail className="w-3.5 h-3.5 text-[#0D3B49]" />
                    ) : log.channel === 'whatsapp' ? (
                      <MessageCircle className="w-3.5 h-3.5 text-[#155464]" />
                    ) : (
                      <Send className="w-3.5 h-3.5 text-[#C97A16]" />
                    )}
                    {log.channel}
                  </span>
                  <span
                    className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded ${
                      log.status === 'sent'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : log.status === 'failed'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {log.status === 'sent'
                      ? 'Delivered'
                      : log.status === 'failed'
                      ? 'Failed'
                      : 'Ready to Dispatch'}
                  </span>
                </div>
                <p className="text-xs text-[#3E5360] break-all">
                  To: <span className="font-medium text-[#0F1F28]">{log.recipient || 'N/A'}</span>
                </p>
                <p className="text-[11px] text-[#647987] leading-relaxed">{log.detail}</p>
                {log.actionUrl && (
                  <a
                    href={log.actionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B49] hover:text-[#C97A16] mt-1"
                  >
                    {log.channel === 'whatsapp' ? 'Open WhatsApp Message' : 'Open Email Draft'}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {filtered.map((ord) => {
          const isUpdating = updatingOrderId === ord.id;
          const isNotifying = notifyingOrderId === ord.id;
          const isPending = PENDING_ORDER_STATES.has(ord.orderStatus);
          const orderLogs = (logsByOrderId[ord.id] || []).slice(0, 2);

          return (
            <div key={ord.id} className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-base text-[#0F1F28]">
                      {ord.orderNumber}
                    </span>
                    <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded bg-[#EBF1F5] text-[#0D3B49]">
                      {formatOrderStage(ord.orderStatus)}
                    </span>
                    <span className="text-xs text-[#647987]">
                      {ord.paymentMethod.toUpperCase()} · {ord.paymentStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[#3E5360] mt-1">
                    {ord.customerName} ({ord.customerPhone} · {ord.customerEmail}) ·{' '}
                    {ord.shippingAddress.city}, {ord.shippingAddress.state} –{' '}
                    {ord.shippingAddress.pincode}
                  </p>
                  {ord.returnReason && (
                    <p className="text-xs text-red-700 mt-1 font-medium">
                      Return Reason: {ord.returnReason}
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-[#0F1F28] tabular-nums">
                    {formatINR(ord.totalAmount)}
                  </p>
                  <p className="text-xs text-[#647987]">
                    {new Date(ord.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="text-xs text-[#3E5360] bg-[#F6F9FB] p-3 rounded-lg">
                {ord.items.map((i) => `${i.name} (${i.variantLabel}) × ${i.quantity}`).join(' · ')}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EBF1F5]">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    list="ka-courier-partners"
                    placeholder="Courier Partner"
                    value={trackingEdit[ord.id]?.partner ?? ord.shippingPartner ?? ''}
                    onChange={(e) =>
                      setTrackingEdit((prev) => ({
                        ...prev,
                        [ord.id]: {
                          partner: e.target.value,
                          awb: prev[ord.id]?.awb ?? ord.trackingNumber ?? '',
                        },
                      }))
                    }
                    className="px-2.5 py-1.5 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg w-40"
                  />
                  <datalist id="ka-courier-partners">
                    {Array.from(
                      new Set([
                        'Shiprocket',
                        'DTDC Courier',
                        'VRL Logistics',
                        'Delhivery',
                        'Blue Dart Express',
                        'India Post Speed Post',
                        ...(courierPartners || []),
                      ])
                    ).map((partner) => (
                      <option key={partner} value={partner} />
                    ))}
                  </datalist>
                  <input
                    type="text"
                    placeholder="AWB Tracking #"
                    value={trackingEdit[ord.id]?.awb ?? ord.trackingNumber ?? ''}
                    onChange={(e) =>
                      setTrackingEdit((prev) => ({
                        ...prev,
                        [ord.id]: {
                          awb: e.target.value,
                          partner: prev[ord.id]?.partner ?? ord.shippingPartner ?? '',
                        },
                      }))
                    }
                    className="px-2.5 py-1.5 text-xs font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg w-36"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {ord.orderStatus === 'placed' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => updateStatus(ord, 'confirmed')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#243D32] hover:bg-[#1A2E25] text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isUpdating ? 'Accepting...' : 'Accept Order'}
                    </button>
                  )}
                  {(ord.orderStatus === 'placed' || ord.orderStatus === 'confirmed') && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => updateStatus(ord, 'processing')}
                      className="px-3 py-1.5 bg-[#155464] text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      Process
                    </button>
                  )}
                  {isPending && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => updateStatus(ord, 'shipped')}
                      className="px-3 py-1.5 bg-[#C97A16] text-[#07242C] text-xs font-bold rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      Mark Shipped
                    </button>
                  )}
                  {(isPending || ord.orderStatus === 'shipped') && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => updateStatus(ord, 'delivered', 'paid')}
                      className="px-3 py-1.5 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      Mark Delivered
                    </button>
                  )}
                  {ord.orderStatus !== 'return_requested' && ord.orderStatus !== 'refunded' && (
                    <button
                      type="button"
                      disabled={isNotifying || isUpdating}
                      onClick={() => handleManualNotify(ord)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#C97A16]/60 text-[#B86B11] text-xs font-semibold rounded-lg hover:bg-[#F6F9FB] cursor-pointer disabled:opacity-50"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      {isNotifying ? 'Sending...' : 'Notify Customer'}
                    </button>
                  )}
                  {ord.orderStatus === 'return_requested' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => updateStatus(ord, 'refunded', 'refunded')}
                      className="px-3 py-1.5 bg-red-700 text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      Approve Refund
                    </button>
                  )}
                  {ord.orderStatus !== 'cancelled' &&
                    ord.orderStatus !== 'delivered' &&
                    ord.orderStatus !== 'refunded' && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => updateStatus(ord, 'cancelled')}
                        className="px-3 py-1.5 border border-red-200 text-red-700 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => onOpenInvoice(ord, 'invoice')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#D2DEE6] text-xs font-semibold rounded-lg hover:bg-[#F6F9FB] cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> Bill
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenInvoice(ord, 'label')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#D2DEE6] text-xs font-semibold rounded-lg hover:bg-[#F6F9FB] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Label
                  </button>
                </div>
              </div>

              {orderLogs.length > 0 && (
                <div className="pt-2 border-t border-[#EBF1F5] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3E5360]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-[#0F1F28] uppercase tracking-wider">
                      Recent Alerts:
                    </span>
                    {orderLogs.map((log) => (
                      <span key={log.id} className="inline-flex items-center gap-1.5">
                        <span className="uppercase font-semibold">{log.channel}</span>
                        <span>({log.newStatus})</span>
                        <span>
                          ·{' '}
                          {log.status === 'sent'
                            ? 'Sent'
                            : log.status === 'failed'
                            ? 'Failed'
                            : 'Draft Ready'}
                        </span>
                        {log.actionUrl && (
                          <a
                            href={log.actionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#0D3B49] underline hover:text-[#C97A16]"
                          >
                            Dispatch
                          </a>
                        )}
                      </span>
                    ))}
                  </div>
                  <span className="text-[#647987]">
                    {new Date(orderLogs[0].createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==================== CATEGORIES SECTION ====================
export function AdminCategoriesSection({
  categories,
  onReload,
  notify,
}: {
  categories: Category[];
  onReload: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [editing, setEditing] = useState<Partial<Category> | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name) return;
    try {
      if (editing.id) {
        await api.adminUpdateCategory(editing.id, editing);
        notify('Category updated');
      } else {
        await api.adminCreateCategory(editing);
        notify('Category created');
      }
      setEditing(null);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
          Categories ({categories.length})
        </h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              description: '',
              imageUrl: '/src/assets/images/cat_herbs_1795009092952.jpg',
              sortOrder: categories.length + 1,
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Category Name"
              value={editing.name || ''}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={editing.imageUrl || ''}
              onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
              className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={editing.sortOrder ?? 1}
              onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
              className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <input
            type="text"
            placeholder="Category Description"
            value={editing.description || ''}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              Save Category
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 border border-[#D2DEE6] text-xs font-semibold rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white border border-[#D2DEE6] rounded-xl overflow-hidden">
            <img src={cat.imageUrl} alt={cat.name} className="w-full aspect-[4/3] object-cover" />
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-[#0F1F28]">{cat.name}</h3>
                <span className="text-xs font-mono text-[#647987]">#{cat.sortOrder}</span>
              </div>
              <p className="text-xs text-[#3E5360] line-clamp-2">{cat.description}</p>
              <div className="flex items-center justify-between pt-2 border-t border-[#EBF1F5]">
                <button
                  type="button"
                  onClick={() => setEditing(cat)}
                  className="text-xs font-semibold text-[#0D3B49] hover:underline cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await api.adminDeleteCategory(cat.id);
                      notify('Category deleted');
                      await onReload();
                    } catch (err) {
                      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
                    }
                  }}
                  className="text-xs text-red-700 hover:underline cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== COUPONS & BANNERS SECTION ====================
export function AdminMarketingSection({
  coupons,
  banners,
  reviews,
  onReload,
  notify,
}: {
  coupons: Coupon[];
  banners: Banner[];
  reviews: Review[];
  onReload: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'percent',
    discountValue: 15,
    minOrderAmount: 999,
    maxDiscount: 500,
    usageLimit: 500,
    expiresAt: '2027-12-31',
  });

  const [editingBanner, setEditingBanner] = useState<Partial<Banner> | null>(null);

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingBanner) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.adminUploadImage(file.name, String(reader.result));
        setEditingBanner({ ...editingBanner, imageUrl: res.url });
        notify('Banner image uploaded');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Upload failed', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBannerVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingBanner) return;
    if (file.size > 45 * 1024 * 1024) {
      notify('Banner video must be under 45 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.adminUploadMedia(file.name, String(reader.result));
        setEditingBanner({ ...editingBanner, videoUrl: res.url });
        notify('Banner video uploaded cleanly');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Banner video upload failed', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-10">
      {/* Banners */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
            Homepage Banners ({banners.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setEditingBanner({
                title: '',
                subtitle: '',
                ctaText: 'Shop Now',
                ctaLink: '/shop',
                imageUrl: '/src/assets/images/hero_kashmir_saffron_1795009089993.jpg',
                videoUrl: '',
                placement: 'hero',
                isActive: true,
                sortOrder: banners.length + 1,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Banner
          </button>
        </div>

        {editingBanner && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (editingBanner.id) {
                await api.adminUpdateBanner(editingBanner.id, editingBanner);
                notify('Banner updated');
              } else {
                await api.adminCreateBanner(editingBanner);
                notify('Banner created');
              }
              setEditingBanner(null);
              await onReload();
            }}
            className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Headline Title"
                value={editingBanner.title || ''}
                onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
              <select
                value={editingBanner.placement || 'hero'}
                onChange={(e) =>
                  setEditingBanner({
                    ...editingBanner,
                    placement: e.target.value as Banner['placement'],
                  })
                }
                className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              >
                <option value="hero">Homepage Hero</option>
                <option value="offer">Special Offer Section</option>
                <option value="promo">Promo</option>
              </select>
              <input
                type="text"
                placeholder="CTA Button Text"
                value={editingBanner.ctaText || ''}
                onChange={(e) => setEditingBanner({ ...editingBanner, ctaText: e.target.value })}
                className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
              <input
                type="text"
                placeholder="CTA Link (/shop)"
                value={editingBanner.ctaLink || ''}
                onChange={(e) => setEditingBanner({ ...editingBanner, ctaLink: e.target.value })}
                className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
            </div>
            <input
              type="text"
              placeholder="Subtitle"
              value={editingBanner.subtitle || ''}
              onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Image URL (Fallback / Poster)"
                value={editingBanner.imageUrl || ''}
                onChange={(e) => setEditingBanner({ ...editingBanner, imageUrl: e.target.value })}
                className="flex-1 px-3 py-2 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#EBF1F5] border border-[#D2DEE6] rounded-lg text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload Image
                <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="Optional Hero Video URL (MP4 / WebM / MOV)"
                value={editingBanner.videoUrl || ''}
                onChange={(e) => setEditingBanner({ ...editingBanner, videoUrl: e.target.value })}
                className="flex-1 px-3 py-2 text-xs font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0D3B49] text-white rounded-lg text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload Banner Video
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={handleBannerVideoUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Save Banner
              </button>
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="px-4 py-2 border border-[#D2DEE6] text-xs font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.map((b) => (
            <div key={b.id} className="bg-white border border-[#D2DEE6] rounded-xl overflow-hidden flex">
              <img src={b.imageUrl} alt={b.title} className="w-32 object-cover shrink-0" />
              <div className="p-4 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono uppercase text-[#C97A16]">{b.placement}</span>
                  {b.videoUrl && (
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-[#EBF1F5] text-[#0D3B49]">
                      Video Active
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-sm text-[#0F1F28]">{b.title}</h3>
                <p className="text-xs text-[#3E5360] line-clamp-2">{b.subtitle}</p>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingBanner(b)}
                    className="text-xs font-semibold text-[#0D3B49] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminDeleteBanner(b.id);
                      notify('Banner deleted');
                      await onReload();
                    }}
                    className="text-xs text-red-700 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Coupons */}
      <section className="space-y-4">
        <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">Discount Coupons</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await api.adminCreateCoupon(newCoupon);
            notify('Coupon created');
            setNewCoupon({ ...newCoupon, code: '' });
            await onReload();
          }}
          className="bg-white border border-[#D2DEE6] rounded-xl p-4 grid grid-cols-2 sm:grid-cols-6 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-semibold text-[#647987] mb-1">Code</label>
            <input
              type="text"
              required
              placeholder="FESTIVE15"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#647987] mb-1">Type</label>
            <select
              value={newCoupon.discountType}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (₹)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#647987] mb-1">Value</label>
            <input
              type="number"
              required
              value={newCoupon.discountValue}
              onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })}
              className="w-full px-3 py-2 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#647987] mb-1">Min Order</label>
            <input
              type="number"
              value={newCoupon.minOrderAmount}
              onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: Number(e.target.value) })}
              className="w-full px-3 py-2 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#647987] mb-1">Expires</label>
            <input
              type="date"
              value={newCoupon.expiresAt}
              onChange={(e) => setNewCoupon({ ...newCoupon, expiresAt: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="py-2 px-4 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            Add Coupon
          </button>
        </form>

        <div className="bg-white border border-[#D2DEE6] rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F6F9FB] border-b border-[#D2DEE6] text-[#647987] uppercase">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Min Spend</th>
                <th className="py-3 px-4">Used</th>
                <th className="py-3 px-4">Expires</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF1F5]">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-mono font-bold text-[#0F1F28]">{c.code}</td>
                  <td className="py-3 px-4 tabular-nums">
                    {c.discountType === 'percent' ? `${c.discountValue}%` : formatINR(c.discountValue)}
                  </td>
                  <td className="py-3 px-4 tabular-nums">{formatINR(c.minOrderAmount)}</td>
                  <td className="py-3 px-4 tabular-nums">
                    {c.usedCount} / {c.usageLimit}
                  </td>
                  <td className="py-3 px-4">{c.expiresAt}</td>
                  <td className="py-3 px-4 text-right space-x-3">
                    <button
                      type="button"
                      onClick={async () => {
                        await api.adminDeleteCoupon(c.id);
                        notify('Coupon deleted');
                        await onReload();
                      }}
                      className="text-red-700 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reviews */}
      <section className="space-y-4">
        <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
          Customer Reviews ({reviews.length})
        </h2>
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="bg-white border border-[#D2DEE6] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
            >
              <div>
                <p className="font-semibold text-[#0F1F28]">
                  {r.title} · <span className="text-[#C97A16]">{r.rating}★</span>
                </p>
                <p className="text-[#3E5360] mt-0.5">{r.comment}</p>
                <p className="text-[#647987] mt-1">
                  {r.customerName} · {r.productName}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    await api.adminToggleReview(r.id, !r.isApproved);
                    notify(r.isApproved ? 'Review hidden' : 'Review approved');
                    await onReload();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#D2DEE6] font-semibold cursor-pointer"
                >
                  {r.isApproved ? 'Approved (Hide)' : 'Hidden (Approve)'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await api.adminDeleteReview(r.id);
                    await onReload();
                  }}
                  className="text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ==================== ENQUIRIES & ABANDONED CARTS ====================
export function AdminEnquiriesSection({
  wholesale,
  contact,
  newsletter,
  abandonedCarts,
  customers,
  onReload,
  notify,
}: {
  wholesale: WholesaleEnquiry[];
  contact: ContactEnquiry[];
  newsletter: { id: string; email: string; created_at: string }[];
  abandonedCarts: {
    id: string;
    sessionId: string;
    customerEmail: string;
    customerPhone: string;
    items: { name: string; quantity: number; price: number }[];
    subtotal: number;
    recovered: boolean;
    updatedAt: string;
  }[];
  customers: (User & { orderCount: number; totalSpent: number })[];
  onReload: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  return (
    <div className="space-y-10">
      {/* Wholesale Enquiries */}
      <section className="space-y-4">
        <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
          B2B Wholesale Enquiries ({wholesale.length})
        </h2>
        <div className="space-y-3">
          {wholesale.map((w) => (
            <div key={w.id} className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-2 text-xs">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <span className="uppercase font-mono text-[#C97A16] font-semibold">
                    {w.enquiryType.replace('_', ' ')}
                  </span>
                  <h3 className="text-sm font-bold text-[#0F1F28] mt-0.5">
                    {w.businessName} — {w.contactName}
                  </h3>
                  <p className="text-[#3E5360]">
                    {w.email} · {w.phone}
                  </p>
                </div>
                <select
                  value={w.status}
                  onChange={async (e) => {
                    await api.adminUpdateWholesale(w.id, e.target.value, w.adminNotes);
                    notify('Wholesale status updated');
                    await onReload();
                  }}
                  className="px-3 py-1.5 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg font-semibold h-fit"
                >
                  <option value="new">New</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="quoted">Quoted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <p className="text-[#0F1F28]">
                <strong>Products:</strong> {w.requiredProducts} · <strong>Qty:</strong>{' '}
                {w.requiredQuantity}
              </p>
              {w.message && <p className="text-[#3E5360]">{w.message}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Abandoned Cart Recovery */}
      <section className="space-y-4">
        <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
          Abandoned Cart Recovery ({abandonedCarts.length})
        </h2>
        {abandonedCarts.length === 0 ? (
          <p className="text-sm text-[#3E5360]">No abandoned carts captured yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {abandonedCarts.map((ac) => (
              <div key={ac.id} className="bg-white border border-[#D2DEE6] rounded-xl p-4 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#0F1F28]">
                    {ac.customerEmail || ac.customerPhone}
                  </span>
                  <span className="font-bold tabular-nums">{formatINR(ac.subtotal)}</span>
                </div>
                <p className="text-[#3E5360]">
                  {ac.items.map((i) => `${i.name} (${i.quantity})`).join(', ')}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[#647987]">
                    {ac.recovered ? 'Recovered' : 'Pending Follow-up'}
                  </span>
                  {ac.customerPhone && !ac.recovered && (
                    <a
                      href={buildWhatsAppLink(
                        ac.customerPhone,
                        `Namaste from Kashmir Ayurveda! You left ${ac.items[0]?.name || 'Himalayan formulations'} in your bag. Use code PAMPORE10 for 10% off.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#0D3B49] font-semibold hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Recover on WhatsApp
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Customers & Contact & Newsletter */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-3">
          <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
            Customers ({customers.length})
          </h3>
          <div className="divide-y divide-[#EBF1F5] text-xs">
            {customers.map((c) => (
              <div key={c.id} className="py-2.5 flex justify-between">
                <div>
                  <p className="font-semibold text-[#0F1F28]">{c.name}</p>
                  <p className="text-[#647987]">
                    {c.email} · Ref: <span className="font-mono">{c.referralCode}</span>
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-bold">{formatINR(c.totalSpent)}</p>
                  <p className="text-[#647987]">{c.orderCount} orders</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#D2DEE6] rounded-xl p-5 space-y-3">
          <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
            Contact Enquiries ({contact.length}) &amp; Newsletter ({newsletter.length})
          </h3>
          <div className="divide-y divide-[#EBF1F5] text-xs">
            {contact.map((ce) => (
              <div key={ce.id} className="py-2.5 space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-[#0F1F28]">
                    {ce.subject} — {ce.name}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.adminUpdateContact(ce.id, 'replied');
                      await onReload();
                    }}
                    className="text-[#0D3B49] font-semibold cursor-pointer"
                  >
                    {ce.status === 'replied' ? 'Replied ✓' : 'Mark Replied'}
                  </button>
                </div>
                <p className="text-[#3E5360]">{ce.message}</p>
              </div>
            ))}
            {newsletter.length > 0 && (
              <div className="pt-3">
                <p className="font-semibold text-[#647987] mb-1">Subscribers</p>
                <p className="text-[#3E5360]">{newsletter.map((n) => n.email).join(', ')}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

// ==================== SHIPPING, BLOG & SETTINGS ====================
export function AdminSettingsAndShippingSection({
  settings,
  pincodes,
  blogs,
  user,
  onReload,
  notify,
}: {
  settings: SiteSettings;
  pincodes: PincodeRule[];
  blogs: BlogPost[];
  user: User;
  onReload: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [newPin, setNewPin] = useState<PincodeRule>({
    pincodePrefix: '',
    regionName: '',
    serviceable: true,
    codAvailable: true,
    estimatedDays: '3–5 Business Days',
    shippingCharge: 79,
  });
  const [newBlog, setNewBlog] = useState({ title: '', excerpt: '', content: '', author: '' });
  const [adminProfile, setAdminProfile] = useState({
    name: user.name,
    phone: user.phone,
    currentPassword: '',
    newPassword: '',
  });

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.adminSaveSettings(form);
    notify('Website, SEO & Shipping settings saved');
    await onReload();
  };

  return (
    <div className="space-y-10">
      {/* Website, Homepage Content, Shipping & SEO Settings */}
      <form onSubmit={handleSaveSettings} className="bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-[#D2DEE6] pb-4">
          <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
            Website, Homepage, Shipping &amp; SEO Settings
          </h2>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            <Check className="w-4 h-4" /> Save All Settings
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Brand Name</label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Support Email</label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">GSTIN</label>
            <input
              type="text"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Default Shipping Charge (₹)</label>
            <input
              type="number"
              value={form.defaultShippingCharge}
              onChange={(e) => setForm({ ...form, defaultShippingCharge: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Free Shipping Threshold (₹)</label>
            <input
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Default Shipping Partner</label>
            <input
              type="text"
              value={form.defaultShippingPartner}
              onChange={(e) => setForm({ ...form, defaultShippingPartner: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">GST Rate (%)</label>
            <input
              type="number"
              value={form.gstRatePercent}
              onChange={(e) => setForm({ ...form, gstRatePercent: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Instagram Handle</label>
            <input
              type="text"
              value={form.instagramHandle}
              onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
        </div>

        <div className="space-y-3 text-xs border-t border-[#D2DEE6] pt-4">
          <p className="font-semibold uppercase tracking-wider text-[#0F1F28]">
            Homepage Story &amp; Announcement Bar
          </p>
          <input
            type="text"
            placeholder="Announcement Bar Text"
            value={form.announcementText}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
          />
          <input
            type="text"
            placeholder="Story Title"
            value={form.storyTitle}
            onChange={(e) => setForm({ ...form, storyTitle: e.target.value })}
            className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
          />
          <textarea
            rows={3}
            placeholder="Story Body"
            value={form.storyBody}
            onChange={(e) => setForm({ ...form, storyBody: e.target.value })}
            className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-t border-[#D2DEE6] pt-4">
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Default SEO Title</label>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">
              Google Search Console Verification Meta
            </label>
            <input
              type="text"
              value={form.googleSearchConsoleTag}
              onChange={(e) => setForm({ ...form, googleSearchConsoleTag: e.target.value })}
              placeholder="Verification token"
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Google Analytics ID</label>
            <input
              type="text"
              value={form.googleAnalyticsId}
              onChange={(e) => setForm({ ...form, googleAnalyticsId: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Meta Pixel ID</label>
            <input
              type="text"
              value={form.metaPixelId}
              onChange={(e) => setForm({ ...form, metaPixelId: e.target.value })}
              placeholder="1234567890"
              className="w-full px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
        </div>
      </form>

      {/* Pincode Serviceability Rules */}
      <div className="bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-4">
        <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
          Shipping Zones &amp; Pincode Prefix Rules
        </h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await api.adminSavePincode(newPin);
            notify('Pincode zone saved');
            setNewPin({ ...newPin, pincodePrefix: '', regionName: '' });
            await onReload();
          }}
          className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs"
        >
          <input
            type="text"
            maxLength={2}
            required
            placeholder="2-digit prefix (e.g. 19)"
            value={newPin.pincodePrefix}
            onChange={(e) => setNewPin({ ...newPin, pincodePrefix: e.target.value })}
            className="px-3 py-2 font-mono bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
          />
          <input
            type="text"
            required
            placeholder="Region Name"
            value={newPin.regionName}
            onChange={(e) => setNewPin({ ...newPin, regionName: e.target.value })}
            className="px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
          />
          <input
            type="text"
            placeholder="Est. Days"
            value={newPin.estimatedDays}
            onChange={(e) => setNewPin({ ...newPin, estimatedDays: e.target.value })}
            className="px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
          />
          <input
            type="number"
            placeholder="Shipping ₹"
            value={newPin.shippingCharge}
            onChange={(e) => setNewPin({ ...newPin, shippingCharge: Number(e.target.value) })}
            className="px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#0D3B49] text-white font-semibold rounded-lg cursor-pointer"
          >
            Save Zone
          </button>
        </form>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {pincodes.map((p) => (
            <div key={p.pincodePrefix} className="p-3 rounded-lg bg-[#F6F9FB] border border-[#D2DEE6] flex justify-between">
              <div>
                <p className="font-mono font-bold text-[#0F1F28]">{p.pincodePrefix}xxxx</p>
                <p className="text-[#3E5360]">{p.regionName}</p>
                <p className="text-[#647987]">
                  {p.estimatedDays} · {formatINR(p.shippingCharge)}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await api.adminDeletePincode(p.pincodePrefix);
                  await onReload();
                }}
                className="text-red-700 self-start cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Blog & Admin Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-4">
          <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
            Journal / Blog Posts ({blogs.length})
          </h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.adminCreateBlog(newBlog);
              notify('Article published');
              setNewBlog({ title: '', excerpt: '', content: '', author: '' });
              await onReload();
            }}
            className="space-y-2.5 text-xs"
          >
            <input
              type="text"
              required
              placeholder="Article Title"
              value={newBlog.title}
              onChange={(e) => setNewBlog({ ...newBlog, title: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <input
              type="text"
              required
              placeholder="Short Excerpt"
              value={newBlog.excerpt}
              onChange={(e) => setNewBlog({ ...newBlog, excerpt: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <textarea
              rows={3}
              required
              placeholder="Article Body"
              value={newBlog.content}
              onChange={(e) => setNewBlog({ ...newBlog, content: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#0D3B49] text-white font-semibold rounded-lg cursor-pointer"
            >
              Publish Article
            </button>
          </form>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api.updateProfile({
                name: adminProfile.name,
                phone: adminProfile.phone,
                currentPassword: adminProfile.currentPassword || undefined,
                newPassword: adminProfile.newPassword || undefined,
              });
              notify('Admin profile & password updated');
              setAdminProfile({ ...adminProfile, currentPassword: '', newPassword: '' });
            } catch (err) {
              notify(err instanceof Error ? err.message : 'Update failed', 'error');
            }
          }}
          className="bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-3 text-xs"
        >
          <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
            Admin Profile &amp; Password
          </h3>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Admin Name</label>
            <input
              type="text"
              value={adminProfile.name}
              onChange={(e) => setAdminProfile({ ...adminProfile, name: e.target.value })}
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">Current Password</label>
            <input
              type="password"
              value={adminProfile.currentPassword}
              onChange={(e) =>
                setAdminProfile({ ...adminProfile, currentPassword: e.target.value })
              }
              placeholder="Required only when changing password"
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#3E5360] mb-1">New Password</label>
            <input
              type="password"
              value={adminProfile.newPassword}
              onChange={(e) => setAdminProfile({ ...adminProfile, newPassword: e.target.value })}
              placeholder="Min 6 characters"
              className="w-full px-3 py-2 bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-[#0D3B49] text-white font-semibold rounded-lg cursor-pointer"
          >
            Update Admin Profile
          </button>
        </form>
      </div>
    </div>
  );
}

