import { useCallback, useState } from 'react';
import { api } from '../lib/api';
import type { NotificationLog, Order } from '../types';

export interface NotificationDispatchSummary {
  orderNumber: string;
  previousStatus: string;
  newStatus: string;
  logs: NotificationLog[];
}

export function useOrderStatusNotification({
  onReload,
  notify,
}: {
  onReload: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [notifyingOrderId, setNotifyingOrderId] = useState<string | null>(null);
  const [lastDispatched, setLastDispatched] = useState<NotificationDispatchSummary | null>(null);

  const formatChannelFeedback = (orderNumber: string, newStatus: string, logs: NotificationLog[]) => {
    const sentChannels = logs.filter((l) => l.status === 'sent').map((l) => l.channel);
    const readyChannels = logs.filter((l) => l.status === 'manual_ready').map((l) => l.channel);
    const failedChannels = logs.filter((l) => l.status === 'failed').map((l) => l.channel);

    if (sentChannels.length > 0) {
      return `Order ${orderNumber} marked ${newStatus} — ${sentChannels.join(' & ')} notification sent.`;
    }
    if (readyChannels.length > 0) {
      return `Order ${orderNumber} marked ${newStatus} — Email & WhatsApp notification ready to dispatch.`;
    }
    if (failedChannels.length > 0) {
      return `Order ${orderNumber} marked ${newStatus} — ${failedChannels.join(', ')} delivery failed; fallback links ready.`;
    }
    return `Order ${orderNumber} updated to ${newStatus}`;
  };

  const triggerStatusUpdate = useCallback(
    async (
      order: Order,
      nextStatus: string,
      options?: {
        paymentStatus?: string;
        trackingNumber?: string;
        shippingPartner?: string;
      }
    ) => {
      setUpdatingOrderId(order.id);
      try {
        const res =
          nextStatus === 'confirmed' && order.orderStatus === 'placed'
            ? await api.adminAcceptOrder(order, {
                trackingNumber: options?.trackingNumber ?? order.trackingNumber ?? undefined,
                shippingPartner: options?.shippingPartner ?? order.shippingPartner ?? undefined,
              })
            : await api.adminUpdateOrder(order.id, {
                orderNumber: order.orderNumber,
                orderStatus: nextStatus,
                paymentStatus: options?.paymentStatus || order.paymentStatus,
                trackingNumber: options?.trackingNumber ?? order.trackingNumber ?? undefined,
                shippingPartner: options?.shippingPartner ?? order.shippingPartner ?? undefined,
              });

        if (res.notifications && res.notifications.length > 0) {
          setLastDispatched({
            orderNumber: order.orderNumber,
            previousStatus: order.orderStatus,
            newStatus: nextStatus,
            logs: res.notifications,
          });
          notify(formatChannelFeedback(order.orderNumber, nextStatus, res.notifications));
        } else if (nextStatus === 'confirmed' && order.orderStatus === 'placed') {
          notify(`Order ${order.orderNumber} accepted & confirmed`);
        } else {
          notify(`Order ${order.orderNumber} updated to ${nextStatus}`);
        }

        await onReload();
        return res;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Update failed', 'error');
        return null;
      } finally {
        setUpdatingOrderId(null);
      }
    },
    [notify, onReload]
  );

  const resendNotification = useCallback(
    async (order: Order) => {
      setNotifyingOrderId(order.id);
      try {
        const res = await api.adminNotifyOrder(order.id);
        if (res.notifications && res.notifications.length > 0) {
          setLastDispatched({
            orderNumber: order.orderNumber,
            previousStatus: order.orderStatus,
            newStatus: order.orderStatus,
            logs: res.notifications,
          });
          notify(formatChannelFeedback(order.orderNumber, order.orderStatus, res.notifications));
        }
        return res.notifications;
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Notification dispatch failed', 'error');
        return [];
      } finally {
        setNotifyingOrderId(null);
      }
    },
    [notify]
  );

  const dismissDispatch = useCallback(() => {
    setLastDispatched(null);
  }, []);

  return {
    updatingOrderId,
    notifyingOrderId,
    lastDispatched,
    dismissDispatch,
    triggerStatusUpdate,
    resendNotification,
  };
}
