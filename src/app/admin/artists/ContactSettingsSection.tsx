"use client";
import React, { useEffect, useState } from 'react';
import {
  Mail,
  Phone,
  Save,
  CreditCard,
  Send,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { emitLiveSync } from '@/lib/liveSync';

interface DiagnosticsState {
  email: {
    configured: boolean;
    provider: string;
    missingVars: string[];
    sendCustomerBills?: boolean;
  };
}

interface MailSettingsState {
  provider: 'auto' | 'smtp' | 'resend';
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  hasSmtpPass: boolean;
  smtpPassSource: 'database' | 'env' | 'none';
  smtpFrom: string;
  resendApiKey: string;
  hasResendApiKey: boolean;
  resendKeySource: 'database' | 'env' | 'none';
  resendFrom: string;
  sendCustomerBills: boolean;
}

interface Props {
  initialSettings: {
    contactEmail: string;
    whatsappNumber: string;
    defaultWhatsappMessage: string;
    whatsappUrl?: string;
  };
  diagnostics?: DiagnosticsState;
  onSettingsUpdated?: (newSettings: any) => void;
  onNavigateToPayments?: () => void;
  showBanner: (type: 'success' | 'error', message: string) => void;
}

export default function ContactSettingsSection({
  initialSettings,
  diagnostics: initialDiagnostics,
  onSettingsUpdated,
  onNavigateToPayments,
  showBanner,
}: Props) {
  const [formData, setFormData] = useState({
    contactEmail: initialSettings.contactEmail || '',
    whatsappNumber: initialSettings.whatsappNumber || '',
    defaultWhatsappMessage: initialSettings.defaultWhatsappMessage || '',
  });

  const [diagnostics, setDiagnostics] = useState<DiagnosticsState | undefined>(initialDiagnostics);
  const [mailForm, setMailForm] = useState<MailSettingsState>({
    provider: 'auto',
    smtpHost: '',
    smtpPort: 587,
    smtpSecure: false,
    smtpUser: '',
    smtpPass: '',
    hasSmtpPass: false,
    smtpPassSource: 'none',
    smtpFrom: '',
    resendApiKey: '',
    hasResendApiKey: false,
    resendKeySource: 'none',
    resendFrom: '',
    sendCustomerBills: true,
  });

  const [saving, setSaving] = useState(false);
  const [savingMail, setSavingMail] = useState(false);
  const [testingMail, setTestingMail] = useState(false);
  const [testEmailTarget, setTestEmailTarget] = useState(initialSettings.contactEmail || '');
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    let active = true;
    fetch('/api/admin/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.diagnostics) setDiagnostics(data.diagnostics);
        if (data.mailSettings) {
          setMailForm((prev) => ({
            ...prev,
            provider: data.mailSettings.provider || 'auto',
            smtpHost: data.mailSettings.smtpHost || '',
            smtpPort: Number(data.mailSettings.smtpPort) || 587,
            smtpSecure: Boolean(data.mailSettings.smtpSecure),
            smtpUser: data.mailSettings.smtpUser || '',
            smtpPass: '',
            hasSmtpPass: Boolean(data.mailSettings.hasSmtpPass),
            smtpPassSource: data.mailSettings.smtpPassSource || 'none',
            smtpFrom: data.mailSettings.smtpFrom || '',
            resendApiKey: '',
            hasResendApiKey: Boolean(data.mailSettings.hasResendApiKey),
            resendKeySource: data.mailSettings.resendKeySource || 'none',
            resendFrom: data.mailSettings.resendFrom || '',
            sendCustomerBills: data.mailSettings.sendCustomerBills !== false,
          }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const cleanDigits = (formData.whatsappNumber || '').replace(/[^\d]/g, '');
  const previewWhatsAppUrl = cleanDigits
    ? `https://wa.me/${cleanDigits}${
        formData.defaultWhatsappMessage
          ? `?text=${encodeURIComponent(formData.defaultWhatsappMessage)}`
          : ''
      }`
    : '#';

  const validate = () => {
    const errors: { [key: string]: string } = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.contactEmail.trim()) {
      errors.contactEmail = 'Contact email address is required.';
    } else if (!emailRegex.test(formData.contactEmail.trim())) {
      errors.contactEmail = 'Please enter a valid email address (e.g. contact@artisteviva.com).';
    }

    const phoneClean = (formData.whatsappNumber || '').replace(/[\s\-()]/g, '');
    const phoneRegex = /^\+?[1-9]\d{6,14}$/;
    if (!phoneClean) {
      errors.whatsappNumber = 'WhatsApp phone number is required.';
    } else if (!phoneRegex.test(phoneClean)) {
      errors.whatsappNumber =
        'Please enter a valid international phone number with country code (e.g. +91 98765 43210).';
    }

    if (formData.defaultWhatsappMessage && formData.defaultWhatsappMessage.length > 500) {
      errors.defaultWhatsappMessage = 'Default message must not exceed 500 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save settings');
      }

      showBanner('success', 'Contact settings updated successfully! Changes are live across the website.');
      if (data.diagnostics) setDiagnostics(data.diagnostics);
      emitLiveSync(['contact_settings']);
      if (onSettingsUpdated) {
        onSettingsUpdated(data.settings);
      }
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to update contact settings');
    } finally {
      setSaving(false);
    }
  };

  const applyGmailPreset = () => {
    setMailForm((prev) => ({
      ...prev,
      provider: 'smtp',
      smtpHost: 'smtp.gmail.com',
      smtpPort: 587,
      smtpSecure: false,
      smtpUser: prev.smtpUser || formData.contactEmail || '',
    }));
  };

  const handleSaveMailSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMail(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mailOnly: true,
          mailSettings: {
            provider: mailForm.provider,
            smtpHost: mailForm.smtpHost,
            smtpPort: Number(mailForm.smtpPort) || 587,
            smtpSecure: mailForm.smtpSecure,
            smtpUser: mailForm.smtpUser,
            smtpPass: mailForm.smtpPass || undefined,
            smtpFrom: mailForm.smtpFrom,
            resendApiKey: mailForm.resendApiKey || undefined,
            resendFrom: mailForm.resendFrom,
            sendCustomerBills: mailForm.sendCustomerBills,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save mail connection');
      }
      if (data.diagnostics) setDiagnostics(data.diagnostics);
      if (data.mailSettings) {
        setMailForm((prev) => ({
          ...prev,
          smtpPass: '',
          hasSmtpPass: Boolean(data.mailSettings.hasSmtpPass),
          smtpPassSource: data.mailSettings.smtpPassSource || 'none',
          resendApiKey: '',
          hasResendApiKey: Boolean(data.mailSettings.hasResendApiKey),
          resendKeySource: data.mailSettings.resendKeySource || 'none',
        }));
      }
      showBanner('success', 'Direct mail settings saved! Customer bills & owner alerts will use this connection.');
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to save direct mail settings');
    } finally {
      setSavingMail(false);
    }
  };

  const handleSendTestMail = async () => {
    const target = (testEmailTarget || formData.contactEmail || '').trim();
    if (!target || !target.includes('@')) {
      showBanner('error', 'Enter a valid recipient email address for the test.');
      return;
    }
    setTestingMail(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testEmail: target }),
      });
      const data = await res.json();
      if (data.diagnostics) setDiagnostics(data.diagnostics);
      if (!res.ok || !data.success) {
        const msg = data.message || data.error || 'Test email failed.';
        setTestResult({ ok: false, msg });
        showBanner('error', msg);
      } else {
        const msg = data.message || `Test email sent to ${target}`;
        setTestResult({ ok: true, msg });
        showBanner('success', msg);
      }
    } catch (err: any) {
      const msg = err.message || 'Failed to run mail test.';
      setTestResult({ ok: false, msg });
      showBanner('error', msg);
    } finally {
      setTestingMail(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header Info */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm shadow-xs">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
              Website Contact Configuration
            </span>
            <h2 className="font-serif text-2xl text-[#171717] font-normal mt-1">
              Owner-Managed Contact &amp; Concierge Settings
            </h2>
            <p className="text-xs text-[#6F6A60] mt-1 leading-relaxed">
              Updates saved here are immediately active across all public website touchpoints—including the header, footer, contact page, and WhatsApp concierge buttons—without requiring any code redeployment.
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#B99A5B]/15 border border-[#B99A5B]/30 flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5 text-[#B99A5B]" />
          </div>
        </div>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSave} className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 sm:p-8 rounded-sm space-y-6 shadow-xs">
        <h3 className="font-serif text-lg text-[#171717] border-b border-[#E8E1D4] pb-3 flex items-center gap-2">
          <span>Public Contact Information</span>
        </h3>

        {/* Contact Email Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#6F6A60]">
            Public Contact Email Address <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#6F6A60] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={formData.contactEmail}
              onChange={(e) => {
                setFormData({ ...formData, contactEmail: e.target.value });
                if (fieldErrors.contactEmail) setFieldErrors({ ...fieldErrors, contactEmail: '' });
              }}
              placeholder="e.g. contact@artisteviva.com"
              className={`w-full bg-[#FAF8F2] border rounded-sm pl-10 pr-4 py-2.5 text-xs text-[#171717] placeholder-[#6F6A60]/60 focus:outline-none transition-colors ${
                fieldErrors.contactEmail ? 'border-red-500' : 'border-[#E8E1D4] focus:border-[#B99A5B]'
              }`}
            />
          </div>
          {fieldErrors.contactEmail ? (
            <p className="text-[11px] text-red-600">{fieldErrors.contactEmail}</p>
          ) : (
            <p className="text-[11px] text-[#6F6A60]/80">
              Inquiries and customer questions will be routed to this email address when email dispatch is enabled.
            </p>
          )}
        </div>

        {/* Concierge Phone Number Field */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#6F6A60]">
            Concierge Phone Number (with Country Code) <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-[#6F6A60] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={formData.whatsappNumber}
              onChange={(e) => {
                setFormData({ ...formData, whatsappNumber: e.target.value });
                if (fieldErrors.whatsappNumber) setFieldErrors({ ...fieldErrors, whatsappNumber: '' });
              }}
              placeholder="e.g. +91 98765 43210"
              className={`w-full bg-[#FAF8F2] border rounded-sm pl-10 pr-4 py-2.5 text-xs text-[#171717] placeholder-[#6F6A60]/60 focus:outline-none transition-colors ${
                fieldErrors.whatsappNumber ? 'border-red-500' : 'border-[#E8E1D4] focus:border-[#B99A5B]'
              }`}
            />
          </div>
          {fieldErrors.whatsappNumber ? (
            <p className="text-[11px] text-red-600">{fieldErrors.whatsappNumber}</p>
          ) : (
            <p className="text-[11px] text-[#6F6A60]/80">
              Must include international country code (e.g. +91 for India). Used for customer phone inquiries.
            </p>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-[#B99A5B] hover:bg-[#A38548] text-[#171717] font-bold text-xs uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-xs"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-[#171717] border-t-transparent rounded-full animate-spin" />
                <span>Saving Settings...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Contact Settings</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Direct Mail & Automated Order Bill Dispatch */}
      <form onSubmit={handleSaveMailSettings} className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 sm:p-8 rounded-sm space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E1D4] pb-3">
          <div>
            <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
              Direct Mail &amp; Automated Billing
            </span>
            <h3 className="font-serif text-lg text-[#171717] font-normal">
              Connect Mail Server (Customer Order Bills &amp; Owner Alerts)
            </h3>
          </div>
          {diagnostics?.email.configured ? (
            <span className="px-2.5 py-1 bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold rounded-sm self-start sm:self-auto">
              Connected: {diagnostics.email.provider}
            </span>
          ) : (
            <span className="px-2.5 py-1 bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-bold rounded-sm self-start sm:self-auto">
              Not Connected Yet
            </span>
          )}
        </div>

        <p className="text-xs text-[#6F6A60] leading-relaxed">
          Connect your Gmail App Password, custom domain SMTP, or Resend API directly below. As soon as an order is placed or paid, an itemized <strong>Order Details &amp; Bill Email</strong> is automatically mailed directly to the customer as well as your owner inbox.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F2] border border-[#E8E1D4] p-3 rounded-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#171717]">Mail Provider:</span>
            {(['auto', 'smtp', 'resend'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setMailForm({ ...mailForm, provider: mode })}
                className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${
                  mailForm.provider === mode
                    ? 'bg-[#171717] text-[#FFFFFF] border-[#171717]'
                    : 'bg-[#FFFFFF] text-[#6F6A60] border-[#E8E1D4] hover:border-[#B99A5B]'
                }`}
              >
                {mode === 'auto' ? 'Auto' : mode === 'smtp' ? 'SMTP / Gmail' : 'Resend API'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={applyGmailPreset}
            className="text-[11px] font-semibold text-[#8C6D2B] hover:text-[#171717] underline cursor-pointer"
          >
            Fill Gmail SMTP Preset (smtp.gmail.com:587)
          </button>
        </div>

        {mailForm.provider !== 'resend' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6F6A60]">
                SMTP Host
              </label>
              <input
                type="text"
                value={mailForm.smtpHost}
                onChange={(e) => setMailForm({ ...mailForm, smtpHost: e.target.value })}
                placeholder="smtp.gmail.com"
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6F6A60]">
                  SMTP Port
                </label>
                <input
                  type="number"
                  value={mailForm.smtpPort}
                  onChange={(e) => {
                    const p = Number(e.target.value) || 587;
                    setMailForm({ ...mailForm, smtpPort: p, smtpSecure: p === 465 });
                  }}
                  placeholder="587"
                  className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] focus:outline-none"
                />
              </div>
              <div className="space-y-1 flex flex-col justify-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs text-[#171717] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mailForm.smtpSecure}
                    onChange={(e) => setMailForm({ ...mailForm, smtpSecure: e.target.checked })}
                    className="accent-[#B99A5B]"
                  />
                  <span>SSL / TLS (Port 465)</span>
                </label>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6F6A60]">
                SMTP Email / Username
              </label>
              <input
                type="text"
                value={mailForm.smtpUser}
                onChange={(e) => setMailForm({ ...mailForm, smtpUser: e.target.value })}
                placeholder="you@gmail.com"
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6F6A60]">
                SMTP Password / App Password {mailForm.hasSmtpPass && <span className="text-emerald-700 font-normal">(Saved)</span>}
              </label>
              <input
                type="password"
                value={mailForm.smtpPass}
                onChange={(e) => setMailForm({ ...mailForm, smtpPass: e.target.value })}
                placeholder={mailForm.hasSmtpPass ? 'Saved — leave blank to keep current password' : '16-char Gmail App Password'}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] focus:outline-none"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6F6A60]">
                Sender Display Name &amp; From Email (Optional)
              </label>
              <input
                type="text"
                value={mailForm.smtpFrom}
                onChange={(e) => setMailForm({ ...mailForm, smtpFrom: e.target.value })}
                placeholder='"Artiste Viva" <orders@artisteviva.com>'
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] focus:outline-none"
              />
            </div>
          </div>
        )}

        {mailForm.provider !== 'smtp' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E8E1D4]">
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6F6A60]">
                Resend API Key {mailForm.hasResendApiKey && <span className="text-emerald-700 font-normal">(Saved)</span>}
              </label>
              <input
                type="password"
                value={mailForm.resendApiKey}
                onChange={(e) => setMailForm({ ...mailForm, resendApiKey: e.target.value })}
                placeholder={mailForm.hasResendApiKey ? 'Saved — leave blank to keep current key' : 're_123456...'}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6F6A60]">
                Resend Verified From Address (Optional)
              </label>
              <input
                type="text"
                value={mailForm.resendFrom}
                onChange={(e) => setMailForm({ ...mailForm, resendFrom: e.target.value })}
                placeholder="Artiste Viva <orders@yourdomain.com>"
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] focus:outline-none"
              />
            </div>
          </div>
        )}

        <label className="flex items-start gap-2.5 p-3 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm cursor-pointer">
          <input
            type="checkbox"
            checked={mailForm.sendCustomerBills}
            onChange={(e) => setMailForm({ ...mailForm, sendCustomerBills: e.target.checked })}
            className="mt-0.5 accent-[#B99A5B]"
          />
          <span className="text-xs text-[#171717]">
            <strong>Mail Order Details &amp; Itemized Bill Directly to Customer:</strong> Automatically send an official invoice/receipt to the buyer&apos;s email when an order is placed or verified.
          </span>
        </label>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E8E1D4]">
          <div className="flex flex-1 items-center gap-2">
            <input
              type="email"
              value={testEmailTarget}
              onChange={(e) => setTestEmailTarget(e.target.value)}
              placeholder="Recipient for test email"
              className="flex-1 max-w-xs bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSendTestMail}
              disabled={testingMail}
              className="px-4 py-2 bg-[#171717] hover:bg-[#333333] text-[#FFFFFF] font-bold text-xs uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{testingMail ? 'Sending...' : 'Send Test Email'}</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={savingMail}
            className="px-6 py-2.5 bg-[#B99A5B] hover:bg-[#A38548] text-[#171717] font-bold text-xs uppercase tracking-wider rounded-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-xs"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{savingMail ? 'Saving...' : 'Save Mail Connection'}</span>
          </button>
        </div>

        {testResult && (
          <div
            className={`p-3 rounded-sm border text-xs flex items-center gap-2 ${
              testResult.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-red-50 border-red-300 text-red-700'
            }`}
          >
            {testResult.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{testResult.msg}</span>
          </div>
        )}
      </form>

      {/* Automated Notifications Diagnostics Section */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 sm:p-8 rounded-sm space-y-5 shadow-xs">
        <div className="border-b border-[#E8E1D4] pb-3">
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            Automated Delivery Integrations
          </span>
          <h3 className="font-serif text-lg text-[#171717] font-normal">
            Email &amp; WhatsApp Notification Services Status
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Email Status Card */}
          <div className="p-4 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#171717] flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#B99A5B]" />
                Email Alerts
              </span>
              {diagnostics?.email.configured ? (
                <span className="px-2 py-0.5 bg-emerald-100 border border-emerald-300 text-emerald-800 text-[10px] font-bold rounded-sm">
                  Active ({diagnostics.email.provider})
                </span>
              ) : (
                <span className="px-2 py-0.5 bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-bold rounded-sm">
                  Not Configured
                </span>
              )}
            </div>
            <p className="text-xs text-[#6F6A60] leading-relaxed">
              {diagnostics?.email.configured
                ? `Automatic order bills and owner alerts are active via ${diagnostics.email.provider} (Owner inbox: ${formData.contactEmail}).`
                : 'Orders and inquiries are saved in this Owner Console. Connect your SMTP / Gmail App Password or Resend API Key above to automatically email customer order bills and owner alerts.'}
            </p>
            {!diagnostics?.email.configured && (
              <div className="text-[11px] font-mono bg-[#FFFFFF] p-2.5 rounded-sm border border-[#E8E1D4] text-[#6F6A60] space-y-1">
                <p className="text-[#B99A5B] font-bold">Configure above OR in .env.local:</p>
                <p>SMTP_HOST=smtp.gmail.com • SMTP_PORT=587</p>
                <p>SMTP_USER=you@gmail.com • SMTP_PASS=app_password</p>
              </div>
            )}
          </div>

          {/* Razorpay Gateway Status Card */}
          <div className="p-4 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#171717] flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#B99A5B]" />
                Razorpay Payment Gateway
              </span>
              <span className="px-2 py-0.5 bg-emerald-100 border border-emerald-300 text-emerald-800 text-[10px] font-bold rounded-sm">
                Active &amp; Connected
              </span>
            </div>
            <p className="text-xs text-[#6F6A60] leading-relaxed">
              Razorpay checkout is connected across Custom Portrait Commissions, Project Quotes, and Shop Checkout. Customers can pay instantly via UPI (GPay, PhonePe, Paytm), Cards, and NetBanking with automated escrow updates.
            </p>
            <div className="text-[11px] font-mono bg-[#FFFFFF] p-2.5 rounded-sm border border-[#E8E1D4] text-[#6F6A60] space-y-1">
              <p className="text-[#B99A5B] font-bold">Gateway Credentials (.env.local):</p>
              <p>NEXT_PUBLIC_RAZORPAY_KEY_ID</p>
              <p>RAZORPAY_KEY_SECRET</p>
              <p className="text-emerald-700 text-[10px] font-sans font-semibold">✓ Test sandbox fallback &amp; live production ready</p>
            </div>
            {onNavigateToPayments && (
              <button
                type="button"
                onClick={onNavigateToPayments}
                className="mt-2 w-full py-2 bg-[#B99A5B] hover:bg-[#A38548] text-[#171717] font-bold text-xs uppercase tracking-wider rounded-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Configure &amp; Edit Payment Options →</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
