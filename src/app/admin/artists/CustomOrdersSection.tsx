"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  XCircle,
  Check,
  ChevronRight,
  User,
  CreditCard,
  History,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Eye,
  X,
  Upload,
} from "lucide-react";
import type { CustomPortraitOrder } from "@/lib/db";
import { emitLiveSync, subscribeLiveSync } from "@/lib/liveSync";

interface Props {
  initialOrders: CustomPortraitOrder[];
  initialStats: any;
  ownerEmail: string;
}

export default function CustomOrdersSection({ initialOrders, initialStats, ownerEmail }: Props) {
  const [orders, setOrders] = useState<CustomPortraitOrder[]>(initialOrders);
  const [stats, setStats] = useState<any>(initialStats);

  React.useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  React.useEffect(() => {
    setStats(initialStats);
  }, [initialStats]);
  const [currentSection, setCurrentSection] = useState<
    "inquiries" | "payment_pending" | "confirmed_register" | "ongoing_artwork" | "out_for_delivery" | "completed" | "rejected"
  >("inquiries");

  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<CustomPortraitOrder | null>(null);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  // Action Modals
  const [actionType, setActionType] = useState<string | null>(null);
  const [actionOrder, setActionOrder] = useState<CustomPortraitOrder | null>(null);
  const [approvedPriceInput, setApprovedPriceInput] = useState<number>(3000);
  const [rejectionReasonInput, setRejectionReasonInput] = useState<string>("");
  const [paymentAmountInput, setPaymentAmountInput] = useState<number>(3000);
  const [paymentTxnInput, setPaymentTxnInput] = useState<string>("");
  const [progressStageInput, setProgressStageInput] = useState<string>("in_progress");
  const [progressPreviewInput, setProgressPreviewInput] = useState<string>("");
  const [courierNameInput, setCourierNameInput] = useState<string>("BlueDart Express");
  const [trackingIdInput, setTrackingIdInput] = useState<string>("");
  const [failureReasonInput, setFailureReasonInput] = useState<string>("");
  const [expectedCompletionInput, setExpectedCompletionInput] = useState<string>("");
  const [actionNotesInput, setActionNotesInput] = useState<string>("");
  const [uploadingProgressPhoto, setUploadingProgressPhoto] = useState<boolean>(false);
  const [submittingAction, setSubmittingAction] = useState(false);
  const [actionError, setActionError] = useState("");

  const handleUploadProgressPhoto = async (file: File) => {
    setUploadingProgressPhoto(true);
    setActionError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      setProgressPreviewInput(data.url);
    } catch (err: any) {
      setActionError(err.message || "Photo upload failed");
    } finally {
      setUploadingProgressPhoto(false);
    }
  };

  const refreshOrders = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders/custom?status=all", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setOrders(data.orders || []);
        setStats(data.stats || {});
      }
    } catch (err) {
      console.error("Failed to refresh custom orders:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    return subscribeLiveSync(["orders", "all"], refreshOrders);
  }, [refreshOrders]);

  // Filter orders by active workflow section
  const sectionOrders = orders.filter((ord) => {
    switch (currentSection) {
      case "inquiries":
        return ord.status === "inquiry";
      case "payment_pending":
        return ord.status === "payment_pending";
      case "confirmed_register":
        // Permanent register of all confirmed custom commissions
        return (
          ord.paymentStatus === "verified" ||
          ["confirmed", "in_progress", "review", "approved_for_dispatch", "out_for_delivery", "completed", "failed"].includes(ord.status)
        );
      case "ongoing_artwork":
        return ["confirmed", "in_progress", "review", "approved_for_dispatch"].includes(ord.status);
      case "out_for_delivery":
        return ord.status === "out_for_delivery";
      case "completed":
        return ord.status === "completed";
      case "rejected":
        return ord.status === "rejected";
      default:
        return true;
    }
  });

  // Apply search query across Order ID, customer, artist, title
  const displayedOrders = sectionOrders.filter((ord) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      ord.orderId.toLowerCase().includes(q) ||
      ord.customerName.toLowerCase().includes(q) ||
      ord.customerEmail.toLowerCase().includes(q) ||
      ord.artistName.toLowerCase().includes(q) ||
      ord.title.toLowerCase().includes(q)
    );
  });

  // Action open helpers
  const openActionModal = (order: CustomPortraitOrder, type: string) => {
    setActionOrder(order);
    setActionType(type);
    setActionError("");
    setActionNotesInput("");
    setExpectedCompletionInput(order.expectedCompletionDate || "");

    if (type === "approve") {
      setApprovedPriceInput(order.quotedPrice || 3500);
    } else if (type === "reject") {
      setRejectionReasonInput("");
    } else if (type === "verify_payment") {
      setPaymentAmountInput(order.paymentAmount || order.approvedPrice || order.quotedPrice || 3500);
      setPaymentTxnInput(order.paymentTransactionRef || `TXN-VERIFIED-${Date.now().toString().slice(-6)}`);
    } else if (type === "update_progress" || type === "progress") {
      setProgressStageInput(order.status === "confirmed" ? "in_progress" : order.status);
      setProgressPreviewInput(order.progressPreviewImage || "");
    } else if (type === "dispatch") {
      setCourierNameInput(order.courierName || "BlueDart Express");
      setTrackingIdInput(order.trackingId || `BD-${Math.floor(10000000 + Math.random() * 90000000)}`);
    } else if (type === "fail") {
      setFailureReasonInput("");
    }
  };

  const handleExecuteAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionOrder || !actionType) return;
    setSubmittingAction(true);
    setActionError("");

    let payload: any = { action: actionType, notes: actionNotesInput };

    if (actionType === "approve") {
      payload.approvedPrice = approvedPriceInput;
      payload.expectedCompletionDate = expectedCompletionInput.trim() || undefined;
    } else if (actionType === "reject") {
      payload.rejectionReason = rejectionReasonInput;
    } else if (actionType === "verify_payment") {
      payload.paymentAmount = paymentAmountInput;
      payload.paymentTransactionRef = paymentTxnInput;
      payload.expectedCompletionDate = expectedCompletionInput.trim() || undefined;
    } else if (actionType === "update_progress") {
      payload.progress = progressStageInput;
      payload.progressPreviewImage = progressPreviewInput;
      payload.expectedCompletionDate = expectedCompletionInput.trim() || undefined;
    } else if (actionType === "update_completion_time") {
      payload.expectedCompletionDate = expectedCompletionInput.trim();
    } else if (actionType === "dispatch") {
      if (!courierNameInput.trim()) {
        setActionError("Courier name is required");
        setSubmittingAction(false);
        return;
      }
      payload.courierName = courierNameInput.trim();
      payload.trackingId = trackingIdInput.trim();
    } else if (actionType === "deliver") {
      payload.deliveryDate = new Date().toISOString();
    } else if (actionType === "fail") {
      if (!failureReasonInput.trim()) {
        setActionError("A failure reason is required");
        setSubmittingAction(false);
        return;
      }
      payload.failureReason = failureReasonInput.trim();
    }

    try {
      const res = await fetch(`/api/admin/orders/custom/${actionOrder.orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      setActionType(null);
      setActionOrder(null);
      emitLiveSync(["orders"]);
      await refreshOrders();
    } catch (err: any) {
      setActionError(err.message || "Failed to execute action");
    } finally {
      setSubmittingAction(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* 1. Permanent Stats & Reporting Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-[#6F6A60] tracking-wider block">Total Inquiries</span>
          <span className="text-xl font-bold font-serif text-[#171717]">{stats?.totalInquiries || 0}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider block">Payment Pending</span>
          <span className="text-xl font-bold font-serif text-amber-800">{stats?.paymentPending || 0}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-[#B99A5B] tracking-wider block">Confirmed Orders</span>
          <span className="text-xl font-bold font-serif text-[#B99A5B]">{stats?.confirmedOrders || 0}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider block">Artwork in Progress</span>
          <span className="text-xl font-bold font-serif text-blue-800">{stats?.ongoingArtwork || 0}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider block">Completed</span>
          <span className="text-xl font-bold font-serif text-emerald-800">{stats?.completed || 0}</span>
        </div>
      </div>

      {/* 2. Workflow Section Tabs */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-3 rounded-sm shadow-2xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#E8E1D4] pb-3">
          <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
            {[
              { id: "inquiries", label: "Custom Requests", count: stats?.inquiries || 0 },
              { id: "payment_pending", label: "Payment Pending", count: stats?.paymentPending || 0 },
              { id: "ongoing_artwork", label: "Ongoing Artwork", count: stats?.ongoingArtwork || 0 },
              { id: "out_for_delivery", label: "Out for Delivery", count: stats?.outForDelivery || 0 },
              { id: "completed", label: "Order Completed", count: stats?.completed || 0 },
              { id: "confirmed_register", label: "Confirmed Custom Orders", count: stats?.confirmedOrders || 0, badge: "Permanent" },
              { id: "rejected", label: "Rejected Requests", count: stats?.rejected || 0 },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCurrentSection(tab.id as any)}
                className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 ${
                  currentSection === tab.id
                    ? "bg-[#B99A5B] text-[#171717] font-bold shadow-xs"
                    : "text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]"
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  currentSection === tab.id ? "bg-[#171717] text-[#FAF8F2]" : "bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4]"
                }`}>
                  {tab.count}
                </span>
                {tab.badge && (
                  <span className="text-[9px] uppercase tracking-tighter bg-emerald-700 text-white px-1 py-0.2 rounded-2xs font-sans">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Search Box on every section */}
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6F6A60]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order ID (AV-ORD-...)..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#FAF8F2] border border-[#E8E1D4] text-xs text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B]"
            />
          </div>
        </div>

        {/* Section Headline */}
        <div className="flex items-center justify-between text-xs text-[#6F6A60] px-1">
          <p>
            Viewing <strong>{displayedOrders.length}</strong> orders in <span className="font-semibold text-[#171717] uppercase">{currentSection.replace(/_/g, " ")}</span>
          </p>
          {loading && <span className="text-[#B99A5B] flex items-center gap-1">Refreshing records...</span>}
        </div>
      </div>

      {/* 3. Orders List View */}
      {displayedOrders.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm space-y-3">
          <FileText className="w-10 h-10 text-[#E8E1D4] mx-auto stroke-[1]" />
          <h4 className="font-serif text-lg text-[#171717]">No Orders in This View</h4>
          <p className="text-xs text-[#6F6A60]">
            {searchQuery ? `No records matched "${searchQuery}". Clear search to view all.` : "No custom commissions currently in this stage."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedOrders.map((ord) => (
            <div
              key={ord.orderId}
              className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-sm shadow-xs space-y-4 hover:border-[#B99A5B]/60 transition-colors"
            >
              {/* Row Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8E1D4] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-[#B99A5B] bg-[#FAF8F2] px-2 py-0.5 border border-[#B99A5B]/30 rounded-sm">
                    {ord.orderId}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-sm font-semibold uppercase ${
                    ord.status === "completed" ? "bg-emerald-100 text-emerald-800" :
                    ord.status === "rejected" ? "bg-red-100 text-red-800" :
                    ord.status === "failed" ? "bg-rose-100 text-rose-800" :
                    ord.status === "payment_pending" ? "bg-amber-100 text-amber-800" :
                    "bg-blue-50 text-blue-800"
                  }`}>
                    {ord.status.replace(/_/g, " ")}
                  </span>
                  <span className="text-[10px] text-[#6F6A60]">
                    Payment: <strong className={ord.paymentStatus === "verified" ? "text-emerald-700" : "text-amber-700"}>{ord.paymentStatus.toUpperCase()}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#6F6A60]">
                    Submitted: {new Date(ord.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                  <button
                    onClick={() => {
                      setSelectedOrder(ord);
                      setHistoryModalOpen(true);
                    }}
                    className="p-1.5 text-[#6F6A60] hover:text-[#B99A5B] hover:bg-[#FAF8F2] border border-transparent hover:border-[#E8E1D4] rounded-sm flex items-center gap-1 text-[11px]"
                    title="View full audit history"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Audit Trail</span>
                  </button>
                </div>
              </div>

              {/* Order Content Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                {/* Artwork Specs & Description (7 Cols) */}
                <div className="md:col-span-7 space-y-2">
                  <h3 className="font-serif text-lg text-[#171717]">{ord.title}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#6F6A60]">
                    <span>Artist: <strong className="text-[#171717]">{ord.artistName}</strong></span>
                    <span>Medium: <strong>{ord.medium}</strong></span>
                    <span>Size: <strong>{ord.size}</strong></span>
                    <span>Subjects: <strong>{ord.subjects}</strong></span>
                  </div>
                  {ord.description && (
                    <p className="text-[#6F6A60] bg-[#FAF8F2] p-2.5 rounded-sm border border-[#E8E1D4]">
                      &ldquo;{ord.description}&rdquo;
                    </p>
                  )}

                  {/* Reference Images */}
                  {ord.referenceImages && ord.referenceImages.length > 0 && (
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] text-[#6F6A60] uppercase tracking-wider font-semibold">Reference Photo:</span>
                      {ord.referenceImages.map((img, iIdx) => (
                        <a key={iIdx} href={img} target="_blank" rel="noreferrer" className="w-9 h-9 border border-[#E8E1D4] rounded-sm overflow-hidden block">
                          <img src={img} alt="Reference" className="w-full h-full object-cover" />
                        </a>
                      ))}
                    </div>
                  )}

                  {/* Failure reason if failed */}
                  {ord.status === "failed" && ord.failureReason && (
                    <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-sm text-xs">
                      <strong>Failure Reason:</strong> {ord.failureReason}
                      {ord.refundStatus && <span className="block text-[10px] mt-0.5">Refund Status: {ord.refundStatus.toUpperCase()}</span>}
                    </div>
                  )}

                  {/* Rejection reason if rejected */}
                  {ord.status === "rejected" && ord.rejectionReason && (
                    <div className="p-2.5 bg-red-50 border border-red-200 text-red-800 rounded-sm text-xs">
                      <strong>Rejection Reason:</strong> {ord.rejectionReason}
                    </div>
                  )}
                </div>

                {/* Customer Contact & Delivery Info (5 Cols) */}
                <div className="md:col-span-5 bg-[#FAF8F2] p-3.5 border border-[#E8E1D4] rounded-sm space-y-2 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#B99A5B] block">Client Contact &amp; Delivery</span>
                    <p className="font-semibold text-[#171717]">{ord.customerName}</p>
                    <p className="text-[#6F6A60]"><a href={`mailto:${ord.customerEmail}`} className="hover:underline">{ord.customerEmail}</a></p>
                    {ord.customerPhone && <p className="text-[#6F6A60]"><a href={`tel:${ord.customerPhone}`} className="hover:underline">{ord.customerPhone}</a></p>}
                    <div className="pt-1 text-[11px] text-[#171717]">
                      <span className="text-[10px] uppercase text-[#6F6A60] font-bold block">Shipping Address:</span>
                      {(ord as any).shippingAddress ? (
                        <span className="text-[#3A3530] font-mono leading-tight block">
                          {(ord as any).shippingName ? `${(ord as any).shippingName} • ` : ""}
                          {(ord as any).shippingAddress}
                          {(ord as any).shippingCity ? `, ${(ord as any).shippingCity}` : ""}
                          {(ord as any).shippingState ? `, ${(ord as any).shippingState}` : ""}
                          {(ord as any).shippingPincode ? ` - ${(ord as any).shippingPincode}` : ""}
                          {(ord as any).shippingPhone ? ` (${(ord as any).shippingPhone})` : ""}
                        </span>
                      ) : (
                        <span className="text-[#6F6A60] italic">Collected during customer Pay Now checkout</span>
                      )}
                    </div>
                    {(ord.paymentTransactionRef || ord.paymentMethod || ord.paymentDate || (ord as any).paymentDetails) && (
                      <div className="p-2.5 bg-white border border-[#B99A5B]/40 rounded-sm space-y-1 text-[11px]">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#8C6D2B] block">
                          Razorpay Payment Verification Details
                        </span>
                        <div className="flex justify-between">
                          <span className="text-[#6F6A60]">Amount:</span>
                          <strong className="text-[#171717]">₹{Number(ord.paymentAmount || ord.approvedPrice || ord.quotedPrice || 0).toLocaleString("en-IN")}</strong>
                        </div>
                        {(ord.paymentMethod || (ord as any).paymentDetails?.method) && (
                          <div className="flex justify-between">
                            <span className="text-[#6F6A60]">Method:</span>
                            <strong className="text-[#171717]">{ord.paymentMethod || (ord as any).paymentDetails?.method}</strong>
                          </div>
                        )}
                        {ord.paymentTransactionRef && (
                          <div className="flex justify-between gap-2">
                            <span className="text-[#6F6A60]">Payment ID:</span>
                            <strong className="font-mono text-[#171717] truncate">{ord.paymentTransactionRef}</strong>
                          </div>
                        )}
                        {(ord as any).razorpayOrderId && (
                          <div className="flex justify-between gap-2">
                            <span className="text-[#6F6A60]">Order ID:</span>
                            <span className="font-mono text-[#171717] truncate">{(ord as any).razorpayOrderId}</span>
                          </div>
                        )}
                        {ord.paymentDate && (
                          <div className="flex justify-between">
                            <span className="text-[#6F6A60]">Paid At:</span>
                            <span className="text-[#171717]">{new Date(ord.paymentDate).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="pt-2 border-t border-[#E8E1D4] flex justify-between text-xs">
                      <span className="text-[#6F6A60]">Approved Price:</span>
                      <span className="font-bold text-[#B99A5B]">₹{(ord.approvedPrice || ord.quotedPrice).toLocaleString("en-IN")}</span>
                    </div>
                    <div className="pt-1 flex justify-between items-center gap-2 text-[11px]">
                      <span className="text-[#6F6A60]">Est. Completion Time:</span>
                      <span className="font-semibold text-[#171717]">
                        {ord.expectedCompletionDate || "Not set yet"}
                      </span>
                    </div>
                    {ord.courierName && (
                      <div className="pt-1 text-[11px] text-blue-900">
                        Courier: <strong>{ord.courierName}</strong> {ord.trackingId && `(${ord.trackingId})`}
                      </div>
                    )}
                  </div>

                  {/* Workflow Actions based on active section */}
                  <div className="pt-3 border-t border-[#E8E1D4] flex flex-wrap gap-2">
                    {ord.status !== "rejected" && ord.status !== "failed" && ord.status !== "completed" && (
                      <button
                        onClick={() => openActionModal(ord, "update_completion_time")}
                        className="px-2.5 py-1.5 bg-[#FAF8F2] hover:bg-[#FFFFFF] border border-[#B99A5B] text-[#8C6D2B] rounded-sm font-semibold flex items-center gap-1"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{ord.expectedCompletionDate ? "Edit Completion Time" : "Set Completion Time"}</span>
                      </button>
                    )}

                    {/* INQUIRIES ACTIONS */}
                    {ord.status === "inquiry" && (
                      <>
                        <button
                          onClick={() => openActionModal(ord, "approve")}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-sm font-semibold flex items-center gap-1 shadow-2xs"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve Quote</span>
                        </button>
                        <button
                          onClick={() => openActionModal(ord, "reject")}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-sm font-semibold"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {/* PAYMENT PENDING ACTIONS */}
                    {ord.status === "payment_pending" && (
                      <>
                        <button
                          onClick={() => openActionModal(ord, "verify_payment")}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-sm font-semibold flex items-center gap-1 shadow-2xs"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Confirm Payment</span>
                        </button>
                        <button
                          onClick={() => openActionModal(ord, "reject_payment")}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-sm"
                        >
                          Reject Verification
                        </button>
                      </>
                    )}

                    {/* ONGOING ARTWORK ACTIONS */}
                    {["confirmed", "in_progress", "review", "approved_for_dispatch"].includes(ord.status) && (
                      <>
                        <button
                          onClick={() => openActionModal(ord, "update_progress")}
                          className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-[#FFFFFF] border border-[#B99A5B] text-[#B99A5B] rounded-sm font-semibold flex items-center gap-1"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Update Progress</span>
                        </button>
                        <button
                          onClick={() => openActionModal(ord, "dispatch")}
                          className="px-3 py-1.5 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] rounded-sm font-semibold flex items-center gap-1 shadow-2xs"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Mark Out for Delivery</span>
                        </button>
                      </>
                    )}

                    {/* OUT FOR DELIVERY ACTION */}
                    {ord.status === "out_for_delivery" && (
                      <button
                        onClick={() => openActionModal(ord, "deliver")}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-sm font-semibold flex items-center gap-1 shadow-2xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirm Delivered</span>
                      </button>
                    )}

                    {/* CONFIRMED REGISTER FAIL ACTION */}
                    {ord.paymentStatus === "verified" && ord.status !== "failed" && ord.status !== "completed" && (
                      <button
                        onClick={() => openActionModal(ord, "fail")}
                        className="px-2.5 py-1 text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-sm text-[11px]"
                      >
                        Mark Failed
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Action Execution Modal */}
      {actionType && actionOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] w-full max-w-md p-6 rounded-sm shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B99A5B] tracking-wider">Workflow Action</span>
                <h3 className="font-serif text-lg font-bold text-[#171717]">
                  {actionType === "approve" && `Approve Quote for ${actionOrder.orderId}`}
                  {actionType === "reject" && `Reject Inquiry ${actionOrder.orderId}`}
                  {actionType === "verify_payment" && `Verify Payment for ${actionOrder.orderId}`}
                  {actionType === "update_progress" && `Update Artwork Stage for ${actionOrder.orderId}`}
                  {actionType === "update_completion_time" && `Set Est. Completion Time for ${actionOrder.orderId}`}
                  {actionType === "dispatch" && `Dispatch Artwork for ${actionOrder.orderId}`}
                  {actionType === "deliver" && `Confirm Delivery for ${actionOrder.orderId}`}
                  {actionType === "fail" && `Record Order Failure for ${actionOrder.orderId}`}
                </h3>
              </div>
              <button onClick={() => setActionType(null)} className="text-[#6F6A60] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteAction} className="space-y-3 text-xs">
              {actionError && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-sm">{actionError}</div>
              )}

              {/* Approve Form */}
              {actionType === "approve" && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Approved Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min={500}
                      value={approvedPriceInput}
                      onChange={(e) => setApprovedPriceInput(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] font-bold focus:outline-none focus:border-[#B99A5B]"
                    />
                    <p className="text-[10px] text-[#6F6A60] mt-1">
                      Approving makes payment available to customer on their dashboard.
                    </p>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Estimated Artwork Completion Time</label>
                    <input
                      type="text"
                      value={expectedCompletionInput}
                      onChange={(e) => setExpectedCompletionInput(e.target.value)}
                      placeholder="e.g. 12–15 days or 10 June 2026"
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                    />
                  </div>
                </div>
              )}

              {/* Reject Form */}
              {actionType === "reject" && (
                <div>
                  <label className="block text-[11px] text-[#6F6A60] mb-1">Rejection Reason (Optional)</label>
                  <textarea
                    rows={3}
                    value={rejectionReasonInput}
                    onChange={(e) => setRejectionReasonInput(e.target.value)}
                    placeholder="e.g. Artist calendar fully booked; material unavailable..."
                    className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                  />
                  <p className="text-[10px] text-[#6F6A60] mt-1">
                    The reason will appear on the customer dashboard only if entered.
                  </p>
                </div>
              )}

              {/* Verify Payment Form */}
              {actionType === "verify_payment" && (
                <>
                  {(actionOrder.paymentTransactionRef || actionOrder.paymentMethod || (actionOrder as any).shippingAddress) && (
                    <div className="p-3 bg-[#FAF8F2] border border-[#B99A5B]/40 rounded-sm space-y-1 text-[11px] text-[#171717]">
                      <span className="text-[10px] font-bold uppercase text-[#8C6D2B] block">
                        Retrieved Razorpay Payment &amp; Shipping Record
                      </span>
                      {actionOrder.paymentMethod && (
                        <p>Method: <strong>{actionOrder.paymentMethod}</strong></p>
                      )}
                      {actionOrder.paymentTransactionRef && (
                        <p>Payment ID: <strong className="font-mono">{actionOrder.paymentTransactionRef}</strong></p>
                      )}
                      {actionOrder.paymentDate && (
                        <p>Timestamp: <strong>{new Date(actionOrder.paymentDate).toLocaleString("en-IN")}</strong></p>
                      )}
                      {(actionOrder as any).shippingAddress && (
                        <p>
                          Shipping: <strong>{(actionOrder as any).shippingAddress}, {(actionOrder as any).shippingCity} - {(actionOrder as any).shippingPincode}</strong>
                        </p>
                      )}
                    </div>
                  )}
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Verified Amount (₹) *</label>
                    <input
                      type="number"
                      required
                      value={paymentAmountInput}
                      onChange={(e) => setPaymentAmountInput(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Transaction / Payment ID *</label>
                    <input
                      type="text"
                      required
                      value={paymentTxnInput}
                      onChange={(e) => setPaymentTxnInput(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] font-mono focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Estimated Artwork Completion Time</label>
                    <input
                      type="text"
                      value={expectedCompletionInput}
                      onChange={(e) => setExpectedCompletionInput(e.target.value)}
                      placeholder="e.g. 12–15 days or 10 June 2026"
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                    />
                  </div>
                </>
              )}

              {/* Update Progress Form */}
              {actionType === "update_progress" && (
                <>
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Artwork Progress Stage *</label>
                    <select
                      value={progressStageInput}
                      onChange={(e) => setProgressStageInput(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none"
                    >
                      <option value="in_progress">Artwork in Progress</option>
                      <option value="review">Final Artwork Review</option>
                      <option value="approved_for_dispatch">Approved for Dispatch</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[11px] text-[#6F6A60]">Progress Photo (Upload Photo)</label>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#FAF8F2] hover:bg-white border border-[#B99A5B] text-[#171717] rounded-sm text-xs font-semibold cursor-pointer transition-colors">
                        <Upload className="w-3.5 h-3.5 text-[#B99A5B]" />
                        <span>{uploadingProgressPhoto ? "Uploading..." : progressPreviewInput ? "Change Photo" : "Upload Photo"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingProgressPhoto}
                          onChange={(e) => e.target.files?.[0] && handleUploadProgressPhoto(e.target.files[0])}
                        />
                      </label>
                      {progressPreviewInput && (
                        <button
                          type="button"
                          onClick={() => setProgressPreviewInput("")}
                          className="text-[11px] text-red-600 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {progressPreviewInput && (
                      <div className="w-24 aspect-[3/4] rounded-sm overflow-hidden border border-[#E8E1D4] bg-[#FAF8F2]">
                        <img src={progressPreviewInput} alt="Progress Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Estimated Artwork Completion Time</label>
                    <input
                      type="text"
                      value={expectedCompletionInput}
                      onChange={(e) => setExpectedCompletionInput(e.target.value)}
                      placeholder="e.g. 12–15 days or 10 June 2026"
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                    />
                  </div>
                </>
              )}

              {/* Update Completion Time Form */}
              {actionType === "update_completion_time" && (
                <div>
                  <label className="block text-[11px] text-[#6F6A60] mb-1">Estimated Artwork Completion Time *</label>
                  <input
                    type="text"
                    required
                    value={expectedCompletionInput}
                    onChange={(e) => setExpectedCompletionInput(e.target.value)}
                    placeholder="e.g. 10–14 days or 15 June 2026"
                    className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B]"
                  />
                  <p className="text-[10px] text-[#6F6A60] mt-1">
                    Visible to the collector on their Customer Dashboard.
                  </p>
                </div>
              )}

              {/* Dispatch Form */}
              {actionType === "dispatch" && (
                <>
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Courier Partner *</label>
                    <input
                      type="text"
                      required
                      value={courierNameInput}
                      onChange={(e) => setCourierNameInput(e.target.value)}
                      placeholder="e.g. BlueDart Express, Delhivery, DTDC"
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6F6A60] mb-1">Tracking ID / AWB Number</label>
                    <input
                      type="text"
                      value={trackingIdInput}
                      onChange={(e) => setTrackingIdInput(e.target.value)}
                      placeholder="e.g. BD-88231904"
                      className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] font-mono focus:outline-none"
                    />
                  </div>
                </>
              )}

              {/* Deliver Form */}
              {actionType === "deliver" && (
                <p className="text-[#6F6A60]">
                  Are you sure you want to mark order <strong>{actionOrder.orderId}</strong> as successfully delivered? This records the delivery date and turnaround time, updates customer dashboard, and retains record in Confirmed Custom Orders.
                </p>
              )}

              {/* Fail Form */}
              {actionType === "fail" && (
                <div>
                  <label className="block text-[11px] text-[#6F6A60] mb-1">Failure Reason *</label>
                  <textarea
                    rows={3}
                    required
                    value={failureReasonInput}
                    onChange={(e) => setFailureReasonInput(e.target.value)}
                    placeholder="Provide permanent failure reason..."
                    className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-red-500"
                  />
                  <p className="text-[10px] text-red-600 mt-1">
                    * The order remains in Confirmed Custom Orders register with final outcome as Failed.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-[11px] text-[#6F6A60] mb-1">Audit Trail Notes (Optional)</label>
                <input
                  type="text"
                  value={actionNotesInput}
                  onChange={(e) => setActionNotesInput(e.target.value)}
                  placeholder="Notes for the permanent audit trail..."
                  className="w-full px-3 py-2 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#E8E1D4]">
                <button
                  type="button"
                  onClick={() => setActionType(null)}
                  className="px-4 py-2 border border-[#E8E1D4] text-[#6F6A60] rounded-sm text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="btn-editorial-primary px-5 py-2 text-xs"
                >
                  {submittingAction ? "Saving..." : "Confirm & Apply"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Full Audit Trail Modal */}
      {historyModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] w-full max-w-2xl p-6 rounded-sm shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3 shrink-0">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B99A5B] tracking-wider">Permanent Record</span>
                <h3 className="font-serif text-xl font-bold text-[#171717]">
                  {selectedOrder.orderId} — {selectedOrder.title}
                </h3>
              </div>
              <button onClick={() => setHistoryModalOpen(false)} className="text-[#6F6A60] hover:text-[#171717]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 text-xs pr-1 flex-1">
              {/* Order Metadata summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FAF8F2] p-3 rounded-sm border border-[#E8E1D4]">
                <div>
                  <span className="text-[10px] text-[#6F6A60] block">Customer:</span>
                  <strong>{selectedOrder.customerName}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#6F6A60] block">Artist:</span>
                  <strong>{selectedOrder.artistName}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#6F6A60] block">Price:</span>
                  <strong className="text-[#B99A5B]">₹{(selectedOrder.approvedPrice || selectedOrder.quotedPrice).toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-[#6F6A60] block">Current Status:</span>
                  <strong className="uppercase">{selectedOrder.status.replace(/_/g, " ")}</strong>
                </div>
              </div>

              <h4 className="font-bold text-xs uppercase tracking-wider text-[#171717]">
                Immutable Activity History &amp; Timestamps
              </h4>

              <div className="space-y-3">
                {selectedOrder.history.map((h, idx) => (
                  <div key={idx} className="p-3 border border-[#E8E1D4] rounded-sm space-y-1 bg-[#FFFFFF]">
                    <div className="flex items-center justify-between text-[#171717]">
                      <span className="font-bold">{h.action}</span>
                      <span className="text-[10px] text-[#6F6A60] font-mono">
                        {new Date(h.timestamp).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "medium" })}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6F6A60] flex items-center justify-between">
                      <span>Actor: <strong>{h.actor}</strong></span>
                    </div>
                    {h.notes && <p className="text-[#6F6A60] text-[11px] pt-1 italic">{h.notes}</p>}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E8E1D4] flex justify-end shrink-0">
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="btn-editorial-secondary px-5 py-2 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
