"use client";
import React, { useState } from 'react';
import {
  CreditCard,
  ShieldCheck,
  Save,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import { PaymentSettings } from '@/lib/db';
import { emitLiveSync } from '@/lib/liveSync';

interface Props {
  initialSettings: PaymentSettings;
  onSettingsUpdated?: (newSettings: PaymentSettings) => void;
  showBanner: (type: 'success' | 'error', message: string) => void;
}

export default function PaymentSettingsSection({
  initialSettings,
  onSettingsUpdated,
  showBanner,
}: Props) {
  const [formData, setFormData] = useState<PaymentSettings>({
    ...initialSettings,
    bankTransferEnabled: false,
    codEnabled: false,
  });

  const [saving, setSaving] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const errors: { [key: string]: string } = {};

    if (formData.razorpayEnabled && !formData.razorpayKeyId.trim()) {
      errors.razorpayKeyId = 'Razorpay Key ID is required when online gateway is enabled.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        ...formData,
        bankTransferEnabled: false,
        codEnabled: false,
      };

      const res = await fetch('/api/admin/payment-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save payment settings');
      }

      showBanner(
        'success',
        'Razorpay payment settings updated successfully! Changes are live across all checkout touchpoints.'
      );
      emitLiveSync(['payment_settings']);
      if (onSettingsUpdated) {
        onSettingsUpdated(data.settings);
      }
    } catch (err: any) {
      showBanner('error', err.message || 'Failed to update payment settings');
    } finally {
      setSaving(false);
    }
  };

  const trimmedKeyId = (formData.razorpayKeyId || '').trim();
  const trimmedKeySecret = (formData.razorpayKeySecret || '').trim();
  const isPlaceholderKeyId =
    !trimmedKeyId ||
    trimmedKeyId.startsWith('rzp_test_ArtisteViva') ||
    trimmedKeyId.includes('your_razorpay') ||
    trimmedKeyId === 'rzp_test_EditedKey2026';
  const isPlaceholderSecret =
    !trimmedKeySecret ||
    trimmedKeySecret.startsWith('art_viva_razorpay_secret') ||
    trimmedKeySecret.includes('your_razorpay');
  const isSandboxMode = isPlaceholderKeyId || isPlaceholderSecret;
  const hasMismatchedKeys = isPlaceholderKeyId !== isPlaceholderSecret;
  const isLiveKey = !isSandboxMode && trimmedKeyId.startsWith('rzp_live_');
  const isTestKey = !isSandboxMode && trimmedKeyId.startsWith('rzp_test_');

  return (
    <div className="space-y-8 max-w-5xl text-left">
      {/* 1. Header Placard */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Owner Financial Controls</span>
            </div>
            <h2 className="font-serif text-2xl text-[#171717] font-normal mt-1">
              Razorpay Payment Gateway Settings
            </h2>
            <p className="text-xs text-[#6F6A60] mt-1 leading-relaxed max-w-3xl">
              Manage your live Razorpay merchant credentials, currency, and escrow deposit policies. All customer checkouts and commission payments are routed exclusively through Razorpay.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-sm border ${
                formData.razorpayEnabled
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-zinc-100 text-zinc-600 border-zinc-300'
              }`}
            >
              Razorpay: {formData.razorpayEnabled ? 'Active' : 'Off'}
            </span>
            <span
              className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-sm border ${
                isSandboxMode
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300'
              }`}
            >
              {isSandboxMode ? 'Built-in Sandbox Mode' : isLiveKey ? 'Live Production API' : 'Razorpay Test API'}
            </span>
            <span className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-sm border bg-[#FAF8F2] text-[#8C6D2B] border-[#E8E1D4]">
              Escrow: {formData.depositPercentage || 100}%
            </span>
          </div>
        </div>

        {hasMismatchedKeys ? (
          <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-red-800">
            <strong>Action Required:</strong> Only one Razorpay credential appears customized while the other is still a placeholder. Enter <strong>both</strong> your Key ID and Key Secret from Razorpay Dashboard together, or checkout will remain in Sandbox Mode.
          </div>
        ) : isSandboxMode ? (
          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-sm text-xs text-amber-900">
            <strong>Sandbox Test Checkout Active:</strong> Payments currently run in built-in local Sandbox Mode (`rzp_test_ArtisteVivaKey2026`). Replace both Key ID and Key Secret with your credentials from <code>dashboard.razorpay.com/app/keys</code> to launch the live Razorpay Checkout SDK.
          </div>
        ) : null}
      </div>

      {/* 2. Main Edit Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* SECTION A: Razorpay Gateway Configuration */}
        <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 sm:p-8 rounded-sm space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E1D4] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#B99A5B]/15 border border-[#B99A5B]/30 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5 text-[#8C6D2B]" />
              </div>
              <div>
                <h3 className="font-serif text-lg text-[#171717] font-semibold">
                  Razorpay Online Payment Gateway
                </h3>
                <p className="text-xs text-[#6F6A60]">
                  Exclusive instant checkout via UPI, Cards, and NetBanking inside Razorpay with automated server signature verification
                </p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 cursor-pointer self-start sm:self-auto bg-[#FAF8F2] px-3.5 py-1.5 rounded-sm border border-[#E8E1D4]">
              <input
                type="checkbox"
                checked={formData.razorpayEnabled}
                onChange={(e) => setFormData({ ...formData, razorpayEnabled: e.target.checked })}
                className="w-4 h-4 accent-[#B99A5B] cursor-pointer"
              />
              <span className="text-xs font-bold text-[#171717]">
                {formData.razorpayEnabled ? 'Gateway Enabled' : 'Gateway Disabled'}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Key ID */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#6F6A60]">
                  Razorpay Key ID <span className="text-red-600">*</span>
                </label>
                {isLiveKey && (
                  <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-xs font-bold">
                    PRODUCTION KEY
                  </span>
                )}
                {isTestKey && (
                  <span className="text-[10px] font-mono text-amber-800 bg-amber-100 px-2 py-0.5 rounded-xs font-bold">
                    TEST / SANDBOX KEY
                  </span>
                )}
              </div>
              <input
                type="text"
                value={formData.razorpayKeyId}
                onChange={(e) => {
                  setFormData({ ...formData, razorpayKeyId: e.target.value });
                  if (fieldErrors.razorpayKeyId) setFieldErrors({ ...fieldErrors, razorpayKeyId: '' });
                }}
                placeholder="e.g. rzp_live_xxxxxxxx or rzp_test_xxxxxxxx"
                className={`w-full bg-[#FAF8F2] border rounded-sm px-3.5 py-2.5 text-xs text-[#171717] font-mono focus:outline-none transition-colors ${
                  fieldErrors.razorpayKeyId ? 'border-red-500' : 'border-[#E8E1D4] focus:border-[#B99A5B]'
                }`}
              />
              {fieldErrors.razorpayKeyId ? (
                <p className="text-[11px] text-red-600">{fieldErrors.razorpayKeyId}</p>
              ) : (
                <p className="text-[11px] text-[#6F6A60]/80">
                  Public merchant identifier provided on your Razorpay dashboard (API Keys tab).
                </p>
              )}
            </div>

            {/* Key Secret */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6F6A60]">
                Razorpay Key Secret <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  type={showSecret ? 'text' : 'password'}
                  value={formData.razorpayKeySecret || ''}
                  onChange={(e) => setFormData({ ...formData, razorpayKeySecret: e.target.value })}
                  placeholder="Enter secret key from Razorpay dashboard"
                  className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm pl-3.5 pr-10 py-2.5 text-xs text-[#171717] font-mono focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F6A60] hover:text-[#171717] cursor-pointer"
                >
                  {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[#6F6A60]/80">
                🔒 Kept confidential on the server. Used to generate and verify Razorpay payment order signatures.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6F6A60] mb-1">
                Default Currency
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] font-mono focus:outline-none"
              >
                <option value="INR">INR (₹ Indian Rupee)</option>
                <option value="USD">USD ($ US Dollar)</option>
                <option value="EUR">EUR (€ Euro)</option>
                <option value="GBP">GBP (£ British Pound)</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.upiEnabled}
                  onChange={(e) => setFormData({ ...formData, upiEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#B99A5B] cursor-pointer"
                />
                <span className="text-xs text-[#171717] font-semibold">UPI in Razorpay</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.cardsEnabled}
                  onChange={(e) => setFormData({ ...formData, cardsEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#B99A5B] cursor-pointer"
                />
                <span className="text-xs text-[#171717] font-semibold">Credit &amp; Debit Cards</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.netbankingEnabled}
                  onChange={(e) => setFormData({ ...formData, netbankingEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#B99A5B] cursor-pointer"
                />
                <span className="text-xs text-[#171717] font-semibold">NetBanking in Razorpay</span>
              </label>
            </div>
          </div>
        </div>

        {/* SECTION B: Commission Escrow Policy */}
        <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 rounded-sm space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#8C6D2B]" />
              <h3 className="font-serif text-base text-[#171717] font-semibold">
                Commission Escrow Policy
              </h3>
            </div>
            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-[#8C6D2B]">
              Protection Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6F6A60] mb-1">
                Commission Deposit Milestone
              </label>
              <select
                value={formData.depositPercentage}
                onChange={(e) => setFormData({ ...formData, depositPercentage: Number(e.target.value) })}
                className="w-full bg-[#FAF8F2] border border-[#E8E1D4] focus:border-[#B99A5B] rounded-sm px-3 py-2 text-xs text-[#171717] font-mono focus:outline-none"
              >
                <option value={100}>100% Escrow Upfront (Safe Lock in Atelier Custody)</option>
                <option value={50}>50% Initial Advance + 50% on Final Artwork Approval</option>
              </select>
              <p className="text-[11px] text-[#6F6A60]/80 mt-1">
                Controls payment schedule displayed on custom portraits and project quotes.
              </p>
            </div>

            <div className="pt-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.escrowBadgeEnabled}
                  onChange={(e) => setFormData({ ...formData, escrowBadgeEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#B99A5B] cursor-pointer"
                />
                <span className="text-xs text-[#171717] font-semibold">
                  Display &quot;100% Escrow Protected&quot; Trust Seal on Checkout
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-[#6F6A60] font-mono">
            Last Updated: {formData.updatedAt ? new Date(formData.updatedAt).toLocaleString('en-IN') : 'Just now'}
          </p>

          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 bg-[#B99A5B] hover:bg-[#A38548] text-[#171717] font-bold text-xs uppercase tracking-wider rounded-sm transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-md"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-[#171717] border-t-transparent rounded-full animate-spin" />
                <span>Saving Razorpay Settings...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Payment Settings</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
