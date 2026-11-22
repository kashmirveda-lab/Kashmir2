import { Download, Printer, ShieldCheck, X } from 'lucide-react';
import { formatINR } from '../lib/api';
import { ChinarGlyph, KhatambandFrieze } from './KashmirMotifs';
import type { Order, SiteSettings } from '../types';

export interface InvoiceComputedMeta {
  invoiceNumber: string;
  invoiceGeneratedAt: string;
  isIntraState: boolean;
  gstRatePercent: number;
  taxableValue: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
}

export function getItemHsnCode(name: string, sku: string): string {
  const hay = `${name} ${sku}`.toLowerCase();
  if (hay.includes('saffron') || hay.includes('kesar') || hay.includes('mongra')) return '09102010';
  if (hay.includes('honey') || hay.includes('sulai') || hay.includes('acacia')) return '04090000';
  if (hay.includes('walnut') || hay.includes('almond') || hay.includes('mamra') || hay.includes('kagzi')) return '0802';
  if (hay.includes('kahwa') || hay.includes('tea')) return '0902';
  if (hay.includes('oil') || hay.includes('rogan') || hay.includes('facial') || hay.includes('abhyanga')) return '33049990';
  return '21069099';
}

export function resolveOrderInvoiceMeta(order: Order, gstRatePercent = 12): InvoiceComputedMeta {
  const invoiceNumber = order.invoiceNumber?.trim() || `INV-${order.orderNumber}`;
  const invoiceGeneratedAt = order.invoiceGeneratedAt || order.createdAt;
  const stateLower = (order.shippingAddress?.state || '').toLowerCase();
  const isIntraState =
    stateLower.includes('jammu') || stateLower.includes('kashmir') || stateLower === 'j&k' || stateLower === 'jk';

  const netBeforeShipping = Math.max(0, Number(order.subtotal || 0) - Number(order.discountAmount || 0));
  const gstAmount = Number(order.gstAmount || 0);
  const taxableValue = Math.max(0, netBeforeShipping - gstAmount);
  const cgstAmount = isIntraState ? Math.round((gstAmount / 2) * 100) / 100 : 0;
  const sgstAmount = isIntraState ? Math.round((gstAmount - cgstAmount) * 100) / 100 : 0;
  const igstAmount = isIntraState ? 0 : gstAmount;

  return {
    invoiceNumber,
    invoiceGeneratedAt,
    isIntraState,
    gstRatePercent: gstRatePercent || 12,
    taxableValue,
    cgstAmount,
    sgstAmount,
    igstAmount,
  };
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadGstInvoiceHtml(order: Order, settings: SiteSettings): void {
  const meta = resolveOrderInvoiceMeta(order, settings.gstRatePercent);
  const formattedDate = new Date(meta.invoiceGeneratedAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const rowsHtml = order.items
    .map(
      (item, idx) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #D2DEE6;">${idx + 1}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #D2DEE6;">
            <strong>${escapeHtml(item.name)}</strong><br/>
            <span style="font-size:11px;color:#3E5360;">${escapeHtml(item.variantLabel)} · SKU: ${escapeHtml(item.sku)}</span>
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #D2DEE6;font-family:monospace;">${getItemHsnCode(item.name, item.sku)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #D2DEE6;text-align:right;">${item.quantity}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #D2DEE6;text-align:right;">₹${Math.round(item.price).toLocaleString('en-IN')}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #D2DEE6;text-align:right;font-weight:600;">₹${Math.round(item.price * item.quantity).toLocaleString('en-IN')}</td>
        </tr>
      `
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Tax Invoice ${escapeHtml(meta.invoiceNumber)} - ${escapeHtml(settings.brandName)}</title>
<style>
  body { font-family: Georgia, "Times New Roman", serif; background:#F6F9FB; color:#0F1F28; margin:0; padding:32px; }
  .sheet { max-width:820px; margin:0 auto; background:#FFFFFF; border:1px solid #D2DEE6; border-top:6px solid #102B38; padding:36px; }
  .row { display:flex; justify-content:space-between; gap:24px; flex-wrap:wrap; }
  .muted { color:#3E5360; font-family:Arial,sans-serif; font-size:12px; }
  table { width:100%; border-collapse:collapse; margin-top:20px; font-family:Arial,sans-serif; font-size:13px; }
  th { text-align:left; font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:#1D4456; border-top:2px solid #102B38; border-bottom:1px solid #D2DEE6; padding:10px 8px; }
  @media print { body { background:#fff; padding:0; } .sheet { border:none; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="row" style="border-bottom:1px solid #D2DEE6;padding-bottom:20px;">
      <div>
        <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#A8253A;font-family:Arial,sans-serif;font-weight:700;">Official Tax Invoice</div>
        <h1 style="margin:6px 0 4px;font-size:28px;color:#0D3B49;">${escapeHtml(settings.brandName)}</h1>
        <div class="muted">${escapeHtml(settings.address)}</div>
        <div class="muted" style="margin-top:4px;font-family:monospace;">GSTIN: ${escapeHtml(settings.gstin)} · Phone: ${escapeHtml(settings.phone)} · Email: ${escapeHtml(settings.supportEmail)}</div>
      </div>
      <div style="text-align:right;font-family:Arial,sans-serif;">
        <div style="font-size:11px;text-transform:uppercase;color:#647987;">Invoice No.</div>
        <div style="font-family:monospace;font-size:16px;font-weight:700;color:#0D3B49;">${escapeHtml(meta.invoiceNumber)}</div>
        <div class="muted" style="margin-top:6px;">Order Ref: <strong>${escapeHtml(order.orderNumber)}</strong></div>
        <div class="muted">Invoice Date: ${escapeHtml(formattedDate)}</div>
        <div class="muted">Payment: ${escapeHtml(order.paymentMethod.toUpperCase())} (${escapeHtml(order.paymentStatus.toUpperCase())})</div>
      </div>
    </div>

    <div class="row" style="margin-top:20px;font-family:Arial,sans-serif;font-size:13px;">
      <div>
        <div style="font-size:11px;text-transform:uppercase;color:#647987;font-weight:700;">Billed & Shipped To</div>
        <div style="font-weight:700;margin-top:4px;">${escapeHtml(order.shippingAddress.fullName)}</div>
        <div class="muted">${escapeHtml(order.shippingAddress.line1)}${order.shippingAddress.line2 ? `, ${escapeHtml(order.shippingAddress.line2)}` : ''}</div>
        <div class="muted">${escapeHtml(order.shippingAddress.city)}, ${escapeHtml(order.shippingAddress.state)} – ${escapeHtml(order.shippingAddress.pincode)}</div>
        <div class="muted" style="margin-top:3px;">Tel: ${escapeHtml(order.shippingAddress.phone)}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;text-transform:uppercase;color:#647987;font-weight:700;">Place of Supply & Dispatch</div>
        <div class="muted" style="margin-top:4px;">Place of Supply: <strong>${escapeHtml(order.shippingAddress.state)}</strong></div>
        <div class="muted">Courier: ${escapeHtml(order.shippingPartner || settings.defaultShippingPartner)}</div>
        <div class="muted" style="font-family:monospace;">AWB: ${escapeHtml(order.trackingNumber || 'Assigned at Dispatch')}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Product & Variant</th>
          <th>HSN</th>
          <th style="text-align:right;">Qty</th>
          <th style="text-align:right;">Rate (Incl. Tax)</th>
          <th style="text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-top:24px;padding-top:16px;border-top:1px solid #D2DEE6;font-family:Arial,sans-serif;">
      <div style="max-width:340px;">
        <div style="font-size:11px;color:#1D4456;font-weight:700;text-transform:uppercase;">Declaration & Authenticity Seal</div>
        <p class="muted" style="line-height:1.5;margin:4px 0 0;">We declare that this invoice shows the actual price of authentic Kashmir Ayurveda goods described and that all particulars are true and correct. Subject to Pulwama / Srinagar, J&K jurisdiction.</p>
      </div>
      <div style="width:270px;font-size:12px;">
        <div class="row" style="margin-bottom:5px;"><span>Taxable Value</span><span>₹${Math.round(meta.taxableValue).toLocaleString('en-IN')}</span></div>
        ${meta.isIntraState
          ? `<div class="row" style="margin-bottom:5px;"><span>CGST (${meta.gstRatePercent / 2}%)</span><span>₹${meta.cgstAmount.toFixed(2)}</span></div>
             <div class="row" style="margin-bottom:5px;"><span>SGST (${meta.gstRatePercent / 2}%)</span><span>₹${meta.sgstAmount.toFixed(2)}</span></div>`
          : `<div class="row" style="margin-bottom:5px;"><span>IGST (${meta.gstRatePercent}%)</span><span>₹${meta.igstAmount.toFixed(2)}</span></div>`}
        ${order.discountAmount > 0 ? `<div class="row" style="margin-bottom:5px;color:#0D3B49;"><span>Promo (${escapeHtml(order.couponCode || '')})</span><span>-₹${Math.round(order.discountAmount).toLocaleString('en-IN')}</span></div>` : ''}
        <div class="row" style="margin-bottom:5px;"><span>Shipping</span><span>${order.shippingCharge === 0 ? 'FREE' : `₹${Math.round(order.shippingCharge).toLocaleString('en-IN')}`}</span></div>
        <div class="row" style="border-top:2px solid #102B38;padding-top:8px;margin-top:8px;font-size:15px;font-weight:700;color:#0D3B49;"><span>Grand Total</span><span>₹${Math.round(order.totalAmount).toLocaleString('en-IN')}</span></div>
      </div>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Kashmir-Ayurveda-Invoice-${meta.invoiceNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PrintableInvoiceDocument({
  order,
  settings,
  compact = false,
}: {
  order: Order;
  settings: SiteSettings;
  compact?: boolean;
}) {
  const meta = resolveOrderInvoiceMeta(order, settings.gstRatePercent);

  return (
    <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl overflow-hidden shadow-sm">
      <KhatambandFrieze tone="light" className="border-b border-[#D2DEE6]" />

      <div className={`${compact ? 'p-5 sm:p-7' : 'p-6 sm:p-8'} space-y-6 text-sm text-[#0F1F28]`}>
        {/* Header Letterhead */}
        <div className="flex flex-wrap justify-between gap-4 pb-5 border-b border-[#D2DEE6]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
                alt={settings.brandName}
                className="h-9 w-auto object-contain mix-blend-multiply"
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A8253A] flex items-center gap-1">
                  <ChinarGlyph className="w-3 h-3 text-[#A8253A]" />
                  Tax Invoice · Original for Recipient
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D3B49] leading-none">
                  {settings.brandName}
                </h2>
              </div>
            </div>
            <p className="text-xs text-[#3E5360] max-w-sm leading-relaxed">{settings.address}</p>
            <p className="text-xs font-mono text-[#0F1F28]">
              GSTIN: <span className="font-semibold">{settings.gstin}</span> · Support: {settings.phone}
            </p>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-[#647987]">
              Auto-Generated GST Invoice
            </p>
            <p className="font-mono font-bold text-base text-[#0D3B49]">{meta.invoiceNumber}</p>
            <p className="text-xs text-[#3E5360]">
              Order Ref: <span className="font-mono font-semibold text-[#0F1F28]">{order.orderNumber}</span>
            </p>
            <p className="text-xs text-[#3E5360]">
              Generated:{' '}
              {new Date(meta.invoiceGeneratedAt).toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            <p className="text-xs font-medium text-[#0F1F28]">
              Payment: {order.paymentMethod.toUpperCase()} ·{' '}
              <span className={order.paymentStatus === 'paid' ? 'text-[#0D3B49] font-bold' : 'text-[#A8253A] font-semibold'}>
                {order.paymentStatus.toUpperCase()}
              </span>
            </p>
          </div>
        </div>

        {/* Billing & Dispatch Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-[#F6F9FB]/80 border border-[#D2DEE6] rounded-lg p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#647987]">
              Billed &amp; Shipped To
            </p>
            <p className="font-semibold text-[#0F1F28] mt-1">{order.shippingAddress.fullName}</p>
            <p className="text-xs text-[#3E5360] mt-0.5 leading-relaxed">
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
            </p>
            <p className="text-xs text-[#3E5360]">
              {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
              <span className="font-mono">{order.shippingAddress.pincode}</span>
            </p>
            <p className="text-xs text-[#3E5360] mt-1">
              Phone: {order.shippingAddress.phone} · {order.customerEmail || order.shippingAddress.email}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#647987]">
              Dispatch &amp; Supply Compliance
            </p>
            <p className="text-xs text-[#0F1F28] mt-1">
              Place of Supply: <span className="font-semibold">{order.shippingAddress.state}</span> (
              {meta.isIntraState ? 'Intra-State CGST + SGST' : 'Inter-State IGST'})
            </p>
            <p className="text-xs text-[#3E5360] mt-0.5">
              Courier: {order.shippingPartner || settings.defaultShippingPartner}
            </p>
            <p className="text-xs font-mono text-[#0F1F28] mt-0.5">
              AWB: {order.trackingNumber || 'Allocated upon Pampore Dispatch'}
            </p>
          </div>
        </div>

        {/* Itemized GST Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="border-y-2 border-[#102B38] bg-[#EBF1F5]/55 text-[11px] uppercase tracking-wider text-[#1D4456]">
                <th className="py-2.5 px-2">Item &amp; Variant</th>
                <th className="py-2.5 px-2 font-mono">HSN</th>
                <th className="py-2.5 px-2 font-mono">SKU</th>
                <th className="py-2.5 px-2 text-right">Qty</th>
                <th className="py-2.5 px-2 text-right">Rate</th>
                <th className="py-2.5 px-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D2DEE6]">
              {order.items.map((item) => (
                <tr key={`${item.sku}-${item.variantLabel}`}>
                  <td className="py-3 px-2">
                    <p className="font-medium text-[#0F1F28]">{item.name}</p>
                    <p className="text-xs text-[#647987]">{item.variantLabel}</p>
                  </td>
                  <td className="py-3 px-2 font-mono text-xs text-[#3E5360]">
                    {getItemHsnCode(item.name, item.sku)}
                  </td>
                  <td className="py-3 px-2 font-mono text-xs text-[#3E5360]">{item.sku}</td>
                  <td className="py-3 px-2 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-3 px-2 text-right tabular-nums">{formatINR(item.price)}</td>
                  <td className="py-3 px-2 text-right font-semibold tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* GST Summary & Digital Stamp */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-end justify-between gap-6 pt-4 border-t border-[#D2DEE6]">
          <div className="space-y-2 max-w-sm">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0D3B49]">
              <ShieldCheck className="w-4 h-4 text-[#C97A16]" />
              Digitally Signed GST Tax Invoice
            </div>
            <p className="text-[11px] text-[#647987] leading-relaxed">
              Certified authentic Kashmiri botanical formulation from {settings.brandName}, Gundbal, Pampore (J&amp;K). This is a computer-generated invoice issued automatically at purchase.
            </p>
          </div>

          <div className="w-full sm:w-72 space-y-1.5 text-xs bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg p-4">
            <div className="flex justify-between">
              <span className="text-[#3E5360]">Item Subtotal (Tax Incl.)</span>
              <span className="tabular-nums font-medium">{formatINR(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#0D3B49] font-medium">
                <span>Discount ({order.couponCode || 'PROMO'})</span>
                <span className="tabular-nums">-{formatINR(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#3E5360]">Taxable Value</span>
              <span className="tabular-nums">{formatINR(meta.taxableValue)}</span>
            </div>
            {meta.isIntraState ? (
              <>
                <div className="flex justify-between">
                  <span className="text-[#3E5360]">CGST ({meta.gstRatePercent / 2}%)</span>
                  <span className="tabular-nums">₹{meta.cgstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#3E5360]">SGST ({meta.gstRatePercent / 2}%)</span>
                  <span className="tabular-nums">₹{meta.sgstAmount.toFixed(2)}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between">
                <span className="text-[#3E5360]">Included IGST ({meta.gstRatePercent}%)</span>
                <span className="tabular-nums">{formatINR(meta.igstAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#3E5360]">Insured Shipping</span>
              <span className="tabular-nums font-medium">
                {order.shippingCharge === 0 ? 'FREE' : formatINR(order.shippingCharge)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#BFD0DC] text-sm font-bold text-[#0D3B49]">
              <span>Grand Total</span>
              <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InvoiceModal({
  order,
  settings,
  mode,
  onClose,
}: {
  order: Order;
  settings: SiteSettings;
  mode: 'invoice' | 'label';
  onClose: () => void;
}) {
  const meta = resolveOrderInvoiceMeta(order, settings.gstRatePercent);

  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#FFFFFF] w-full max-w-3xl rounded-xl border border-[#D2DEE6] shadow-2xl overflow-hidden my-auto">
        <div className="px-4 sm:px-6 py-3.5 bg-[#102B38] text-[#F6F9FB] border-b border-[#1D4456] flex flex-wrap items-center justify-between gap-2 no-print">
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#F6F9FB] flex items-center gap-2">
            <ChinarGlyph className="w-4 h-4 text-[#E6AA3A]" />
            <span>
              {mode === 'invoice' ? 'GST Tax Invoice' : 'Dispatch Shipping Label'} ·{' '}
              <span className="font-mono text-sm text-[#E6AA3A]">
                {mode === 'invoice' ? meta.invoiceNumber : order.orderNumber}
              </span>
            </span>
          </h3>
          <div className="flex items-center gap-2">
            {mode === 'invoice' && (
              <button
                type="button"
                onClick={() => downloadGstInvoiceHtml(order, settings)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C97A16] text-[#0F1F28] text-xs font-bold hover:bg-[#E6AA3A] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Invoice
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D3B49] text-[#F6F9FB] border border-[#E6AA3A]/40 text-xs font-semibold hover:bg-[#155464] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#F6F9FB]/80 hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {mode === 'invoice' ? (
          <div className="max-h-[82vh] overflow-y-auto p-3 sm:p-5 bg-[#F6F9FB]">
            <PrintableInvoiceDocument order={order} settings={settings} />
          </div>
        ) : (
          <div className="p-6 sm:p-8 bg-[#FFFFFF]">
            <div className="border-2 border-[#0F1F28] p-6 space-y-5 text-sm">
              <div className="flex justify-between items-start border-b-2 border-[#0F1F28] pb-4">
                <div>
                  <p className="text-xs uppercase font-bold tracking-wider">Priority Parcel</p>
                  <h2 className="font-display text-2xl font-bold">{settings.brandName}</h2>
                  <p className="text-xs">{order.shippingPartner || settings.defaultShippingPartner}</p>
                </div>
                <div className="text-right">
                  <div className="border border-[#0F1F28] px-3 py-1 font-mono font-bold text-base">
                    {order.paymentMethod === 'cod'
                      ? `COD: ${formatINR(order.totalAmount)}`
                      : 'PREPAID'}
                  </div>
                  <p className="font-mono text-xs mt-1">ORD: {order.orderNumber}</p>
                  <p className="font-mono text-[11px] text-[#3E5360]">INV: {meta.invoiceNumber}</p>
                </div>
              </div>

              <div>
                <p className="text-xs uppercase font-bold text-[#3E5360]">Deliver To:</p>
                <p className="text-lg font-bold mt-1">{order.shippingAddress.fullName}</p>
                <p className="text-sm">{order.shippingAddress.line1}</p>
                {order.shippingAddress.line2 && <p className="text-sm">{order.shippingAddress.line2}</p>}
                <p className="text-sm font-semibold">
                  {order.shippingAddress.city}, {order.shippingAddress.state} – PIN:{' '}
                  <span className="font-mono">{order.shippingAddress.pincode}</span>
                </p>
                <p className="text-sm mt-1">Tel: {order.shippingAddress.phone}</p>
              </div>

              <div className="border-t border-[#0F1F28] pt-3 flex justify-between text-xs">
                <div>
                  <p className="font-bold">Shipper:</p>
                  <p>{settings.brandName} Dispatch, {settings.address}</p>
                  <p>GSTIN: {settings.gstin}</p>
                </div>
                <div className="text-right font-mono">
                  <p>AWB: {order.trackingNumber || 'ASSIGN-AT-HUB'}</p>
                  <p>Items: {order.items.reduce((a, b) => a + b.quantity, 0)} Units</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
