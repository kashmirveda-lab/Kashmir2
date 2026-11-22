import { db, uid } from './db.js';
import {
  getEffectiveNotificationCredentials,
  getSiteSettings,
  isNotifiableEventKey,
  mapNotificationLog,
  mergeNotificationSettings,
} from './helpers.js';

function normalizePhoneForWhatsApp(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function formatCurrencyINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

function buildNotificationCopy(order, newStatus) {
  const settings = getSiteSettings();
  const baseUrl = (process.env.APP_URL || '').replace(/\/$/, '');
  const trackUrl = baseUrl
    ? `${baseUrl}/track-order?order=${encodeURIComponent(order.orderNumber)}`
    : `/track-order?order=${encodeURIComponent(order.orderNumber)}`;

  const itemsSummary = order.items
    .map((item) => `${item.name} (${item.variantLabel}) x ${item.quantity}`)
    .join(', ');

  const renderHtml = (badge, bodyParagraph, ctaLabel) => `
    <div style="font-family:Georgia,serif;color:#17221B;max-width:600px;margin:0 auto;padding:24px;border:1px solid #E5DFD2;">
      <h2 style="color:#163022;margin:0 0 8px;">${settings.brandName}</h2>
      <p style="color:#B5741A;font-size:12px;text-transform:uppercase;letter-spacing:1px;margin:0 0 20px;">${badge} · ${order.orderNumber}</p>
      <p style="font-family:sans-serif;font-size:14px;line-height:1.6;">Namaste ${order.customerName},</p>
      <p style="font-family:sans-serif;font-size:14px;line-height:1.6;">${bodyParagraph}</p>
      <p style="font-family:sans-serif;font-size:13px;color:#4A574F;"><strong>Items:</strong> ${itemsSummary}<br/><strong>Order Total:</strong> ${formatCurrencyINR(order.totalAmount)}</p>
      <p style="margin-top:20px;"><a href="${trackUrl}" style="background:#163022;color:#FAF8F3;padding:10px 18px;text-decoration:none;border-radius:6px;font-family:sans-serif;font-size:13px;">${ctaLabel}</a></p>
    </div>
  `;

  if (newStatus === 'placed') {
    const subject = `Order Received: ${order.orderNumber} (${settings.brandName})`;
    const text = `Namaste ${order.customerName}, thank you for your ${settings.brandName} order ${order.orderNumber} (${itemsSummary}) totaling ${formatCurrencyINR(order.totalAmount)}. Track your order status here: ${trackUrl}`;
    return {
      subject,
      text,
      html: renderHtml(
        'Order Received',
        `Thank you for placing order <strong>${order.orderNumber}</strong> with us. Our Pampore wellness team has received your order and will prepare it shortly.`,
        'Track Your Order'
      ),
    };
  }

  if (newStatus === 'confirmed') {
    const subject = `Order Confirmed: ${order.orderNumber} (${settings.brandName})`;
    const text = `Namaste ${order.customerName}, your ${settings.brandName} order ${order.orderNumber} (${itemsSummary}) totaling ${formatCurrencyINR(order.totalAmount)} is confirmed. Track live updates: ${trackUrl}`;
    return {
      subject,
      text,
      html: renderHtml(
        'Order Confirmed',
        `Your order <strong>${order.orderNumber}</strong> has been verified and confirmed for dispatch from our Gundbal, Pampore storehouse.`,
        'View Order Status'
      ),
    };
  }

  if (newStatus === 'processing') {
    const subject = `Packing Underway: ${order.orderNumber} (${settings.brandName})`;
    const text = `Namaste ${order.customerName}, your ${settings.brandName} order ${order.orderNumber} (${itemsSummary}) is currently being carefully packed in Pampore. Tracking details will follow upon dispatch: ${trackUrl}`;
    return {
      subject,
      text,
      html: renderHtml(
        'Packing In Progress',
        `Our apothecary team is currently hand-packing your order <strong>${order.orderNumber}</strong> with protective cushioning for safe transit.`,
        'Track Order Progress'
      ),
    };
  }

  if (newStatus === 'shipped') {
    const partner = order.shippingPartner || settings.defaultShippingPartner;
    const awbText = order.trackingNumber ? ` Tracking AWB: ${order.trackingNumber}.` : '';
    const subject = `Your ${settings.brandName} Order ${order.orderNumber} Has Been Shipped`;
    const text = `Namaste ${order.customerName}, your ${settings.brandName} order ${order.orderNumber} (${itemsSummary}) totaling ${formatCurrencyINR(order.totalAmount)} has been dispatched via ${partner}.${awbText} Track your shipment here: ${trackUrl}`;
    return {
      subject,
      text,
      html: renderHtml(
        'Order Shipped',
        `Your Himalayan botanical order <strong>${order.orderNumber}</strong> has left our Gundbal, Pampore facility via <strong>${partner}</strong>.${order.trackingNumber ? ` Your tracking number is <code>${order.trackingNumber}</code>.` : ''}`,
        'Track Shipment'
      ),
    };
  }

  if (newStatus === 'cancelled') {
    const subject = `Order Cancelled: ${order.orderNumber} (${settings.brandName})`;
    const text = `Namaste ${order.customerName}, your ${settings.brandName} order ${order.orderNumber} has been cancelled. If any prepaid payment was captured, your refund will be processed within 5-7 business days. Support: ${settings.supportEmail}`;
    return {
      subject,
      text,
      html: renderHtml(
        'Order Cancelled',
        `Your order <strong>${order.orderNumber}</strong> has been cancelled as requested/updated. For prepaid orders, refunds are automatically initiated to your original payment method within 5–7 business days.`,
        'View Order Details'
      ),
    };
  }

  const subject = `Your ${settings.brandName} Order ${order.orderNumber} Has Been Delivered`;
  const text = `Namaste ${order.customerName}, your ${settings.brandName} order ${order.orderNumber} (${itemsSummary}) has been delivered. Thank you for choosing authentic Pampore wellness. View your invoice or leave a review: ${trackUrl}`;
  return {
    subject,
    text,
    html: renderHtml(
      'Order Delivered',
      `Your order <strong>${order.orderNumber}</strong> has been delivered. We hope our Pampore formulations bring purity and vitality to your daily ritual.`,
      'View Order & Invoice'
    ),
  };
}

function recordNotificationLog(entry) {
  const id = uid('ntf_');
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO notification_logs (
      id, order_id, order_number, previous_status, new_status,
      channel, recipient, status, detail, message_preview, action_url, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    entry.orderId,
    entry.orderNumber,
    entry.previousStatus,
    entry.newStatus,
    entry.channel,
    entry.recipient,
    entry.status,
    entry.detail,
    entry.messagePreview,
    entry.actionUrl,
    now
  );
  const saved = db.prepare('SELECT * FROM notification_logs WHERE id = ?').get(id);
  return mapNotificationLog(saved);
}

export function getNotificationChannelStatus() {
  const creds = getEffectiveNotificationCredentials();
  return {
    emailConfigured: Boolean(creds.resendApiKey),
    whatsappConfigured: Boolean(creds.whatsappAccessToken && creds.whatsappPhoneNumberId),
    webhookConfigured: Boolean(creds.webhookUrl),
  };
}

export function shouldTriggerOrderNotification(previousStatus, newStatus) {
  if (previousStatus === newStatus) return false;
  if (!isNotifiableEventKey(newStatus)) return false;

  const settings = getSiteSettings();
  const notifSettings = mergeNotificationSettings(settings.notificationSettings);
  const creds = getEffectiveNotificationCredentials();
  const pref = notifSettings.events[newStatus];
  if (!pref) return false;

  const emailActive = notifSettings.emailEnabled && pref.email;
  const whatsappActive = notifSettings.whatsappEnabled && pref.whatsapp;
  const webhookActive = notifSettings.webhookEnabled && Boolean(creds.webhookUrl);

  return emailActive || whatsappActive || (webhookActive && (pref.email || pref.whatsapp));
}

export async function triggerOrderStatusNotificationHook(params) {
  const { order, previousStatus, newStatus, force } = params;
  if (!force && !shouldTriggerOrderNotification(previousStatus, newStatus)) {
    return [];
  }

  const settings = getSiteSettings();
  const notifSettings = mergeNotificationSettings(settings.notificationSettings);
  const creds = getEffectiveNotificationCredentials();
  const eventPref = isNotifiableEventKey(newStatus)
    ? notifSettings.events[newStatus]
    : { email: true, whatsapp: true };

  const shouldSendEmail = notifSettings.emailEnabled && (Boolean(force) || eventPref.email);
  const shouldSendWhatsapp = notifSettings.whatsappEnabled && (Boolean(force) || eventPref.whatsapp);
  const shouldSendWebhook =
    notifSettings.webhookEnabled &&
    Boolean(creds.webhookUrl) &&
    (Boolean(force) || eventPref.email || eventPref.whatsapp);

  if (!shouldSendEmail && !shouldSendWhatsapp && !shouldSendWebhook) {
    return [];
  }

  const copy = buildNotificationCopy(order, newStatus);
  const results = [];

  if (shouldSendEmail) {
    const mailtoUrl = `mailto:${encodeURIComponent(order.customerEmail)}?subject=${encodeURIComponent(copy.subject)}&body=${encodeURIComponent(copy.text)}`;
    const resendKey = creds.resendApiKey;
    const fromEmail =
      creds.notificationFromEmail || 'Kashmir Ayurveda <onboarding@resend.dev>';
    const replyTo = creds.notificationReplyTo || settings.supportEmail;

    if (resendKey && order.customerEmail) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [order.customerEmail],
            ...(replyTo ? { reply_to: replyTo } : {}),
            subject: copy.subject,
            html: copy.html,
            text: copy.text,
          }),
        });
        const emailJson = await emailRes.json().catch(() => ({}));
        if (emailRes.ok) {
          results.push(
            recordNotificationLog({
              orderId: order.id,
              orderNumber: order.orderNumber,
              previousStatus,
              newStatus,
              channel: 'email',
              recipient: order.customerEmail,
              status: 'sent',
              detail: `Email delivered via Resend (${emailJson.id || 'ok'})`,
              messagePreview: copy.text,
              actionUrl: mailtoUrl,
            })
          );
        } else {
          results.push(
            recordNotificationLog({
              orderId: order.id,
              orderNumber: order.orderNumber,
              previousStatus,
              newStatus,
              channel: 'email',
              recipient: order.customerEmail,
              status: 'failed',
              detail: emailJson.message || `Resend returned HTTP ${emailRes.status}`,
              messagePreview: copy.text,
              actionUrl: mailtoUrl,
            })
          );
        }
      } catch (err) {
        results.push(
          recordNotificationLog({
            orderId: order.id,
            orderNumber: order.orderNumber,
            previousStatus,
            newStatus,
            channel: 'email',
            recipient: order.customerEmail,
            status: 'failed',
            detail: err instanceof Error ? err.message : 'Email network error',
            messagePreview: copy.text,
            actionUrl: mailtoUrl,
          })
        );
      }
    } else {
      results.push(
        recordNotificationLog({
          orderId: order.id,
          orderNumber: order.orderNumber,
          previousStatus,
          newStatus,
          channel: 'email',
          recipient: order.customerEmail,
          status: 'manual_ready',
          detail:
            'RESEND_API_KEY not configured on server; generated ready-to-send email draft.',
          messagePreview: copy.text,
          actionUrl: mailtoUrl,
        })
      );
    }
  }

  if (shouldSendWhatsapp) {
    const waPhone = normalizePhoneForWhatsApp(order.customerPhone);
    const waLink = `https://wa.me/${waPhone}?text=${encodeURIComponent(copy.text)}`;
    const waToken = creds.whatsappAccessToken;
    const waPhoneId = creds.whatsappPhoneNumberId;

    if (waToken && waPhoneId && waPhone) {
      try {
        const waRes = await fetch(`https://graph.facebook.com/v20.0/${waPhoneId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: waPhone,
            type: 'text',
            text: { body: copy.text },
          }),
        });
        const waJson = await waRes.json().catch(() => ({}));
        if (waRes.ok) {
          results.push(
            recordNotificationLog({
              orderId: order.id,
              orderNumber: order.orderNumber,
              previousStatus,
              newStatus,
              channel: 'whatsapp',
              recipient: order.customerPhone,
              status: 'sent',
              detail: 'WhatsApp message sent via Meta Cloud API',
              messagePreview: copy.text,
              actionUrl: waLink,
            })
          );
        } else {
          results.push(
            recordNotificationLog({
              orderId: order.id,
              orderNumber: order.orderNumber,
              previousStatus,
              newStatus,
              channel: 'whatsapp',
              recipient: order.customerPhone,
              status: 'failed',
              detail: waJson.error?.message || `WhatsApp API HTTP ${waRes.status}`,
              messagePreview: copy.text,
              actionUrl: waLink,
            })
          );
        }
      } catch (err) {
        results.push(
          recordNotificationLog({
            orderId: order.id,
            orderNumber: order.orderNumber,
            previousStatus,
            newStatus,
            channel: 'whatsapp',
            recipient: order.customerPhone,
            status: 'failed',
            detail: err instanceof Error ? err.message : 'WhatsApp network error',
            messagePreview: copy.text,
            actionUrl: waLink,
          })
        );
      }
    } else {
      results.push(
        recordNotificationLog({
          orderId: order.id,
          orderNumber: order.orderNumber,
          previousStatus,
          newStatus,
          channel: 'whatsapp',
          recipient: order.customerPhone,
          status: 'manual_ready',
          detail:
            'WhatsApp Cloud API credentials not configured; generated 1-click WhatsApp customer message.',
          messagePreview: copy.text,
          actionUrl: waLink,
        })
      );
    }
  }

  const webhookUrl = creds.webhookUrl;
  if (shouldSendWebhook && webhookUrl) {
    try {
      const whRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: `order.${newStatus}`,
          previousStatus,
          newStatus,
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          customerEmail: order.customerEmail,
          customerPhone: order.customerPhone,
          trackingNumber: order.trackingNumber,
          shippingPartner: order.shippingPartner,
          totalAmount: order.totalAmount,
          message: copy.text,
        }),
      });
      results.push(
        recordNotificationLog({
          orderId: order.id,
          orderNumber: order.orderNumber,
          previousStatus,
          newStatus,
          channel: 'webhook',
          recipient: webhookUrl,
          status: whRes.ok ? 'sent' : 'failed',
          detail: `Webhook responded HTTP ${whRes.status}`,
          messagePreview: copy.text,
          actionUrl: '',
        })
      );
    } catch (err) {
      results.push(
        recordNotificationLog({
          orderId: order.id,
          orderNumber: order.orderNumber,
          previousStatus,
          newStatus,
          channel: 'webhook',
          recipient: webhookUrl,
          status: 'failed',
          detail: err instanceof Error ? err.message : 'Webhook request failed',
          messagePreview: copy.text,
          actionUrl: '',
        })
      );
    }
  }

  return results;
}
