import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react';
import { api, buildWhatsAppLink, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import {
  downloadGstInvoiceHtml,
  InvoiceModal,
  PrintableInvoiceDocument,
  resolveOrderInvoiceMeta,
} from '../components/InvoiceAndLabel';
import { IndiaDeliveryMap } from '../components/IndiaDeliveryMap';
import { ChinarGlyph, PinjrakariCorner } from '../components/KashmirMotifs';
import type { Order, OrderTrackingInfo } from '../types';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const { settings } = useStore();
  const [order, setOrder] = useState<Order | null>(
    (location.state as { order?: Order } | null)?.order || null
  );
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  useEffect(() => {
    if (!order && orderNumber) {
      api
        .trackOrder(orderNumber)
        .then((res) => setOrder(res.order))
        .catch(() => {});
    }
  }, [order, orderNumber]);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-[#3E5360]">Loading order confirmation &amp; GST invoice...</p>
      </div>
    );
  }

  const invoiceMeta = resolveOrderInvoiceMeta(order, settings.gstRatePercent);
  const whatsappSummary = `Namaste Kashmir Ayurveda! I just placed order ${order.orderNumber} (Invoice: ${invoiceMeta.invoiceNumber}) for ${formatINR(order.totalAmount)}. Name: ${order.customerName}. Please share dispatch updates.`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Order Success Summary Card */}
      <div className="relative bg-[#FFFFFF] border border-[#D2DEE6] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm overflow-hidden no-print">
        <PinjrakariCorner position="top-right" className="w-8 h-8 text-[#C97A16]/35 absolute top-2 right-2" />

        <div className="flex items-start gap-4 pb-6 border-b border-[#D2DEE6]">
          <div className="w-11 h-11 rounded-full bg-[#0D3B49] text-[#E6AA3A] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A8253A] flex items-center gap-1.5">
              <ChinarGlyph className="w-3.5 h-3.5 text-[#A8253A]" />
              Order Confirmed · GST Invoice Auto-Generated
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F1F28] mt-0.5">
              Thank you, {order.customerName}
            </h1>
            <p className="text-sm text-[#3E5360] mt-1">
              Order <span className="font-mono font-semibold text-[#0F1F28]">{order.orderNumber}</span>{' '}
              (Invoice <span className="font-mono font-semibold text-[#0D3B49]">{invoiceMeta.invoiceNumber}</span>)
              is now queued at our Gundbal, Pampore dispatch facility.
            </p>
          </div>
        </div>

        {/* Auto-Invoice Confirmation Strip */}
        <div className="bg-[#EBF1F5]/70 border border-[#C97A16]/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-[#C97A16] shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-semibold text-[#0D3B49]">
                Automatic GST Invoice Issued ({invoiceMeta.invoiceNumber})
              </p>
              <p className="text-[#3E5360] mt-0.5">
                Generated automatically on purchase with HSN breakdown &amp; GSTIN{' '}
                <span className="font-mono">{settings.gstin}</span>. Print or download below anytime.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadGstInvoiceHtml(order, settings)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0D3B49] text-[#F6F9FB] text-xs font-semibold rounded-lg hover:bg-[#155464] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#E6AA3A]" />
              Download Invoice
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFFFFF] border border-[#D2DEE6] text-[#0F1F28] text-xs font-semibold rounded-lg hover:bg-[#EBF1F5] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#647987]">Delivery Address</p>
            <p className="font-medium text-[#0F1F28] mt-1">{order.shippingAddress.fullName}</p>
            <p className="text-[#3E5360] text-xs mt-0.5">
              {order.shippingAddress.line1}, {order.shippingAddress.city},{' '}
              {order.shippingAddress.state} – {order.shippingAddress.pincode}
            </p>
            <p className="text-[#3E5360] text-xs mt-0.5">Phone: {order.customerPhone}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#647987]">Payment &amp; Totals</p>
            <p className="text-xs text-[#3E5360] mt-1">
              Method: <span className="font-semibold text-[#0F1F28]">{order.paymentMethod.toUpperCase()}</span>
            </p>
            <p className="text-xs text-[#3E5360]">
              Status: <span className="font-semibold text-[#0F1F28]">{order.paymentStatus}</span>
            </p>
            <p className="text-base font-bold text-[#0D3B49] mt-1 tabular-nums">
              Total Paid / Payable: {formatINR(order.totalAmount)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-4 border-t border-[#D2DEE6]">
          <button
            type="button"
            onClick={() => setShowInvoiceModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg hover:bg-[#155464] cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#E6AA3A]" />
            Open Fullscreen Invoice View
          </button>
          <a
            href={buildWhatsAppLink(settings.whatsappNumber, whatsappSummary)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#0D3B49] text-[#0D3B49] text-xs font-semibold rounded-lg hover:bg-[#EBF1F5]"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Order Updates
          </a>
          <Link
            to={`/track-order?order=${order.orderNumber}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#D2DEE6] text-[#0F1F28] text-xs font-semibold rounded-lg hover:bg-[#EBF1F5]"
          >
            <Truck className="w-4 h-4" />
            Track Shipment
          </Link>
        </div>
      </div>

      {/* Auto-Generated Official GST Invoice Section (Displayed Automatically on Every Purchase) */}
      <section aria-label="Auto-Generated Tax Invoice" className="space-y-3">
        <div className="flex items-center justify-between px-1 no-print">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1D4456] flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-[#A8253A]" />
            Official Purchase Tax Invoice · {invoiceMeta.invoiceNumber}
          </p>
          <span className="text-[11px] font-mono text-[#647987]">
            Auto-generated on {new Date(invoiceMeta.invoiceGeneratedAt).toLocaleDateString('en-IN')}
          </span>
        </div>

        <PrintableInvoiceDocument order={order} settings={settings} />
      </section>

      {showInvoiceModal && (
        <InvoiceModal
          order={order}
          settings={settings}
          mode="invoice"
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
}

const STEPS = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];

const SAMPLE_ORDER_IDS = [
  { id: 'KA-2026-1001', label: 'Delivered' },
  { id: 'KA-2026-1002', label: 'In Transit' },
  { id: 'KA-2026-1003', label: 'Confirmed' },
];

export function TrackOrderPage() {
  const { settings, notify } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('order') || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [tracking, setTracking] = useState<OrderTrackingInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showInvoice, setShowInvoice] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [returnReason, setReturnReason] = useState('');

  const lookup = useCallback(
    async (orderNum: string, silent = false) => {
      const cleaned = orderNum.trim().toUpperCase();
      if (!cleaned) return;
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorMsg('');
      try {
        const res = await api.trackOrder(cleaned);
        setOrder(res.order);
        setTracking(res.tracking || null);
      } catch (err) {
        if (!silent) {
          setOrder(null);
          setTracking(null);
          setErrorMsg(err instanceof Error ? err.message : 'Order not found');
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  const orderQueryParam = searchParams.get('order') || '';

  useEffect(() => {
    if (orderQueryParam) {
      setQuery(orderQueryParam);
      lookup(orderQueryParam);
    }
  }, [lookup, orderQueryParam]);

  const activeOrderNumber = order?.orderNumber || '';
  const activeOrderStatus = order?.orderStatus || '';

  // Real-time background sync every 15 seconds while viewing an active order
  useEffect(() => {
    if (!activeOrderNumber || !autoRefresh) return;
    if (['delivered', 'cancelled', 'refunded'].includes(activeOrderStatus)) return;

    const timer = window.setInterval(() => {
      lookup(activeOrderNumber, true);
    }, 15000);

    return () => window.clearInterval(timer);
  }, [activeOrderNumber, activeOrderStatus, autoRefresh, lookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) return;
    setSearchParams({ order: cleaned });
    lookup(cleaned);
  };

  const handleSelectSample = (sampleId: string) => {
    setQuery(sampleId);
    setSearchParams({ order: sampleId });
    lookup(sampleId);
  };

  const handleCopyAwb = (awb: string) => {
    navigator.clipboard?.writeText(awb).then(
      () => notify(`Copied tracking number ${awb}`),
      () => notify('Could not copy tracking number', 'error')
    );
  };

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    try {
      const res = await api.requestReturn(order.orderNumber, {
        reason: returnReason,
        email: order.customerEmail,
      });
      setOrder(res.order);
      setReturnOpen(false);
      setReturnReason('');
      notify('Return & refund request submitted. Our team will contact you within 24 hours.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Return request failed', 'error');
    }
  };

  const currentStepIdx = order ? STEPS.indexOf(order.orderStatus) : -1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-4xl mx-auto">
      <div className="text-center max-w-xl mx-auto mb-10">
        <div className="flex justify-center mb-4">
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
            alt="Kashmir Ayurveda"
            className="h-12 w-auto object-contain mix-blend-multiply"
          />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C97A16]">
          Real-Time Shipment Concierge
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#0F1F28] mt-1">
          Track Your Order
        </h1>
        <p className="text-sm text-[#3E5360] mt-2">
          Enter your Kashmir Ayurveda order number to inspect live dispatch checkpoints, courier AWB, or request a return.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#647987] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Order Number (e.g. KA-2026-1002)"
              className="w-full pl-10 pr-4 py-3 text-sm font-mono uppercase bg-white border border-[#D2DEE6] rounded-lg focus:outline-none focus:border-[#0D3B49]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-[#0D3B49] text-white text-sm font-semibold rounded-lg hover:bg-[#155464] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? 'Tracking...' : 'Track'}
          </button>
        </form>

        {/* Quick Demo Order IDs */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-[#3E5360]">
          <span>Sample orders:</span>
          {SAMPLE_ORDER_IDS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSelectSample(sample.id)}
              className={`font-mono px-2.5 py-1 rounded border transition-colors cursor-pointer ${
                order?.orderNumber === sample.id
                  ? 'bg-[#0D3B49] text-[#F6F9FB] border-[#0D3B49]'
                  : 'bg-white text-[#0F1F28] border-[#D2DEE6] hover:border-[#0D3B49]'
              }`}
            >
              {sample.id} ({sample.label})
            </button>
          ))}
        </div>

        {errorMsg && (
          <p role="alert" className="text-xs text-red-700 mt-3 font-medium">
            {errorMsg}
          </p>
        )}
      </div>

      {order && (
        <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl p-6 sm:p-8 space-y-6 shadow-sm">
          {/* Header Summary + Real-Time Sync Controls */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D2DEE6] pb-5">
            <div>
              <p className="text-xs text-[#647987]">Order &amp; Tax Invoice Reference</p>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h2 className="font-mono text-xl font-bold text-[#0F1F28]">{order.orderNumber}</h2>
                <span className="font-mono text-xs text-[#0D3B49] bg-[#EBF1F5] border border-[#D2DEE6] px-2 py-0.5 rounded">
                  {resolveOrderInvoiceMeta(order, settings.gstRatePercent).invoiceNumber}
                </span>
              </div>
              <p className="text-xs text-[#3E5360] mt-1">
                Placed on{' '}
                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}{' '}
                · {tracking?.courierPartner || order.shippingPartner || settings.defaultShippingPartner}
              </p>
              {(tracking?.trackingNumber || order.trackingNumber) && (
                <div className="mt-1.5 flex items-center gap-2 text-xs text-[#0F1F28]">
                  <span className="font-mono">
                    AWB: {tracking?.trackingNumber || order.trackingNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyAwb(tracking?.trackingNumber || order.trackingNumber || '')
                    }
                    aria-label="Copy AWB number"
                    className="inline-flex items-center gap-1 text-[#C97A16] hover:underline cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                </div>
              )}
            </div>

            <div className="text-right space-y-2">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded bg-[#EBF1F5] text-[#0D3B49]">
                  {order.orderStatus.replace('_', ' ')}
                </span>
                <p className="text-sm font-bold text-[#0F1F28] mt-2 tabular-nums">
                  {formatINR(order.totalAmount)}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAutoRefresh((prev) => !prev)}
                  className="text-[11px] font-medium text-[#3E5360] hover:text-[#0D3B49] cursor-pointer"
                >
                  Auto-Sync: {autoRefresh ? 'On' : 'Off'}
                </button>
                <span className="text-[#D2DEE6]">|</span>
                <button
                  type="button"
                  onClick={() => lookup(order.orderNumber, true)}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D3B49] hover:underline cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? 'Syncing...' : 'Refresh'}
                </button>
              </div>
            </div>
          </div>

          {/* Live Location & ETA Strip */}
          {tracking && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F6F9FB] border border-[#D2DEE6] text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C97A16] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#647987] uppercase tracking-wider text-[10px] font-semibold">
                    Current Hub
                  </p>
                  <p className="font-semibold text-[#0F1F28] mt-0.5">{tracking.currentLocation}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#0D3B49] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#647987] uppercase tracking-wider text-[10px] font-semibold">
                    Estimated Delivery
                  </p>
                  <p className="font-semibold text-[#0F1F28] mt-0.5">{tracking.estimatedDelivery}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#3E5360] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#647987] uppercase tracking-wider text-[10px] font-semibold">
                    Last Synced
                  </p>
                  <p className="font-mono font-medium text-[#0F1F28] mt-0.5 tabular-nums">
                    {new Date(tracking.lastSyncedAt).toLocaleTimeString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 5-Step Progress Indicator */}
          {currentStepIdx >= 0 && (
            <div className="grid grid-cols-5 gap-2 py-2">
              {STEPS.map((st, idx) => (
                <div key={st} className="text-center">
                  <div
                    className={`h-2 rounded-full mb-2 transition-colors ${
                      idx <= currentStepIdx ? 'bg-[#0D3B49]' : 'bg-[#D2DEE6]'
                    }`}
                  />
                  <span
                    className={`text-[11px] font-semibold capitalize ${
                      idx <= currentStepIdx ? 'text-[#0F1F28]' : 'text-[#647987]'
                    }`}
                  >
                    {st}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Live Checkpoint Timeline */}
          {tracking?.checkpoints && (
            <div className="pt-2 border-t border-[#D2DEE6]">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647987] mb-4">
                Dispatch &amp; Transit Milestones
              </h3>
              <ol className="space-y-4">
                {tracking.checkpoints.map((cp) => (
                  <li key={cp.id} className="flex items-start gap-3.5 text-sm">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                        cp.completed
                          ? 'bg-[#0D3B49] border-[#0D3B49] text-[#F6F9FB]'
                          : 'bg-[#F6F9FB] border-[#D2DEE6] text-[#647987]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p
                          className={`font-semibold ${
                            cp.completed ? 'text-[#0F1F28]' : 'text-[#647987]'
                          }`}
                        >
                          {cp.title}
                        </p>
                        <time className="text-xs font-mono text-[#647987] tabular-nums">
                          {cp.completed
                            ? new Date(cp.timestamp).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Pending'}
                        </time>
                      </div>
                      <p className="text-xs text-[#3E5360] mt-0.5">{cp.location}</p>
                      <p className="text-xs text-[#647987] mt-0.5">{cp.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Line Items */}
          <div className="divide-y divide-[#EBF1F5] border-t border-[#D2DEE6]">
            {order.items.map((it) => (
              <div key={it.sku} className="py-3 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <Package className="w-4 h-4 text-[#647987]" />
                  <div>
                    <p className="font-medium text-[#0F1F28]">{it.name}</p>
                    <p className="text-xs text-[#647987]">
                      {it.variantLabel} × {it.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold tabular-nums">{formatINR(it.price * it.quantity)}</span>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-[#D2DEE6]">
            <button
              type="button"
              onClick={() => setShowInvoice(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg hover:bg-[#155464] cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#E6AA3A]" /> View GST Invoice
            </button>
            <button
              type="button"
              onClick={() => downloadGstInvoiceHtml(order, settings)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#C97A16] text-[#0F1F28] text-xs font-bold rounded-lg hover:bg-[#E6AA3A] cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Invoice
            </button>

            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                `Namaste Kashmir Ayurveda, I need an update on order ${order.orderNumber}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#D2DEE6] text-[#0F1F28] text-xs font-semibold rounded-lg hover:bg-[#F6F9FB]"
            >
              <MessageCircle className="w-4 h-4 text-[#C97A16]" /> WhatsApp Support
            </a>

            {order.orderStatus !== 'cancelled' &&
              order.orderStatus !== 'return_requested' &&
              order.orderStatus !== 'refunded' && (
                <button
                  type="button"
                  onClick={() => setReturnOpen(!returnOpen)}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-[#D2DEE6] text-[#0F1F28] text-xs font-semibold rounded-lg hover:bg-[#F6F9FB] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Request Return / Refund
                </button>
              )}
          </div>

          {returnOpen && (
            <form onSubmit={handleReturnSubmit} className="p-4 bg-[#F6F9FB] rounded-xl border border-[#D2DEE6] space-y-3">
              <p className="text-xs font-semibold text-[#0F1F28]">Return &amp; Refund Request</p>
              <textarea
                rows={3}
                required
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Please describe the reason for return or refund..."
                className="w-full px-3 py-2 text-sm bg-white border border-[#D2DEE6] rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Submit Return Request
              </button>
            </form>
          )}
        </div>
      )}

      {showInvoice && order && (
        <InvoiceModal
          order={order}
          settings={settings}
          mode="invoice"
          onClose={() => setShowInvoice(false)}
        />
      )}
      </div>

      <div className="mt-16 pt-12 border-t border-[#D2DEE6]">
        <IndiaDeliveryMap />
      </div>
    </div>
  );
}
