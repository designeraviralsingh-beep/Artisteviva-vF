"use client";
import React, { useState, useEffect } from "react";
import { emitLiveSync } from "@/lib/liveSync";
import {
  Sparkles,
  Search,
  CheckCircle2,
  Clock,
  Check,
  Trash2,
  ExternalLink,
  Mail,
  Phone,
  AlertCircle,
  Calendar,
  Filter,
  User,
  Truck,
  DollarSign,
  Maximize2,
  ShieldCheck,
  History,
  Eye,
  Camera,
  Layers,
  ArrowRight,
  Upload,
} from "lucide-react";

interface CustomerInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  inquiryType: string;
  message: string;
  sourcePage: string;
  metadata?: any;
  status: "new" | "in_progress" | "resolved";
  workflowStatus?: "new" | "quote_sent" | "payment_pending" | "payment_submitted" | "payment_verified" | "in_progress" | "out_for_delivery" | "completed" | "rejected";
  quotePrice?: number;
  artistName?: string;
  progressPreviewImage?: string;
  courierName?: string;
  trackingId?: string;
  rejectionReason?: string;
  expectedCompletionDate?: string;
  deliveryDate?: string;
  progressStage?: string;
  history?: Array<{
    timestamp: string;
    action: string;
    actor: string;
    notes?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  initialRequests?: CustomerInquiry[];
  showBanner: (type: "success" | "error", message: string) => void;
}

export default function SimilarPieceRequestsSection({ initialRequests, showBanner }: Props) {
  const [requests, setRequests] = useState<CustomerInquiry[]>(initialRequests || []);
  const [loading, setLoading] = useState(!initialRequests);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Modals
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [completionModalOpen, setCompletionModalOpen] = useState(false);
  const [targetRequest, setTargetRequest] = useState<CustomerInquiry | null>(null);
  const [quotePriceInput, setQuotePriceInput] = useState<string>("");
  const [artistNameInput, setArtistNameInput] = useState<string>("");
  const [quoteNoteInput, setQuoteNoteInput] = useState<string>("");
  const [rejectionReasonInput, setRejectionReasonInput] = useState<string>("");
  const [expectedCompletionInput, setExpectedCompletionInput] = useState<string>("");

  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [progressImageUrl, setProgressImageUrl] = useState<string>("");
  const [progressNoteInput, setProgressNoteInput] = useState<string>("");

  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [courierNameInput, setCourierNameInput] = useState<string>("Blue Dart Express");
  const [trackingIdInput, setTrackingIdInput] = useState<string>("");
  const [dispatchNoteInput, setDispatchNoteInput] = useState<string>("");

  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; label: string } | null>(null);
  const [uploadingProgressPhoto, setUploadingProgressPhoto] = useState(false);

  const handleUploadProgressPhoto = async (file: File) => {
    setUploadingProgressPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      setProgressImageUrl(data.url);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to upload progress photo");
    } finally {
      setUploadingProgressPhoto(false);
    }
  };

  // Fetch live requests on mount
  const fetchRequests = async () => {
    try {
      const res = await fetch("/api/admin/similar-piece-requests");
      const data = await res.json();
      if (data.success && Array.isArray(data.requests)) {
        setRequests(data.requests);
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const getEffectiveStatus = (req: CustomerInquiry): string => {
    if (req.workflowStatus) return req.workflowStatus;
    if (req.status === "resolved") return "completed";
    if (req.status === "in_progress") return "in_progress";
    return "new";
  };

  // Tab counts
  const newCount = requests.filter((r) => ["new"].includes(getEffectiveStatus(r))).length;
  const paymentCount = requests.filter((r) => ["payment_pending", "payment_submitted", "quote_sent"].includes(getEffectiveStatus(r))).length;
  const inProgressCount = requests.filter((r) => ["payment_verified", "in_progress"].includes(getEffectiveStatus(r))).length;
  const outForDeliveryCount = requests.filter((r) => ["out_for_delivery"].includes(getEffectiveStatus(r))).length;
  const completedCount = requests.filter((r) => ["completed"].includes(getEffectiveStatus(r))).length;
  const rejectedCount = requests.filter((r) => ["rejected"].includes(getEffectiveStatus(r))).length;

  // Filter
  const filteredRequests = requests.filter((req) => {
    const eff = getEffectiveStatus(req);
    if (statusFilter === "new" && eff !== "new") return false;
    if (statusFilter === "payment" && !["payment_pending", "payment_submitted", "quote_sent"].includes(eff)) return false;
    if (statusFilter === "in_progress" && !["payment_verified", "in_progress"].includes(eff)) return false;
    if (statusFilter === "out_for_delivery" && eff !== "out_for_delivery") return false;
    if (statusFilter === "completed" && eff !== "completed") return false;
    if (statusFilter === "rejected" && eff !== "rejected") return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = req.name.toLowerCase().includes(q);
      const matchEmail = (req.email || "").toLowerCase().includes(q);
      const matchId = req.id.toLowerCase().includes(q);
      const matchPiece = (req.metadata?.productTitle || req.metadata?.pieceTitle || "").toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchId && !matchPiece) return false;
    }
    return true;
  });

  // Action: Approve Similar Piece Request
  const handleOpenApprove = (req: CustomerInquiry) => {
    setTargetRequest(req);
    setQuotePriceInput(req.quotePrice ? String(req.quotePrice) : "12500");
    setArtistNameInput(req.artistName || req.metadata?.artist || "Rajesh Kumar (Senior Portrait Master)");
    setExpectedCompletionInput(req.expectedCompletionDate || "");
    setQuoteNoteInput("Similar piece request approved. Payment unlocked on collector dashboard.");
    setApproveModalOpen(true);
  };

  const handleSubmitApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;
    setUpdatingId(targetRequest.id);

    try {
      const res = await fetch(`/api/admin/similar-piece-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve",
          quotePrice: parseFloat(quotePriceInput) || 12500,
          artistName: artistNameInput.trim(),
          expectedCompletionDate: expectedCompletionInput.trim() || undefined,
          note: quoteNoteInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setRequests((prev) => prev.map((r) => (r.id === targetRequest.id ? data.request : r)));
      emitLiveSync(["orders", "all"]);
      showBanner("success", `Similar piece request #${targetRequest.id} approved for Payment.`);
      setApproveModalOpen(false);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to approve request");
    } finally {
      setUpdatingId(null);
    }
  };

  // Action: Reject Similar Piece Request
  const handleOpenReject = (req: CustomerInquiry) => {
    setTargetRequest(req);
    setRejectionReasonInput(req.rejectionReason || "");
    setRejectModalOpen(true);
  };

  const handleSubmitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;
    setUpdatingId(targetRequest.id);
    try {
      const res = await fetch(`/api/admin/similar-piece-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reject",
          rejectionReason: rejectionReasonInput.trim(),
          note: rejectionReasonInput.trim()
            ? `Request rejected: ${rejectionReasonInput.trim()}`
            : "Similar piece request rejected.",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setRequests((prev) => prev.map((r) => (r.id === targetRequest.id ? data.request : r)));
      emitLiveSync(["orders", "all"]);
      showBanner("success", `Request #${targetRequest.id} marked Rejected.`);
      setRejectModalOpen(false);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to reject request");
    } finally {
      setUpdatingId(null);
    }
  };

  // Action: Reject Payment Verification
  const handleRejectPayment = async (req: CustomerInquiry) => {
    setUpdatingId(req.id);
    try {
      const res = await fetch(`/api/admin/similar-piece-requests/${req.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reject_payment",
          note: "Payment verification returned to Payment Pending.",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRequests((prev) => prev.map((r) => (r.id === req.id ? data.request : r)));
      emitLiveSync(["orders", "all"]);
      showBanner("success", `Payment verification reset for #${req.id}.`);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to reset payment verification");
    } finally {
      setUpdatingId(null);
    }
  };

  // Action: Update Completion Time
  const handleOpenCompletionTime = (req: CustomerInquiry) => {
    setTargetRequest(req);
    setExpectedCompletionInput(req.expectedCompletionDate || "");
    setCompletionModalOpen(true);
  };

  const handleSubmitCompletionTime = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;
    setUpdatingId(targetRequest.id);
    try {
      const res = await fetch(`/api/admin/similar-piece-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_completion_time",
          expectedCompletionDate: expectedCompletionInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRequests((prev) => prev.map((r) => (r.id === targetRequest.id ? data.request : r)));
      emitLiveSync(["orders", "all"]);
      showBanner("success", `Completion time updated for #${targetRequest.id}.`);
      setCompletionModalOpen(false);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to update completion time");
    } finally {
      setUpdatingId(null);
    }
  };

  // Action: Verify Payment
  const handleVerifyPayment = async (req: CustomerInquiry) => {
    setUpdatingId(req.id);
    try {
      const res = await fetch(`/api/admin/similar-piece-requests/${req.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_payment",
          expectedCompletionDate: req.expectedCompletionDate || undefined,
          note: "Payment verified by studio owner. Placed in active artist studio queue.",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setRequests((prev) => prev.map((r) => (r.id === req.id ? data.request : r)));
      emitLiveSync(["orders", "all"]);
      showBanner("success", `Payment verified for #${req.id}. Order is now In Progress.`);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to verify payment");
    } finally {
      setUpdatingId(null);
    }
  };

  // Action: Progress Update
  const handleOpenProgress = (req: CustomerInquiry) => {
    setTargetRequest(req);
    setProgressImageUrl(req.progressPreviewImage || "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80");
    setProgressNoteInput("Artwork base layer completed. Undergoing texture layering and detailing.");
    setExpectedCompletionInput(req.expectedCompletionDate || "");
    setProgressModalOpen(true);
  };

  const handleSubmitProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;
    setUpdatingId(targetRequest.id);

    try {
      const res = await fetch(`/api/admin/similar-piece-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_progress",
          progressPreviewImage: progressImageUrl.trim(),
          note: progressNoteInput.trim(),
          expectedCompletionDate: expectedCompletionInput.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setRequests((prev) => prev.map((r) => (r.id === targetRequest.id ? data.request : r)));
      emitLiveSync(["orders", "all"]);
      showBanner("success", `Artwork progress snapshot saved for #${targetRequest.id}.`);
      setProgressModalOpen(false);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to update artwork progress");
    } finally {
      setUpdatingId(null);
    }
  };

  // Action: Dispatch
  const handleOpenDispatch = (req: CustomerInquiry) => {
    setTargetRequest(req);
    setCourierNameInput(req.courierName || "Blue Dart Express");
    setTrackingIdInput(req.trackingId || `BLUEDART-${Math.floor(100000 + Math.random() * 900000)}`);
    setDispatchNoteInput("Shipped in reinforced moisture-proof crate.");
    setDispatchModalOpen(true);
  };

  const handleSubmitDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;
    setUpdatingId(targetRequest.id);

    try {
      const res = await fetch(`/api/admin/similar-piece-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "dispatch",
          courierName: courierNameInput.trim(),
          trackingId: trackingIdInput.trim(),
          note: dispatchNoteInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setRequests((prev) => prev.map((r) => (r.id === targetRequest.id ? data.request : r)));
      emitLiveSync(["orders", "all"]);
      showBanner("success", `Order #${targetRequest.id} marked Out for Delivery.`);
      setDispatchModalOpen(false);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to mark out for delivery");
    } finally {
      setUpdatingId(null);
    }
  };

  // Action: Complete
  const handleMarkCompleted = async (req: CustomerInquiry) => {
    setUpdatingId(req.id);
    try {
      const res = await fetch(`/api/admin/similar-piece-requests/${req.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          note: "Delivery confirmed by patron. Order successfully completed.",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setRequests((prev) => prev.map((r) => (r.id === req.id ? data.request : r)));
      emitLiveSync(["orders", "all"]);
      showBanner("success", `Order #${req.id} marked Delivered & Completed.`);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to mark completed");
    } finally {
      setUpdatingId(null);
    }
  };

  // Action: Delete
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this similar piece request?")) return;
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/similar-piece-requests/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setRequests((prev) => prev.filter((r) => r.id !== id));
      showBanner("success", "Request deleted successfully.");
    } catch (err: any) {
      showBanner("error", err.message || "Failed to delete request");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Overview Banner */}
      <div className="bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-sm shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            Atelier Shop Commissions // Custom Portrait Workflow (Req 21)
          </span>
          <h2 className="font-serif text-2xl text-[#171717] dark:text-[#FAF8F5] font-normal mt-1 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#B99A5B]" />
            <span>Similar Piece Requests</span>
          </h2>
          <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] mt-1 leading-relaxed max-w-2xl">
            Custom recreation commissions submitted by patrons from shop pieces. Manage full lifecycle: Approve or Reject new requests, verify payments, update artwork progress and completion times, courier tracking, and timestamped audit trails.
          </p>
        </div>

        {/* Milestone Counts */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-sm text-center">
            <span className="text-[10px] text-amber-800 dark:text-amber-400 uppercase tracking-wider block">New</span>
            <span className="text-base font-bold text-amber-800 dark:text-amber-300">{newCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 rounded-sm text-center">
            <span className="text-[10px] text-purple-800 dark:text-purple-400 uppercase tracking-wider block">Payment</span>
            <span className="text-base font-bold text-purple-800 dark:text-purple-300">{paymentCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-sm text-center">
            <span className="text-[10px] text-blue-800 dark:text-blue-400 uppercase tracking-wider block">In Progress</span>
            <span className="text-base font-bold text-blue-800 dark:text-blue-300">{inProgressCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 rounded-sm text-center">
            <span className="text-[10px] text-indigo-800 dark:text-indigo-400 uppercase tracking-wider block">Out for Delivery</span>
            <span className="text-base font-bold text-indigo-800 dark:text-indigo-300">{outForDeliveryCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-sm text-center">
            <span className="text-[10px] text-emerald-800 dark:text-emerald-400 uppercase tracking-wider block">Completed</span>
            <span className="text-base font-bold text-emerald-800 dark:text-emerald-300">{completedCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-sm text-center">
            <span className="text-[10px] text-red-800 dark:text-red-400 uppercase tracking-wider block">Rejected</span>
            <span className="text-base font-bold text-red-800 dark:text-red-300">{rejectedCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-[#FAF8F2] dark:bg-[#201E1A] border border-[#E8E1D4] dark:border-[#3D3A32] rounded-sm text-center">
            <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A196] uppercase tracking-wider block">All</span>
            <span className="text-base font-bold text-[#171717] dark:text-white">{requests.length}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 bg-[#FFFFFF] dark:bg-[#181816] p-1 rounded-sm border border-[#E8E1D4] dark:border-[#2D2B26] overflow-x-auto shadow-2xs">
          {[
            { id: "new", label: `New (${newCount})` },
            { id: "payment", label: `Payment (${paymentCount})` },
            { id: "in_progress", label: `In Progress (${inProgressCount})` },
            { id: "out_for_delivery", label: `Out for Delivery (${outForDeliveryCount})` },
            { id: "completed", label: `Completed (${completedCount})` },
            { id: "rejected", label: `Rejected (${rejectedCount})` },
            { id: "all", label: `All (${requests.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-[#B99A5B] text-[#171717] font-bold"
                  : "text-[#6F6A60] dark:text-[#A8A196] hover:text-[#171717] dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-[#6F6A60] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search piece, patron or order ID..."
            className="w-full bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm pl-9 pr-4 py-2 text-xs text-[#171717] dark:text-white placeholder-[#6F6A60]/60 focus:outline-none focus:border-[#B99A5B] shadow-2xs"
          />
        </div>
      </div>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <div className="bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-12 text-center rounded-sm space-y-3 shadow-xs">
          <Sparkles className="w-10 h-10 text-[#6F6A60]/40 mx-auto" />
          <h3 className="font-serif text-lg text-[#171717] dark:text-white">No Similar Piece Requests Found</h3>
          <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] max-w-sm mx-auto">
            {searchQuery
              ? `No requests match "${searchQuery}".`
              : "Patron requests submitted via 'Commission This Piece' from shop pages will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredRequests.map((req) => {
            const effStatus = getEffectiveStatus(req);
            const meta = req.metadata || {};
            const cleanPhone = (req.phone || "").replace(/[^\d+]/g, "");

            // Reference Photo from customer or original piece
            const referencePhoto =
              meta.photoToRecreate ||
              meta.referencePhoto ||
              meta.photoPreview ||
              (Array.isArray(meta.referenceImages) && meta.referenceImages[0]) ||
              (Array.isArray(meta.photos) && meta.photos[0]) ||
              meta.productImage ||
              "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80";

            // Progress Photo from artist
            const progressPhoto = req.progressPreviewImage || meta.progressPhoto || null;

            return (
              <div
                key={req.id}
                className={`bg-[#FFFFFF] dark:bg-[#181816] border rounded-sm p-6 space-y-5 shadow-xs transition-all ${
                  effStatus === "new"
                    ? "border-l-4 border-l-[#B99A5B] border-[#E8E1D4] dark:border-[#2D2B26]"
                    : ["payment_pending", "payment_submitted", "quote_sent"].includes(effStatus)
                    ? "border-l-4 border-l-purple-600 border-[#E8E1D4] dark:border-[#2D2B26]"
                    : ["payment_verified", "in_progress"].includes(effStatus)
                    ? "border-l-4 border-l-blue-600 border-[#E8E1D4] dark:border-[#2D2B26]"
                    : effStatus === "out_for_delivery"
                    ? "border-l-4 border-l-indigo-600 border-[#E8E1D4] dark:border-[#2D2B26]"
                    : effStatus === "rejected"
                    ? "border-l-4 border-l-red-600 border-[#E8E1D4] dark:border-[#2D2B26]"
                    : "border-l-4 border-l-emerald-600 border-[#E8E1D4] dark:border-[#2D2B26]"
                }`}
              >
                {/* Header Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-serif text-lg font-bold text-[#171717] dark:text-white">
                        {meta.productTitle || meta.pieceTitle || "Commission This Piece"}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#B99A5B]">
                        #{req.id}
                      </span>
                      {/* Status Badge */}
                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-sm ${
                          effStatus === "new"
                            ? "bg-amber-100 text-amber-900 border border-amber-300"
                            : ["payment_pending", "payment_submitted", "quote_sent"].includes(effStatus)
                            ? "bg-purple-100 text-purple-900 border border-purple-300"
                            : ["payment_verified", "in_progress"].includes(effStatus)
                            ? "bg-blue-100 text-blue-900 border border-blue-300"
                            : effStatus === "out_for_delivery"
                            ? "bg-indigo-100 text-indigo-900 border border-indigo-300"
                            : effStatus === "rejected"
                            ? "bg-red-100 text-red-900 border border-red-300"
                            : "bg-emerald-100 text-emerald-900 border border-emerald-300"
                        }`}
                      >
                        {effStatus.replace(/_/g, " ")}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#6F6A60] dark:text-[#A8A196]">
                      <span>Patron: <strong className="text-[#171717] dark:text-white">{req.name}</strong></span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#B99A5B]" />
                        <span>{new Date(req.createdAt).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}</span>
                      </span>
                    </div>
                  </div>

                  {/* Price & Artist Pill */}
                  <div className="flex items-center gap-3">
                    {req.quotePrice ? (
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-mono text-[#6F6A60] dark:text-[#A8A196] block">Approved Price</span>
                        <span className="text-base font-bold text-[#B99A5B] font-mono">₹{req.quotePrice.toLocaleString("en-IN")}</span>
                      </div>
                    ) : (
                      <span className="text-xs font-mono italic text-amber-700 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded border border-amber-200">
                        Pending Review
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setTargetRequest(req);
                        setHistoryModalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-[#FAF8F2] dark:bg-[#201E1A] hover:bg-[#E8E1D4] dark:hover:bg-[#2D2815] border border-[#E8E1D4] dark:border-[#3D3A32] rounded-sm text-xs font-mono font-bold text-[#171717] dark:text-white flex items-center gap-1.5 cursor-pointer shadow-2xs"
                      title="View full audit trail with timestamps"
                    >
                      <History className="w-3.5 h-3.5 text-[#B99A5B]" />
                      <span>Audit Trail</span>
                    </button>
                  </div>
                </div>

                {/* ─────────────────────────────────────────────────────────────
                    SPLIT PREVIEW (Req 2, 3, 21):
                    1. Artwork Reference: submitted photo by customer
                    2. Artwork Progress: uploaded by artist (or blurred placeholder)
                ────────────────────────────────────────────────────────────── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FAF8F2] dark:bg-[#201E1A] p-4 rounded-sm border border-[#E8E1D4] dark:border-[#2D2B26]">
                  {/* Left: Artwork Reference */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase text-[#8C6D2B] dark:text-[#D8B772]">
                      <span className="flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5 text-[#B99A5B]" />
                        <span>Artwork Reference (Customer Photo)</span>
                      </span>
                      <span className="text-[9px] text-emerald-600">✓ Active</span>
                    </div>

                    <div
                      onClick={() => setLightboxImage({ url: referencePhoto, label: "Artwork Reference Photo" })}
                      className="relative aspect-[3/4] max-w-[220px] rounded overflow-hidden border-2 border-[#121110]/15 dark:border-white/10 bg-black/5 cursor-pointer group shadow-2xs"
                    >
                      <img
                        src={referencePhoto}
                        alt="Artwork Reference"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-white text-xs font-mono">
                        <Maximize2 className="w-4 h-4 text-[#FACC15]" />
                        <span>Expand Reference</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Artwork Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase text-[#8C6D2B] dark:text-[#D8B772]">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#B99A5B]" />
                        <span>Artwork Progress (Artist Work)</span>
                      </span>
                      {progressPhoto ? (
                        <span className="text-[9px] text-emerald-600 font-bold">Uploaded</span>
                      ) : (
                        <span className="text-[9px] text-amber-600 font-bold">Pending Artist</span>
                      )}
                    </div>

                    {progressPhoto ? (
                      <div
                        onClick={() => setLightboxImage({ url: progressPhoto, label: "Artist Progress Snapshot" })}
                        className="relative aspect-[3/4] max-w-[220px] rounded overflow-hidden border-2 border-[#B99A5B] bg-black/5 cursor-pointer group shadow-2xs"
                      >
                        <img
                          src={progressPhoto}
                          alt="Artwork Progress"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-white text-xs font-mono">
                          <Maximize2 className="w-4 h-4 text-[#FACC15]" />
                          <span>Expand Artwork Progress</span>
                        </div>
                      </div>
                    ) : (
                      <div className="relative aspect-[3/4] max-w-[220px] rounded overflow-hidden border-2 border-dashed border-[#8C857B]/40 bg-white/40 dark:bg-black/20 flex flex-col items-center justify-center p-4 text-center">
                        <div
                          className="absolute inset-0 bg-cover bg-center filter blur-md opacity-25"
                          style={{ backgroundImage: `url(${referencePhoto})` }}
                        />
                        <div className="relative z-10 space-y-1">
                          <span className="font-serif text-sm font-bold text-[#121110] dark:text-white px-3 py-1 bg-white/90 dark:bg-black/80 rounded-full border border-[#121110]/20 shadow-xs inline-block">
                            Artwork in Progress
                          </span>
                          <p className="text-[10px] text-[#6F6A60] dark:text-[#A8A196]">
                            Artist has not yet uploaded a progress photo.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Specs and Contact Info Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#FAF8F2] dark:bg-[#201E1A] p-3.5 rounded-sm border border-[#E8E1D4] dark:border-[#2D2B26]">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#B99A5B] shrink-0" />
                    <a href={`mailto:${req.email}`} className="text-[#171717] dark:text-white hover:text-[#B99A5B] truncate">
                      {req.email}
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#B99A5B] shrink-0" />
                    {req.phone ? (
                      <a href={`tel:${cleanPhone}`} className="text-[#171717] dark:text-white hover:text-[#B99A5B] truncate">
                        {req.phone}
                      </a>
                    ) : (
                      <span className="text-[#6F6A60] dark:text-[#A8A196] italic">No phone</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#B99A5B]">Assigned Artist:</span>
                    <span className="text-[#171717] dark:text-white truncate font-medium">
                      {req.artistName || "Pending Assignment"}
                    </span>
                  </div>
                </div>

                {((req as any).paymentTransactionRef || (req as any).paymentMethod || (req as any).shippingAddress) && (
                  <div className="p-3.5 bg-[#FAF8F2] dark:bg-[#201E1A] border border-[#B99A5B]/40 rounded-sm grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold uppercase text-[#8C6D2B] block">
                        Razorpay Payment Details
                      </span>
                      {(req as any).paymentAmount != null && (
                        <p>Amount: <strong>₹{Number((req as any).paymentAmount).toLocaleString("en-IN")}</strong></p>
                      )}
                      {(req as any).paymentMethod && (
                        <p>Method: <strong>{(req as any).paymentMethod}</strong></p>
                      )}
                      {(req as any).paymentTransactionRef && (
                        <p>Payment ID: <strong className="font-mono">{(req as any).paymentTransactionRef}</strong></p>
                      )}
                      {(req as any).paymentDate && (
                        <p>Paid At: <strong>{new Date((req as any).paymentDate).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</strong></p>
                      )}
                    </div>
                    {(req as any).shippingAddress && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono font-bold uppercase text-[#8C6D2B] block">
                          Customer Shipping Address
                        </span>
                        <p className="text-[#171717] dark:text-white">
                          {(req as any).shippingName ? `${(req as any).shippingName} • ` : ""}
                          {(req as any).shippingAddress}, {(req as any).shippingCity}
                          {(req as any).shippingState ? `, ${(req as any).shippingState}` : ""} - {(req as any).shippingPincode}
                        </p>
                        {(req as any).shippingPhone && (
                          <p className="text-[#6F6A60] font-mono">{(req as any).shippingPhone}</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Preferred Size, Completion Time & Customer Message */}
                <div className="space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#6F6A60] dark:text-[#A8A196]">
                    <span>Requested Size: <strong className="text-[#171717] dark:text-white">{meta.preferredSize || meta.dimensions || '18" × 24" Framed'}</strong></span>
                    <span>•</span>
                    <span>Medium: <strong className="text-[#171717] dark:text-white">{meta.preferredMedium || meta.medium || "Handcrafted Oil / Acrylic on Canvas"}</strong></span>
                    <span>•</span>
                    <span>Est. Completion Time: <strong className="text-[#8C6D2B] dark:text-[#FACC15]">{req.expectedCompletionDate || "Not set"}</strong></span>
                  </div>
                  {effStatus === "rejected" && req.rejectionReason && (
                    <div className="p-2.5 bg-red-50 border border-red-200 text-red-800 rounded-sm text-xs">
                      <strong>Rejection Reason:</strong> {req.rejectionReason}
                    </div>
                  )}
                  {req.message && (
                    <div className="p-3 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm text-xs text-[#171717] dark:text-white whitespace-pre-wrap">
                      {req.message}
                    </div>
                  )}
                </div>

                {/* Tracking info if dispatched */}
                {req.trackingId && (
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 rounded text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
                      <span className="text-indigo-950 dark:text-indigo-200">
                        Courier: <strong>{req.courierName || "Express Courier"}</strong> • Tracking ID: <strong>{req.trackingId}</strong>
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-indigo-700 dark:text-indigo-300 font-bold uppercase">
                      In Transit
                    </span>
                  </div>
                )}

                {/* Lifecycle Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
                  <div className="text-xs text-[#6F6A60] dark:text-[#A8A196]">
                    Next Step:{" "}
                    <strong className="text-[#171717] dark:text-white">
                      {effStatus === "new"
                        ? "Approve or Reject Request"
                        : ["payment_pending", "payment_submitted", "quote_sent"].includes(effStatus)
                        ? "Confirm & Verify Customer Payment"
                        : ["payment_verified", "in_progress"].includes(effStatus)
                        ? "Upload Progress / Dispatch Artwork"
                        : effStatus === "out_for_delivery"
                        ? "Confirm Delivery & Complete"
                        : effStatus === "rejected"
                        ? "Request Rejected"
                        : "Order Completed"}
                    </strong>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {effStatus !== "rejected" && effStatus !== "completed" && (
                      <button
                        type="button"
                        onClick={() => handleOpenCompletionTime(req)}
                        disabled={updatingId === req.id}
                        className="px-3 py-2 bg-[#FAF8F2] dark:bg-[#201E1A] hover:bg-white border border-[#B99A5B] text-[#8C6D2B] font-mono text-xs font-bold uppercase tracking-wider rounded-sm shadow-2xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{req.expectedCompletionDate ? "Edit Est. Time" : "Set Est. Time"}</span>
                      </button>
                    )}

                    {/* 1. Approve & Reject Actions for New Requests */}
                    {effStatus === "new" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenApprove(req)}
                          disabled={updatingId === req.id}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-sm shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenReject(req)}
                          disabled={updatingId === req.id}
                          className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-300 font-mono text-xs font-bold uppercase tracking-wider rounded-sm shadow-xs cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {/* 2. Verify Payment Actions */}
                    {["quote_sent", "payment_pending", "payment_submitted"].includes(effStatus) && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleVerifyPayment(req)}
                          disabled={updatingId === req.id}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-sm shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Confirm Payment (Start Production)</span>
                        </button>
                        {effStatus === "payment_submitted" && (
                          <button
                            type="button"
                            onClick={() => handleRejectPayment(req)}
                            disabled={updatingId === req.id}
                            className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-mono text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
                          >
                            Reject Verification
                          </button>
                        )}
                      </>
                    )}

                    {/* 3. Update Progress Action */}
                    {["payment_verified", "in_progress"].includes(effStatus) && (
                      <button
                        type="button"
                        onClick={() => handleOpenProgress(req)}
                        disabled={updatingId === req.id}
                        className="px-3.5 py-2 bg-[#FAF8F2] dark:bg-[#201E1A] hover:bg-[#E8E1D4] dark:hover:bg-[#2D2815] border border-[#B99A5B] text-[#B99A5B] hover:text-[#171717] font-mono text-xs font-bold uppercase tracking-wider rounded-sm shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Update Progress Photo</span>
                      </button>
                    )}

                    {/* 4. Dispatch Action */}
                    {["payment_verified", "in_progress"].includes(effStatus) && (
                      <button
                        type="button"
                        onClick={() => handleOpenDispatch(req)}
                        disabled={updatingId === req.id}
                        className="px-4 py-2 bg-[#171717] hover:bg-black text-[#FAF8F2] font-mono text-xs font-bold uppercase tracking-wider rounded-sm shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Dispatch with Courier</span>
                      </button>
                    )}

                    {/* 5. Mark Completed Action */}
                    {effStatus === "out_for_delivery" && (
                      <button
                        type="button"
                        onClick={() => handleMarkCompleted(req)}
                        disabled={updatingId === req.id}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold uppercase tracking-wider rounded-sm shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Delivered &amp; Completed</span>
                      </button>
                    )}

                    {/* Delete action */}
                    <button
                      type="button"
                      onClick={() => handleDelete(req.id)}
                      disabled={updatingId === req.id}
                      className="p-2 border border-[#E8E1D4] dark:border-[#2D2B26] hover:border-red-400 text-[#6F6A60] hover:text-red-600 rounded-sm cursor-pointer"
                      title="Delete Request"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 1: APPROVE SIMILAR PIECE REQUEST
      ────────────────────────────────────────────────────────────── */}
      {approveModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#181816] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#171717] dark:text-white flex items-center gap-2">
                <Check className="w-5 h-5 text-emerald-600" />
                <span>Approve Request #{targetRequest.id}</span>
              </h3>
              <button
                type="button"
                onClick={() => setApproveModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitApprove} className="space-y-4 text-xs">
              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Approved Commission Price (₹ INR) *
                </label>
                <input
                  type="number"
                  required
                  min={500}
                  step={100}
                  value={quotePriceInput}
                  onChange={(e) => setQuotePriceInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 font-mono font-bold text-sm text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Assigned Master Artist *
                </label>
                <input
                  type="text"
                  required
                  value={artistNameInput}
                  onChange={(e) => setArtistNameInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Estimated Artwork Completion Time
                </label>
                <input
                  type="text"
                  placeholder="e.g. 10–14 days or 15 June 2026"
                  value={expectedCompletionInput}
                  onChange={(e) => setExpectedCompletionInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Approval Notes
                </label>
                <textarea
                  rows={2}
                  value={quoteNoteInput}
                  onChange={(e) => setQuoteNoteInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
                <button
                  type="button"
                  onClick={() => setApproveModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E1D4] rounded-lg text-xs font-mono uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === targetRequest.id}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-mono font-bold text-xs uppercase rounded-lg shadow-xs cursor-pointer"
                >
                  {updatingId === targetRequest.id ? "Approving..." : "Approve & Move to Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 1B: REJECT SIMILAR PIECE REQUEST
      ────────────────────────────────────────────────────────────── */}
      {rejectModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#181816] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#171717] dark:text-white">
                Reject Request #{targetRequest.id}
              </h3>
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmitReject} className="space-y-4 text-xs">
              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Rejection Reason (Optional)
                </label>
                <textarea
                  rows={3}
                  value={rejectionReasonInput}
                  onChange={(e) => setRejectionReasonInput(e.target.value)}
                  placeholder="e.g. Artist schedule full or materials unavailable..."
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
                <button
                  type="button"
                  onClick={() => setRejectModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E1D4] rounded-lg text-xs font-mono uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === targetRequest.id}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-xs uppercase rounded-lg shadow-xs cursor-pointer"
                >
                  {updatingId === targetRequest.id ? "Rejecting..." : "Confirm Reject"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 1C: UPDATE COMPLETION TIME
      ────────────────────────────────────────────────────────────── */}
      {completionModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#181816] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#171717] dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#B99A5B]" />
                <span>Estimated Artwork Completion Time</span>
              </h3>
              <button
                type="button"
                onClick={() => setCompletionModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmitCompletionTime} className="space-y-4 text-xs">
              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Estimated Completion Time *
                </label>
                <input
                  type="text"
                  required
                  value={expectedCompletionInput}
                  onChange={(e) => setExpectedCompletionInput(e.target.value)}
                  placeholder="e.g. 12–15 days or 18 June 2026"
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
                <button
                  type="button"
                  onClick={() => setCompletionModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E1D4] rounded-lg text-xs font-mono uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === targetRequest.id}
                  className="px-5 py-2.5 bg-[#B99A5B] hover:bg-[#A38548] text-white font-mono font-bold text-xs uppercase rounded-lg shadow-xs cursor-pointer"
                >
                  {updatingId === targetRequest.id ? "Saving..." : "Save Completion Time"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 2: ARTWORK PROGRESS & REVISION UPLOAD
      ────────────────────────────────────────────────────────────── */}
      {progressModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#181816] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#171717] dark:text-white flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#B99A5B]" />
                <span>Upload Artwork Progress Snapshot</span>
              </h3>
              <button
                type="button"
                onClick={() => setProgressModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitProgress} className="space-y-4 text-xs">
              <div className="space-y-2">
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196]">
                  Artwork Progress Photo (Upload Photo)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg text-xs font-mono font-bold text-[#121110] dark:text-white cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#B99A5B]" />
                    <span>{uploadingProgressPhoto ? "Uploading..." : progressImageUrl ? "Change Photo" : "Upload Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingProgressPhoto}
                      onChange={(e) => e.target.files?.[0] && handleUploadProgressPhoto(e.target.files[0])}
                    />
                  </label>
                  {progressImageUrl && (
                    <button
                      type="button"
                      onClick={() => setProgressImageUrl("")}
                      className="text-[11px] text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {progressImageUrl && (
                <div className="aspect-[3/4] max-w-[200px] rounded overflow-hidden border border-[#121110]/20 bg-black/5">
                  <img
                    src={progressImageUrl}
                    alt="Progress Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as any).src = "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80";
                    }}
                  />
                </div>
              )}

              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Estimated Artwork Completion Time
                </label>
                <input
                  type="text"
                  placeholder="e.g. 10–14 days or 15 June 2026"
                  value={expectedCompletionInput}
                  onChange={(e) => setExpectedCompletionInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Progress Notes / Detailing Stage
                </label>
                <textarea
                  rows={2}
                  value={progressNoteInput}
                  onChange={(e) => setProgressNoteInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
                <button
                  type="button"
                  onClick={() => setProgressModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E1D4] rounded-lg text-xs font-mono uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === targetRequest.id}
                  className="px-5 py-2.5 bg-[#B99A5B] hover:bg-[#A38548] text-white font-mono font-bold text-xs uppercase rounded-lg shadow-xs cursor-pointer"
                >
                  {updatingId === targetRequest.id ? "Saving..." : "Save Progress Photo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 3: DISPATCH WITH COURIER
      ────────────────────────────────────────────────────────────── */}
      {dispatchModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#181816] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-3">
              <h3 className="font-serif text-xl font-bold text-[#171717] dark:text-white flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#B99A5B]" />
                <span>Dispatch Artwork via Courier</span>
              </h3>
              <button
                type="button"
                onClick={() => setDispatchModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitDispatch} className="space-y-4 text-xs">
              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Courier / Shipping Partner *
                </label>
                <input
                  type="text"
                  required
                  value={courierNameInput}
                  onChange={(e) => setCourierNameInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Airway Bill / Tracking ID *
                </label>
                <input
                  type="text"
                  required
                  value={trackingIdInput}
                  onChange={(e) => setTrackingIdInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 font-mono font-bold text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div>
                <label className="block font-mono font-bold uppercase text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Packing &amp; Dispatch Notes
                </label>
                <textarea
                  rows={2}
                  value={dispatchNoteInput}
                  onChange={(e) => setDispatchNoteInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#121110] dark:border-[#3D3A32] rounded-lg px-3 py-2 text-xs text-[#121110] dark:text-white focus:outline-none focus:border-[#B99A5B]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
                <button
                  type="button"
                  onClick={() => setDispatchModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E1D4] rounded-lg text-xs font-mono uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === targetRequest.id}
                  className="px-5 py-2.5 bg-[#171717] hover:bg-black text-[#FAF8F2] font-mono font-bold text-xs uppercase rounded-lg shadow-xs cursor-pointer"
                >
                  {updatingId === targetRequest.id ? "Saving..." : "Confirm Dispatch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 4: FULL AUDIT TRAIL TIMELINE (Req 19, 21)
      ────────────────────────────────────────────────────────────── */}
      {historyModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#181816] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl max-w-xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-3">
              <div>
                <span className="text-[10px] font-mono text-[#B99A5B] font-bold uppercase block">
                  Chronological Milestone Audit Log
                </span>
                <h3 className="font-serif text-xl font-bold text-[#171717] dark:text-white">
                  Audit Trail — #{targetRequest.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-white font-bold text-base"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {(() => {
                const logs = Array.isArray(targetRequest.history) && targetRequest.history.length > 0
                  ? targetRequest.history
                  : [
                      {
                        timestamp: targetRequest.createdAt,
                        action: "Request Submitted",
                        actor: targetRequest.name || "Customer",
                        notes: "Submitted commission request for gallery piece via Commission This Piece.",
                      },
                    ];

                return logs.map((evt, idx) => (
                  <div key={idx} className="relative pl-6 pb-3 border-l-2 border-[#B99A5B]/40 last:border-l-transparent">
                    <span className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-[#B99A5B] border-2 border-white dark:border-[#181816]" />
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <strong className="text-[#171717] dark:text-white font-serif">{evt.action}</strong>
                        <span className="font-mono text-[10px] text-[#8C6D2B] dark:text-[#D8B772] font-semibold">
                          {new Date(evt.timestamp).toLocaleString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#6F6A60] dark:text-[#A8A196]">
                        Actor: <span className="font-medium text-[#171717] dark:text-white">{evt.actor}</span>
                      </div>
                      {evt.notes && (
                        <p className="text-xs text-[#4A463E] dark:text-[#D1C9BD] bg-[#FAF8F5] dark:bg-[#201E1A] p-2.5 rounded border border-[#E8E1D4] dark:border-[#2D2B26] mt-1">
                          {evt.notes}
                        </p>
                      )}
                    </div>
                  </div>
                ));
              })()}
            </div>

            <div className="flex justify-end pt-3 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                className="px-4 py-2 bg-[#121110] text-white rounded-lg text-xs font-mono uppercase font-bold cursor-pointer"
              >
                Close Audit Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-[#181816] p-3 rounded-xl border border-white/20 shadow-2xl flex flex-col items-center cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-2 text-white px-2">
              <span className="text-xs font-mono font-bold text-[#FACC15]">{lightboxImage.label}</span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="text-white/80 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>
            <div className="overflow-auto max-h-[75vh] flex items-center justify-center bg-black/40 rounded">
              <img src={lightboxImage.url} alt={lightboxImage.label} className="max-w-full max-h-[72vh] object-contain rounded" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
