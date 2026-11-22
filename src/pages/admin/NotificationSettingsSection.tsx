import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MessageCircle,
  Send,
  Trash2,
} from 'lucide-react';
import { api } from '../../lib/api';
import type {
  NotifiableOrderEvent,
  NotificationLog,
  NotificationSettings,
  SiteSettings,
} from '../../types';

const DEFAULT_ADMIN_NOTIF_SETTINGS: NotificationSettings = {
  emailEnabled: true,
  whatsappEnabled: true,
  webhookEnabled: true,
  notificationFromEmail: 'Kashmir Ayurveda <onboarding@resend.dev>',
  notificationReplyTo: 'care@kashmirayurveda.in',
  whatsappPhoneNumberId: '',
  whatsappSenderPhone: '+91 94190 11223',
  webhookUrl: '',
  events: {
    placed: { email: false, whatsapp: false },
    confirmed: { email: false, whatsapp: false },
    processing: { email: false, whatsapp: false },
    shipped: { email: true, whatsapp: true },
    delivered: { email: true, whatsapp: true },
    cancelled: { email: false, whatsapp: false },
  },
};

const ORDER_EVENT_META: {
  key: NotifiableOrderEvent;
  label: string;
  description: string;
}[] = [
  {
    key: 'placed',
    label: 'Order Placed',
    description: 'Triggered immediately when a new COD or checkout order is created.',
  },
  {
    key: 'confirmed',
    label: 'Order Confirmed',
    description: 'Triggered when payment is verified or admin confirms a placed order.',
  },
  {
    key: 'processing',
    label: 'Order Processing / Packing',
    description: 'Triggered when the fulfillment team starts packing at our Pampore facility.',
  },
  {
    key: 'shipped',
    label: 'Order Shipped',
    description: 'Includes courier partner and AWB tracking link when dispatched.',
  },
  {
    key: 'delivered',
    label: 'Order Delivered',
    description: 'Confirms delivery with order invoice and customer review link.',
  },
  {
    key: 'cancelled',
    label: 'Order Cancelled',
    description: 'Notifies customer of cancellation and 5–7 business day refund timeline.',
  },
];

function NotificationSwitch({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        checked ? 'bg-[#0D3B49] border-[#0D3B49]' : 'bg-[#D2DEE6] border-[#D2DEE6]'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

function buildInitialConfig(settings: SiteSettings): NotificationSettings {
  const src = settings.notificationSettings;
  return {
    emailEnabled: src?.emailEnabled ?? DEFAULT_ADMIN_NOTIF_SETTINGS.emailEnabled,
    whatsappEnabled: src?.whatsappEnabled ?? DEFAULT_ADMIN_NOTIF_SETTINGS.whatsappEnabled,
    webhookEnabled: src?.webhookEnabled ?? DEFAULT_ADMIN_NOTIF_SETTINGS.webhookEnabled,
    notificationFromEmail:
      src?.notificationFromEmail ?? DEFAULT_ADMIN_NOTIF_SETTINGS.notificationFromEmail,
    notificationReplyTo:
      src?.notificationReplyTo ?? DEFAULT_ADMIN_NOTIF_SETTINGS.notificationReplyTo,
    whatsappPhoneNumberId:
      src?.whatsappPhoneNumberId ?? DEFAULT_ADMIN_NOTIF_SETTINGS.whatsappPhoneNumberId,
    whatsappSenderPhone:
      src?.whatsappSenderPhone ?? DEFAULT_ADMIN_NOTIF_SETTINGS.whatsappSenderPhone,
    webhookUrl: src?.webhookUrl ?? DEFAULT_ADMIN_NOTIF_SETTINGS.webhookUrl,
    hasResendApiKey: Boolean(src?.hasResendApiKey),
    resendApiKeyMasked: src?.resendApiKeyMasked || '',
    hasWhatsappAccessToken: Boolean(src?.hasWhatsappAccessToken),
    whatsappAccessTokenMasked: src?.whatsappAccessTokenMasked || '',
    events: {
      placed: {
        ...DEFAULT_ADMIN_NOTIF_SETTINGS.events.placed,
        ...(src?.events?.placed || {}),
      },
      confirmed: {
        ...DEFAULT_ADMIN_NOTIF_SETTINGS.events.confirmed,
        ...(src?.events?.confirmed || {}),
      },
      processing: {
        ...DEFAULT_ADMIN_NOTIF_SETTINGS.events.processing,
        ...(src?.events?.processing || {}),
      },
      shipped: {
        ...DEFAULT_ADMIN_NOTIF_SETTINGS.events.shipped,
        ...(src?.events?.shipped || {}),
      },
      delivered: {
        ...DEFAULT_ADMIN_NOTIF_SETTINGS.events.delivered,
        ...(src?.events?.delivered || {}),
      },
      cancelled: {
        ...DEFAULT_ADMIN_NOTIF_SETTINGS.events.cancelled,
        ...(src?.events?.cancelled || {}),
      },
    },
  };
}

export function NotificationSettingsSection({
  settings,
  onReload,
  notify,
}: {
  settings: SiteSettings;
  onReload: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error' | 'info') => void;
}) {
  const [notifConfig, setNotifConfig] = useState<NotificationSettings>(() =>
    buildInitialConfig(settings)
  );
  const [resendKeyInput, setResendKeyInput] = useState('');
  const [waTokenInput, setWaTokenInput] = useState('');
  const [showResendInput, setShowResendInput] = useState(false);
  const [showWaTokenInput, setShowWaTokenInput] = useState(false);
  const [clearResendKey, setClearResendKey] = useState(false);
  const [clearWaToken, setClearWaToken] = useState(false);

  const [saving, setSaving] = useState(false);
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [channels, setChannels] = useState<{
    emailConfigured: boolean;
    whatsappConfigured: boolean;
    webhookConfigured: boolean;
  }>({
    emailConfigured: Boolean(settings.notificationSettings?.hasResendApiKey),
    whatsappConfigured: Boolean(
      settings.notificationSettings?.hasWhatsappAccessToken &&
        settings.notificationSettings?.whatsappPhoneNumberId
    ),
    webhookConfigured: Boolean(settings.notificationSettings?.webhookUrl),
  });

  const loadLogsAndChannels = useCallback(async () => {
    try {
      const res = await api.adminGetNotifications();
      setLogs(res.notifications || []);
      if (res.channels) {
        setChannels(res.channels);
      }
    } catch {
      // Keep existing state on transient failure
    }
  }, []);

  useEffect(() => {
    void loadLogsAndChannels();
  }, [loadLogsAndChannels]);

  useEffect(() => {
    setNotifConfig(buildInitialConfig(settings));
    setResendKeyInput('');
    setWaTokenInput('');
    setClearResendKey(false);
    setClearWaToken(false);
  }, [settings]);

  const toggleEventChannel = (eventKey: NotifiableOrderEvent, channel: 'email' | 'whatsapp') => {
    setNotifConfig((prev) => ({
      ...prev,
      events: {
        ...prev.events,
        [eventKey]: {
          ...prev.events[eventKey],
          [channel]: !prev.events[eventKey][channel],
        },
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.adminSaveSettings({
        ...settings,
        notificationSettings: {
          ...notifConfig,
          ...(resendKeyInput.trim() ? { resendApiKey: resendKeyInput.trim() } : {}),
          ...(waTokenInput.trim() ? { whatsappAccessToken: waTokenInput.trim() } : {}),
          ...(clearResendKey ? { clearResendApiKey: true } : {}),
          ...(clearWaToken ? { clearWhatsappAccessToken: true } : {}),
        },
      });
      setResendKeyInput('');
      setWaTokenInput('');
      setClearResendKey(false);
      setClearWaToken(false);
      notify('Notification settings & API configuration saved to database');
      await onReload();
      await loadLogsAndChannels();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save notification settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSave}
        className="bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D2DEE6] pb-4">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#0F1F28]">
              Notification Settings
            </h2>
            <p className="text-xs text-[#3E5360] mt-1">
              Configure channel credentials, sender details, and per-event Email &amp; WhatsApp
              customer alert toggles stored in the configuration database.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg hover:bg-[#155464] cursor-pointer disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Notification Settings'}
          </button>
        </div>

        {/* Master Channel Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#F6F9FB] border border-[#D2DEE6] flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0D3B49] text-white flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0F1F28]">Automated Email</p>
                  <p className="text-[11px] text-[#647987]">
                    {channels.emailConfigured
                      ? 'Resend API key active'
                      : '1-click mailto draft mode'}
                  </p>
                </div>
              </div>
              <NotificationSwitch
                checked={notifConfig.emailEnabled}
                label="Toggle automated email alerts"
                onToggle={() =>
                  setNotifConfig((prev) => ({ ...prev, emailEnabled: !prev.emailEnabled }))
                }
              />
            </div>
            <p className="text-[11px] text-[#3E5360]">
              {notifConfig.emailEnabled
                ? 'Active for enabled order status events below.'
                : 'Master switch off — no email alerts will be triggered.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F6F9FB] border border-[#D2DEE6] flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#155464] text-white flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0F1F28]">Automated WhatsApp</p>
                  <p className="text-[11px] text-[#647987]">
                    {channels.whatsappConfigured
                      ? 'WhatsApp Cloud API active'
                      : '1-click wa.me link mode'}
                  </p>
                </div>
              </div>
              <NotificationSwitch
                checked={notifConfig.whatsappEnabled}
                label="Toggle automated WhatsApp alerts"
                onToggle={() =>
                  setNotifConfig((prev) => ({ ...prev, whatsappEnabled: !prev.whatsappEnabled }))
                }
              />
            </div>
            <p className="text-[11px] text-[#3E5360]">
              {notifConfig.whatsappEnabled
                ? 'Active for enabled order status events below.'
                : 'Master switch off — no WhatsApp alerts will be triggered.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F6F9FB] border border-[#D2DEE6] flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#C97A16] text-[#07242C] flex items-center justify-center shrink-0">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0F1F28]">Webhook Forwarding</p>
                  <p className="text-[11px] text-[#647987]">
                    {channels.webhookConfigured ? 'Endpoint configured' : 'No webhook URL set'}
                  </p>
                </div>
              </div>
              <NotificationSwitch
                checked={notifConfig.webhookEnabled}
                label="Toggle webhook forwarding"
                onToggle={() =>
                  setNotifConfig((prev) => ({ ...prev, webhookEnabled: !prev.webhookEnabled }))
                }
              />
            </div>
            <p className="text-[11px] text-[#3E5360]">
              Sends JSON order status payloads to your external webhook when configured.
            </p>
          </div>
        </div>

        {/* Provider Credentials & Sender Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Resend Email Credentials & Sender Details */}
          <div className="p-5 rounded-xl bg-[#F6F9FB] border border-[#D2DEE6] space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#0D3B49]" />
                <h3 className="font-semibold uppercase tracking-wider text-[#0F1F28]">
                  Resend Email Configuration
                </h3>
              </div>
              {notifConfig.hasResendApiKey && !clearResendKey && (
                <span className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  Saved: {notifConfig.resendApiKeyMasked}
                </span>
              )}
              {clearResendKey && (
                <span className="text-[11px] text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                  Will clear on save
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-[#3E5360]">Resend API Key</label>
                {notifConfig.hasResendApiKey && !clearResendKey && (
                  <button
                    type="button"
                    onClick={() => {
                      setClearResendKey(true);
                      setResendKeyInput('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear Saved Key
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showResendInput ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={resendKeyInput}
                  onChange={(e) => {
                    setResendKeyInput(e.target.value);
                    if (clearResendKey) setClearResendKey(false);
                  }}
                  placeholder={
                    notifConfig.hasResendApiKey && !clearResendKey
                      ? `Leave blank to keep ${notifConfig.resendApiKeyMasked}`
                      : 're_xxxxxxxxxxxxxxxxxxxxxxxxx'
                  }
                  className="w-full px-3 py-2 pr-9 font-mono bg-white border border-[#D2DEE6] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowResendInput((v) => !v)}
                  aria-label={showResendInput ? 'Hide Resend key' : 'Show Resend key'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#647987] hover:text-[#0F1F28] cursor-pointer"
                >
                  {showResendInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">
                Sender Name &amp; From Email
              </label>
              <input
                type="text"
                value={notifConfig.notificationFromEmail}
                onChange={(e) =>
                  setNotifConfig((prev) => ({ ...prev, notificationFromEmail: e.target.value }))
                }
                placeholder="Kashmir Ayurveda <orders@kashmirayurveda.in>"
                className="w-full px-3 py-2 bg-white border border-[#D2DEE6] rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">Reply-To Email</label>
              <input
                type="email"
                value={notifConfig.notificationReplyTo}
                onChange={(e) =>
                  setNotifConfig((prev) => ({ ...prev, notificationReplyTo: e.target.value }))
                }
                placeholder="care@kashmirayurveda.in"
                className="w-full px-3 py-2 bg-white border border-[#D2DEE6] rounded-lg"
              />
            </div>
          </div>

          {/* WhatsApp Cloud API Credentials & Sender Details */}
          <div className="p-5 rounded-xl bg-[#F6F9FB] border border-[#D2DEE6] space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#155464]" />
                <h3 className="font-semibold uppercase tracking-wider text-[#0F1F28]">
                  WhatsApp Cloud API Configuration
                </h3>
              </div>
              {notifConfig.hasWhatsappAccessToken && !clearWaToken && (
                <span className="text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  Saved: {notifConfig.whatsappAccessTokenMasked}
                </span>
              )}
              {clearWaToken && (
                <span className="text-[11px] text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                  Will clear on save
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-[#3E5360]">
                  WhatsApp Cloud API Access Token
                </label>
                {notifConfig.hasWhatsappAccessToken && !clearWaToken && (
                  <button
                    type="button"
                    onClick={() => {
                      setClearWaToken(true);
                      setWaTokenInput('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear Saved Token
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showWaTokenInput ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={waTokenInput}
                  onChange={(e) => {
                    setWaTokenInput(e.target.value);
                    if (clearWaToken) setClearWaToken(false);
                  }}
                  placeholder={
                    notifConfig.hasWhatsappAccessToken && !clearWaToken
                      ? `Leave blank to keep ${notifConfig.whatsappAccessTokenMasked}`
                      : 'EAAGxxxxxxxxxxxxxxxxxxxxxxxxx'
                  }
                  className="w-full px-3 py-2 pr-9 font-mono bg-white border border-[#D2DEE6] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowWaTokenInput((v) => !v)}
                  aria-label={showWaTokenInput ? 'Hide WhatsApp token' : 'Show WhatsApp token'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#647987] hover:text-[#0F1F28] cursor-pointer"
                >
                  {showWaTokenInput ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">
                  WhatsApp Phone Number ID
                </label>
                <input
                  type="text"
                  value={notifConfig.whatsappPhoneNumberId}
                  onChange={(e) =>
                    setNotifConfig((prev) => ({
                      ...prev,
                      whatsappPhoneNumberId: e.target.value,
                    }))
                  }
                  placeholder="109283746501928"
                  className="w-full px-3 py-2 font-mono bg-white border border-[#D2DEE6] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#3E5360] mb-1">
                  Business Sender Phone
                </label>
                <input
                  type="text"
                  value={notifConfig.whatsappSenderPhone}
                  onChange={(e) =>
                    setNotifConfig((prev) => ({ ...prev, whatsappSenderPhone: e.target.value }))
                  }
                  placeholder="+91 94190 11223"
                  className="w-full px-3 py-2 font-mono bg-white border border-[#D2DEE6] rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#3E5360] mb-1">
                Order Notification Webhook URL (Optional)
              </label>
              <input
                type="url"
                value={notifConfig.webhookUrl}
                onChange={(e) =>
                  setNotifConfig((prev) => ({ ...prev, webhookUrl: e.target.value }))
                }
                placeholder="https://hooks.example.com/kashmir-orders"
                className="w-full px-3 py-2 font-mono bg-white border border-[#D2DEE6] rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Per-Event Toggle Matrix */}
        <div className="border border-[#D2DEE6] rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F6F9FB] border-b border-[#D2DEE6] text-[#647987] uppercase">
              <tr>
                <th className="py-3 px-4">Order Status Event</th>
                <th className="py-3 px-4 text-center w-36">Email Alert</th>
                <th className="py-3 px-4 text-center w-36">WhatsApp Alert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF1F5]">
              {ORDER_EVENT_META.map((evt) => {
                const pref = notifConfig.events[evt.key];
                return (
                  <tr key={evt.key} className="hover:bg-[#F6F9FB]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#0F1F28]">{evt.label}</p>
                      <p className="text-[11px] text-[#647987] mt-0.5">{evt.description}</p>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center justify-center">
                        <NotificationSwitch
                          checked={pref.email && notifConfig.emailEnabled}
                          disabled={!notifConfig.emailEnabled}
                          label={`Toggle Email alert for ${evt.label}`}
                          onToggle={() => toggleEventChannel(evt.key, 'email')}
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center justify-center">
                        <NotificationSwitch
                          checked={pref.whatsapp && notifConfig.whatsappEnabled}
                          disabled={!notifConfig.whatsappEnabled}
                          label={`Toggle WhatsApp alert for ${evt.label}`}
                          onToggle={() => toggleEventChannel(evt.key, 'whatsapp')}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </form>

      {/* Audit History */}
      <div className="bg-white border border-[#D2DEE6] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
              Recent Customer Notification Log ({logs.length})
            </h3>
            <p className="text-xs text-[#647987]">
              Every automated and manual alert dispatched across Email, WhatsApp, and Webhooks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadLogsAndChannels()}
            className="px-3 py-1.5 text-xs font-semibold border border-[#D2DEE6] rounded-lg hover:bg-[#F6F9FB] cursor-pointer"
          >
            Refresh Log
          </button>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-[#647987] py-4">
            No notifications triggered yet. Update an order status in Orders &amp; Invoices to see
            live logs here.
          </p>
        ) : (
          <div className="overflow-x-auto border border-[#D2DEE6] rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F6F9FB] border-b border-[#D2DEE6] text-[#647987] uppercase">
                <tr>
                  <th className="py-2.5 px-3">Order</th>
                  <th className="py-2.5 px-3">Event</th>
                  <th className="py-2.5 px-3">Channel</th>
                  <th className="py-2.5 px-3">Recipient</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF1F5]">
                {logs.slice(0, 25).map((log) => (
                  <tr key={log.id} className="hover:bg-[#F6F9FB]/60">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#0F1F28]">
                      {log.orderNumber}
                    </td>
                    <td className="py-2.5 px-3 capitalize text-[#3E5360]">
                      {log.previousStatus} &rarr; {log.newStatus}
                    </td>
                    <td className="py-2.5 px-3 uppercase font-semibold">{log.channel}</td>
                    <td className="py-2.5 px-3 text-[#3E5360]">{log.recipient}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded ${
                          log.status === 'sent'
                            ? 'bg-emerald-50 text-emerald-800'
                            : log.status === 'failed'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {log.status === 'sent'
                          ? 'Delivered'
                          : log.status === 'failed'
                          ? 'Failed'
                          : 'Draft Ready'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#647987] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {log.actionUrl ? (
                        <a
                          href={log.actionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#0D3B49] hover:text-[#C97A16]"
                        >
                          Open <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[#647987]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
