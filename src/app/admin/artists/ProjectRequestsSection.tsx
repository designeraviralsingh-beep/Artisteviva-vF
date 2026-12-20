"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  ExternalLink,
  Check,
  Eye,
  MapPin,
  Mail,
  Phone,
  Package,
  Sparkles,
  Truck,
  Clock,
  RotateCcw,
  Star,
  MessageSquare,
  DollarSign,
  Palette,
  Send,
  Calendar,
  Layers,
  HelpCircle,
  User,
  ArrowUpRight,
  ShieldCheck,
  History,
  Upload,
  Image as ImageIcon
} from "lucide-react";
import type { ProjectRequest } from "@/lib/db";
import { emitLiveSync, subscribeLiveSync } from "@/lib/liveSync";

interface Props {
  initialRequests: ProjectRequest[];
  initialStats?: any;
  registeredArtists?: any[];
  showBanner: (type: "success" | "error", message: string) => void;
}

export default function ProjectRequestsSection({
  initialRequests = [],
  initialStats,
  registeredArtists = [],
  showBanner,
}: Props) {
  const [requests, setRequests] = useState<ProjectRequest[]>(initialRequests);

  React.useEffect(() => {
    setRequests(initialRequests);
  }, [initialRequests]);
  const [activeSubsection, setActiveSubsection] = useState<
    "new" | "in_review_by_customer" | "payment_pending" | "in_progress" | "out_for_delivery" | "completed" | "rejected" | "all"
  >("new");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Modal 1: Proposals Details (Multiple proposals allowed)
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [targetRequest, setTargetRequest] = useState<ProjectRequest | null>(null);
  const [proposalsList, setProposalsList] = useState<Array<{
    id?: string;
    artistName: string;
    artistProfileLink: string;
    artistPortfolioLink: string;
    quotedPrice: string;
    artworkFinalSize: string;
    estimatedDeliveryTime: string;
    notes: string;
  }>>([]);

  const addProposalItem = () => {
    setProposalsList((prev) => [
      ...prev,
      {
        id: `prop_${Date.now()}_${prev.length}`,
        artistName: registeredArtists?.[prev.length % (registeredArtists.length || 1)]?.name || "",
        artistProfileLink: registeredArtists?.[prev.length % (registeredArtists.length || 1)]?.slug
          ? `/artists/${registeredArtists[prev.length % (registeredArtists.length || 1)].slug}`
          : "",
        artistPortfolioLink: "",
        quotedPrice: String(targetRequest?.budgetMin || 5000),
        artworkFinalSize: targetRequest?.preferredSize || "A2 (16.5 × 23.4 inches)",
        estimatedDeliveryTime: "14 Days",
        notes: "",
      },
    ]);
  };

  const removeProposalItem = (index: number) => {
    if (proposalsList.length <= 1) return;
    setProposalsList((prev) => prev.filter((_, i) => i !== index));
  };

  const updateProposalField = (index: number, field: string, val: string) => {
    setProposalsList((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  // Modal 2: Reject Request
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // Modal 3: Mark Out for Delivery (Shipping Details)
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [shippingForm, setShippingForm] = useState({
    shippingPartner: "Blue Dart Express",
    trackingId: "",
    trackingUrl: "",
  });

  // Modal 4: Image Viewer / Lightbox
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  // Modal 5: Artwork Progress & Revision Upload (Req 4)
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [progressStageInput, setProgressStageInput] = useState<string>("in_progress");
  const [progressPreviewInput, setProgressPreviewInput] = useState<string>("");
  const [progressNotesInput, setProgressNotesInput] = useState<string>("");
  const [completionTimeInput, setCompletionTimeInput] = useState<string>("");
  const [completionModalOpen, setCompletionModalOpen] = useState(false);
  const [uploadingProgressPhoto, setUploadingProgressPhoto] = useState<boolean>(false);

  const handleUploadProjectProgressPhoto = async (file: File) => {
    setUploadingProgressPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      setProgressPreviewInput(data.url);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to upload progress photo");
    } finally {
      setUploadingProgressPhoto(false);
    }
  };

  // Modal 6: Audit Trail Timeline Modal (Req 19)
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedHistoryRequest, setSelectedHistoryRequest] = useState<ProjectRequest | null>(null);

  // Refresh requests from API
  const refreshRequests = React.useCallback(async () => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/project-requests", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.projectRequests)) {
        setRequests(data.projectRequests);
      }
    } catch (err: any) {
      showBanner("error", err.message || "Failed to refresh requests");
    } finally {
      setActionLoading(false);
    }
  }, [showBanner]);

  React.useEffect(() => {
    return subscribeLiveSync(["project_requests", "orders", "all"], refreshRequests);
  }, [refreshRequests]);

  // Subsections count calculations
  const newCount = requests.filter((r) => r.status === "new").length;
  const inReviewCount = requests.filter((r) => r.status === "in_review_by_customer").length;
  const paymentPendingCount = requests.filter((r) => r.status === "payment_pending").length;
  const inProgressCount = requests.filter((r) => r.status === "in_progress").length;
  const outForDeliveryCount = requests.filter((r) => r.status === "out_for_delivery").length;
  const completedCount = requests.filter((r) => r.status === "completed").length;
  const rejectedCount = requests.filter((r) => r.status === "rejected").length;

  // Filtered requests by active subsection and search query
  const filteredRequests = requests.filter((req) => {
    if (activeSubsection !== "all" && req.status !== activeSubsection) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = req.customerName.toLowerCase().includes(q);
      const matchEmail = req.customerEmail.toLowerCase().includes(q);
      const matchPhone = req.customerPhone.toLowerCase().includes(q);
      const matchId = req.requestId.toLowerCase().includes(q);
      const matchType = req.artworkType.toLowerCase().includes(q);
      const matchArtist = (req.artistName || "").toLowerCase().includes(q);
      return matchName || matchEmail || matchPhone || matchId || matchType || matchArtist;
    }
    return true;
  });

  // Open Accept Modal
  const handleOpenAccept = (req: ProjectRequest) => {
    setTargetRequest(req);
    if (Array.isArray(req.proposals) && req.proposals.length > 0) {
      setProposalsList(
        req.proposals.map((p) => ({
          id: p.id,
          artistName: p.artistName || "",
          artistProfileLink: p.artistProfileLink || "",
          artistPortfolioLink: p.artistPortfolioLink || "",
          quotedPrice: String(p.quotedPrice || req.budgetMin || 5000),
          artworkFinalSize: p.artworkFinalSize || req.preferredSize || "A2 (16.5 × 23.4 inches)",
          estimatedDeliveryTime: p.estimatedDeliveryTime || "14 Days",
          notes: p.notes || "",
        }))
      );
    } else {
      setProposalsList([
        {
          id: `prop_${Date.now()}_0`,
          artistName: req.artistName || registeredArtists?.[0]?.name || "",
          artistProfileLink: req.artistProfileLink || (registeredArtists?.[0]?.slug ? `/artists/${registeredArtists[0].slug}` : ""),
          artistPortfolioLink: req.artistPortfolioLink || "",
          quotedPrice: req.quotedPrice ? String(req.quotedPrice) : String(req.budgetMin || 5000),
          artworkFinalSize: req.artworkFinalSize || req.preferredSize || "A2 (16.5 × 23.4 inches)",
          estimatedDeliveryTime: req.estimatedDeliveryTime || "14 Days",
          notes: "",
        },
      ]);
    }
    setAcceptModalOpen(true);
  };

  // Submit Accept (Artist Proposals)
  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;
    for (let i = 0; i < proposalsList.length; i++) {
      const p = proposalsList[i];
      if (!p.artistName.trim()) {
        showBanner("error", `Artist Name is required for Proposal #${i + 1}.`);
        return;
      }
      if (!p.quotedPrice || Number(p.quotedPrice) <= 0) {
        showBanner("error", `Valid Quoted Price (₹) is required for Proposal #${i + 1}.`);
        return;
      }
    }

    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/project-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_proposals",
          proposals: proposalsList.map((p) => ({
            ...p,
            quotedPrice: Number(p.quotedPrice),
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit proposals");

      setRequests((prev) =>
        prev.map((r) => (r.id === targetRequest.id ? data.projectRequest : r))
      );
      emitLiveSync(["project_requests", "orders"]);
      showBanner("success", `Artist proposals submitted! Request ${targetRequest.requestId} moved to In Review by Customer.`);
      setAcceptModalOpen(false);
      setTargetRequest(null);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to submit proposal");
    } finally {
      setActionLoading(false);
    }
  };

  // Open Reject Modal
  const handleOpenReject = (req: ProjectRequest) => {
    setTargetRequest(req);
    setRejectionReason("");
    setRejectModalOpen(true);
  };

  // Submit Reject
  const handleSubmitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;
    if (!rejectionReason.trim()) {
      showBanner("error", "Rejection reason is required.");
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/project-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reject",
          rejectionReason: rejectionReason.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reject request");

      setRequests((prev) =>
        prev.map((r) => (r.id === targetRequest.id ? data.projectRequest : r))
      );
      emitLiveSync(["project_requests", "orders"]);
      showBanner("success", `Request ${targetRequest.requestId} marked as Rejected.`);
      setRejectModalOpen(false);
      setTargetRequest(null);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to reject request");
    } finally {
      setActionLoading(false);
    }
  };

  // Open Dispatch Modal
  const handleOpenDispatch = (req: ProjectRequest) => {
    setTargetRequest(req);
    setShippingForm({
      shippingPartner: req.shippingPartner || "Blue Dart Express",
      trackingId: req.trackingId || "",
      trackingUrl: req.trackingUrl || "",
    });
    setDispatchModalOpen(true);
  };

  // Submit Dispatch (Out for Delivery)
  const handleSubmitDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;
    if (!shippingForm.shippingPartner.trim()) {
      showBanner("error", "Shipping partner is required.");
      return;
    }
    if (!shippingForm.trackingId.trim()) {
      showBanner("error", "Tracking ID is required.");
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/project-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "out_for_delivery",
          shippingPartner: shippingForm.shippingPartner.trim(),
          trackingId: shippingForm.trackingId.trim(),
          trackingUrl: shippingForm.trackingUrl.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update shipping info");

      setRequests((prev) =>
        prev.map((r) => (r.id === targetRequest.id ? data.projectRequest : r))
      );
      emitLiveSync(["project_requests", "orders"]);
      showBanner("success", `Request ${targetRequest.requestId} marked as Out for Delivery.`);
      setDispatchModalOpen(false);
      setTargetRequest(null);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to mark out for delivery");
    } finally {
      setActionLoading(false);
    }
  };

  // Mark Completed
  const handleMarkCompleted = async (req: ProjectRequest) => {
    if (!confirm(`Mark project request ${req.requestId} as Delivered & Completed?`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/project-requests/${req.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete" }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to complete request");

      setRequests((prev) =>
        prev.map((r) => (r.id === req.id ? data.projectRequest : r))
      );
      emitLiveSync(["project_requests", "orders"]);
      showBanner("success", `Request ${req.requestId} successfully marked as Completed.`);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to complete request");
    } finally {
      setActionLoading(false);
    }
  };

  // Verify Payment Action (Req 14)
  const handleVerifyPayment = async (req: ProjectRequest) => {
    if (!confirm(`Confirm and verify payment for project request ${req.requestId}? This locks escrow and advances commission to In Progress.`)) {
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/project-requests/${req.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify_payment" }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to verify payment");

      setRequests((prev) =>
        prev.map((r) => (r.id === req.id ? data.projectRequest : r))
      );
      emitLiveSync(["project_requests", "orders"]);
      showBanner("success", `Payment verified for ${req.requestId}! Order is now In Progress.`);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to verify payment");
    } finally {
      setActionLoading(false);
    }
  };

  // Artwork Progress & Revision Handlers (Req 4)
  const handleOpenProgress = (req: ProjectRequest) => {
    setTargetRequest(req);
    setProgressStageInput(req.status === "in_progress" ? "in_progress" : req.status);
    setProgressPreviewInput(req.progressPreviewImage || "");
    setProgressNotesInput(req.progressNotes || "");
    setCompletionTimeInput(req.estimatedDeliveryTime || req.proposalDeliveryDays || "");
    setProgressModalOpen(true);
  };

  const handleOpenCompletionTime = (req: ProjectRequest) => {
    setTargetRequest(req);
    setCompletionTimeInput(req.estimatedDeliveryTime || req.proposalDeliveryDays || "");
    setCompletionModalOpen(true);
  };

  const handleSubmitCompletionTime = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/project-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_completion_time",
          estimatedDeliveryTime: completionTimeInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update completion time");

      setRequests((prev) =>
        prev.map((r) => (r.id === targetRequest.id ? data.projectRequest : r))
      );
      emitLiveSync(["project_requests", "orders"]);
      showBanner("success", `Estimated completion time updated for ${targetRequest.requestId}.`);
      setCompletionModalOpen(false);
      setTargetRequest(null);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to update completion time");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRequest) return;

    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/project-requests/${targetRequest.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_progress",
          stage: progressStageInput,
          progressPreviewImage: progressPreviewInput.trim() || undefined,
          notes: progressNotesInput.trim() || undefined,
          estimatedDeliveryTime: completionTimeInput.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update artwork progress");

      setRequests((prev) =>
        prev.map((r) => (r.id === targetRequest.id ? data.projectRequest : r))
      );
      emitLiveSync(["project_requests", "orders"]);
      showBanner("success", `Artwork progress and preview updated for ${targetRequest.requestId}.`);
      setProgressModalOpen(false);
      setTargetRequest(null);
    } catch (err: any) {
      showBanner("error", err.message || "Failed to update artwork progress");
    } finally {
      setActionLoading(false);
    }
  };

  // Audit Trail Handler (Req 19)
  const handleOpenHistory = (req: ProjectRequest) => {
    setSelectedHistoryRequest(req);
    setHistoryModalOpen(true);
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER & SUBSECTIONS TAB BAR
      ────────────────────────────────────────────────────────────── */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-sm shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-[#B99A5B] uppercase tracking-widest font-semibold block">
            CONCIERGE ARTIST MATCHING &amp; PROPOSALS
          </span>
          <h2 className="font-serif text-2xl text-[#171717] mt-0.5">Project Requests</h2>
          <p className="text-xs text-[#6F6A60] mt-1">
            Review customer artwork briefs, collect and assign artist proposals, and track execution to final delivery.
          </p>
        </div>

        {/* Subsections: New Requests, In Review, Payment Pending, In Progress, Out for Delivery, Completed, Rejected */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* New Requests */}
          <button
            type="button"
            onClick={() => setActiveSubsection("new")}
            className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubsection === "new"
                ? "bg-[#B99A5B] text-[#171717] shadow-xs"
                : "bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]"
            }`}
          >
            <span>New Requests</span>
            {newCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeSubsection === "new" ? "bg-[#171717] text-[#FAF8F2]" : "bg-amber-100 text-amber-800"
              }`}>
                {newCount}
              </span>
            )}
          </button>

          {/* In Review */}
          <button
            type="button"
            onClick={() => setActiveSubsection("in_review_by_customer")}
            className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubsection === "in_review_by_customer"
                ? "bg-[#B99A5B] text-[#171717] shadow-xs"
                : "bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]"
            }`}
          >
            <span>In Review</span>
            {inReviewCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeSubsection === "in_review_by_customer" ? "bg-[#171717] text-[#FAF8F2]" : "bg-amber-100 text-amber-800"
              }`}>
                {inReviewCount}
              </span>
            )}
          </button>

          {/* Payment Pending */}
          <button
            type="button"
            onClick={() => setActiveSubsection("payment_pending")}
            className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubsection === "payment_pending"
                ? "bg-[#B99A5B] text-[#171717] shadow-xs"
                : "bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]"
            }`}
          >
            <span>Payment Pending</span>
            {paymentPendingCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeSubsection === "payment_pending" ? "bg-[#171717] text-[#FAF8F2]" : "bg-indigo-100 text-indigo-800"
              }`}>
                {paymentPendingCount}
              </span>
            )}
          </button>

          {/* In Progress */}
          <button
            type="button"
            onClick={() => setActiveSubsection("in_progress")}
            className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubsection === "in_progress"
                ? "bg-[#B99A5B] text-[#171717] shadow-xs"
                : "bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]"
            }`}
          >
            <span>In Progress</span>
            {inProgressCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeSubsection === "in_progress" ? "bg-[#171717] text-[#FAF8F2]" : "bg-blue-100 text-blue-800"
              }`}>
                {inProgressCount}
              </span>
            )}
          </button>

          {/* Out for Delivery */}
          <button
            type="button"
            onClick={() => setActiveSubsection("out_for_delivery")}
            className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubsection === "out_for_delivery"
                ? "bg-[#B99A5B] text-[#171717] shadow-xs"
                : "bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]"
            }`}
          >
            <span>Out for Delivery</span>
            {outForDeliveryCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeSubsection === "out_for_delivery" ? "bg-[#171717] text-[#FAF8F2]" : "bg-purple-100 text-purple-800"
              }`}>
                {outForDeliveryCount}
              </span>
            )}
          </button>

          {/* Completed */}
          <button
            type="button"
            onClick={() => setActiveSubsection("completed")}
            className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubsection === "completed"
                ? "bg-[#B99A5B] text-[#171717] shadow-xs"
                : "bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]"
            }`}
          >
            <span>Completed</span>
            {completedCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeSubsection === "completed" ? "bg-[#171717] text-[#FAF8F2]" : "bg-emerald-100 text-emerald-800"
              }`}>
                {completedCount}
              </span>
            )}
          </button>

          {/* Rejected */}
          <button
            type="button"
            onClick={() => setActiveSubsection("rejected")}
            className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubsection === "rejected"
                ? "bg-[#B99A5B] text-[#171717] shadow-xs"
                : "bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]"
            }`}
          >
            <span>Rejected</span>
            {rejectedCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeSubsection === "rejected" ? "bg-[#171717] text-[#FAF8F2]" : "bg-red-100 text-red-800"
              }`}>
                {rejectedCount}
              </span>
            )}
          </button>

          {/* All */}
          <button
            type="button"
            onClick={() => setActiveSubsection("all")}
            className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer ${
              activeSubsection === "all"
                ? "bg-[#171717] text-[#FAF8F2]"
                : "bg-[#FAF8F2] text-[#6F6A60] hover:text-[#171717] border border-[#E8E1D4]"
            }`}
          >
            <span>All ({requests.length})</span>
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. SEARCH & FILTER TOOLBAR
      ────────────────────────────────────────────────────────────── */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-3 rounded-sm flex items-center justify-between gap-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6F6A60] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Request ID, customer, email, phone, artist..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-xs text-[#171717] placeholder-[#6F6A60]/60 pl-9 pr-3 py-2 rounded-sm focus:outline-none focus:border-[#B99A5B]"
          />
        </div>

        <button
          type="button"
          onClick={refreshRequests}
          disabled={actionLoading}
          className="px-3 py-2 bg-[#FAF8F2] hover:bg-white border border-[#E8E1D4] text-xs text-[#6F6A60] hover:text-[#171717] rounded-sm transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${actionLoading ? "animate-spin text-[#B99A5B]" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. PROJECT REQUESTS CARDS LIST
      ────────────────────────────────────────────────────────────── */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white border border-[#E8E1D4] p-12 text-center rounded-sm space-y-2">
          <FileText className="w-10 h-10 text-[#6F6A60]/40 mx-auto" />
          <h3 className="font-serif text-lg text-[#171717]">No Project Requests Found</h3>
          <p className="text-xs text-[#6F6A60]">
            No submissions match your active subsection or search query.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredRequests.map((req) => {
            const hasProposal = Boolean(req.artistName);

            return (
              <div
                key={req.id}
                className="bg-[#FFFFFF] border-2 border-[#E8E1D4] hover:border-[#B99A5B]/80 rounded-sm p-6 shadow-xs transition-all space-y-5 text-left"
              >
                {/* Header Row: ID, Date, Status Badge, and Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E1D4] pb-4">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-sm font-black text-[#171717] bg-[#FAF8F2] border border-[#E8E1D4] px-2.5 py-1 rounded">
                      {req.requestId}
                    </span>
                    <span className="text-xs text-[#6F6A60]">
                      Submitted {new Date(req.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`px-2.5 py-0.5 text-[10px] uppercase font-mono font-bold rounded border ${
                        req.status === "new"
                          ? "bg-amber-100 text-amber-800 border-amber-300"
                          : req.status === "in_review_by_customer"
                          ? "bg-amber-50 text-amber-900 border-amber-300"
                          : req.status === "payment_pending"
                          ? "bg-indigo-100 text-indigo-800 border-indigo-300"
                          : req.status === "in_progress"
                          ? "bg-blue-100 text-blue-800 border-blue-300"
                          : req.status === "out_for_delivery"
                          ? "bg-purple-100 text-purple-800 border-purple-300"
                          : req.status === "completed"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : "bg-red-100 text-red-800 border-red-300"
                      }`}
                    >
                      {req.status === "new" && "New Request"}
                      {req.status === "in_review_by_customer" && "In Review by Customer"}
                      {req.status === "payment_pending" && "Payment Pending"}
                      {req.status === "in_progress" && "In Progress"}
                      {req.status === "out_for_delivery" && "Out for Delivery"}
                      {req.status === "completed" && "Completed"}
                      {req.status === "rejected" && "Rejected"}
                    </span>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Action 1: Accept & Propose Artists (For New requests) */}
                    {req.status === "new" && (
                      <button
                        type="button"
                        onClick={() => handleOpenAccept(req)}
                        className="px-3.5 py-1.5 rounded bg-[#FACC15] hover:bg-[#EAB308] border border-[#121110] text-[#121110] font-mono text-xs font-black uppercase tracking-wider shadow-2xs hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept &amp; Enter Proposals</span>
                      </button>
                    )}

                    {/* Action 2: Edit Proposals (For in_review or payment_pending) */}
                    {(req.status === "in_review_by_customer" || req.status === "payment_pending") && (
                      <button
                        type="button"
                        onClick={() => handleOpenAccept(req)}
                        className="px-3 py-1.5 rounded bg-[#FAF8F2] hover:bg-white border border-[#E8E1D4] text-[#171717] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Edit / Add Proposals
                      </button>
                    )}

                    {/* Action 2B: Verify Payment (Req 14: Enforce Payment Verification stage) */}
                    {(req.status === "payment_pending" || req.paymentStatus === "payment_submitted") && (
                      <button
                        type="button"
                        onClick={() => handleVerifyPayment(req)}
                        className="px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-black uppercase tracking-wider shadow-2xs hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verify Payment</span>
                      </button>
                    )}

                    {/* Action 3: Reject Request (For New, in_review, payment_pending, or in_progress) */}
                    {["new", "in_review_by_customer", "payment_pending", "in_progress"].includes(req.status) && (
                      <button
                        type="button"
                        onClick={() => handleOpenReject(req)}
                        className="px-3 py-1.5 rounded bg-white hover:bg-red-50 border border-red-300 text-red-700 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    )}

                    {/* Action 4: Update Progress & Revision Upload (Req 4) */}
                    {req.status === "in_progress" && (
                      <button
                        type="button"
                        onClick={() => handleOpenProgress(req)}
                        className="px-3.5 py-1.5 rounded bg-[#FAF8F2] hover:bg-white border border-[#B99A5B] text-[#B99A5B] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Update Progress</span>
                      </button>
                    )}

                    {/* Action 4B: Set / Edit Completion Time */}
                    {["in_review_by_customer", "payment_pending", "in_progress", "out_for_delivery"].includes(req.status) && (
                      <button
                        type="button"
                        onClick={() => handleOpenCompletionTime(req)}
                        className="px-3 py-1.5 rounded bg-[#FAF8F2] hover:bg-white border border-[#B99A5B] text-[#8C6D2B] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{req.estimatedDeliveryTime ? "Edit Est. Time" : "Set Est. Time"}</span>
                      </button>
                    )}

                    {/* Action 5: Mark Out for Delivery (For In Progress) */}
                    {req.status === "in_progress" && (
                      <button
                        type="button"
                        onClick={() => handleOpenDispatch(req)}
                        className="px-3.5 py-1.5 rounded bg-[#C7D2FE] hover:bg-[#A5B4FC] border border-[#4338CA] text-[#312E81] font-mono text-xs font-black uppercase tracking-wider shadow-2xs hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Mark Out for Delivery</span>
                      </button>
                    )}

                    {/* Action 6: Edit Proposal (For In Progress) */}
                    {req.status === "in_progress" && (
                      <button
                        type="button"
                        onClick={() => handleOpenAccept(req)}
                        className="px-3 py-1.5 rounded bg-[#FAF8F2] hover:bg-white border border-[#E8E1D4] text-[#171717] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Edit Proposal
                      </button>
                    )}

                    {/* Action 6: Update Tracking & Complete (For Out for Delivery) */}
                    {req.status === "out_for_delivery" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenDispatch(req)}
                          className="px-3 py-1.5 rounded bg-[#FAF8F2] hover:bg-white border border-[#E8E1D4] text-[#171717] font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          Update Tracking
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkCompleted(req)}
                          className="px-3.5 py-1.5 rounded bg-[#BBF7D0] hover:bg-[#86EFAC] border border-[#16A34A] text-[#064E3B] font-mono text-xs font-black uppercase tracking-wider shadow-2xs hover:-translate-y-0.5 transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark as Completed</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* 2-Column Dossier: Left = Customer Requirements; Right = Selected Artist Proposal / Fulfillment */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* LEFT: Customer Requirements */}
                  <div className="space-y-4 bg-[#FAF8F5] dark:bg-[#121110] p-4 sm:p-5 rounded-lg border border-[#E8E1D4] dark:border-[#262420]">
                    <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#262420] pb-2">
                      <span className="font-mono text-xs font-black uppercase text-[#B99A5B] tracking-wider">
                        Customer Request Details
                      </span>
                      <span className="text-[11px] font-mono text-[#6F6A60]">
                        Budget: ₹{req.budgetMin?.toLocaleString("en-IN")} – ₹{req.budgetMax?.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Customer Info */}
                    <div className="space-y-1 text-xs">
                      <div className="font-bold text-[#171717] dark:text-white text-sm">
                        {req.customerName}
                      </div>
                      <div className="flex items-center gap-4 text-[#6F6A60] dark:text-[#A8A196] flex-wrap">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-[#B99A5B]" />
                          <a href={`mailto:${req.customerEmail}`} className="hover:underline">
                            {req.customerEmail}
                          </a>
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-[#B99A5B]" />
                          <a
                            href={`https://wa.me/${req.customerPhone.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline text-emerald-600 font-bold"
                          >
                            {req.customerPhone} (WhatsApp)
                          </a>
                        </span>
                      </div>
                    </div>

                    {/* Specifications */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs pt-1">
                      <div>
                        <span className="text-[10px] font-mono text-[#6F6A60] block uppercase">Style/Medium</span>
                        <span className="font-bold text-[#171717] dark:text-white">
                          {req.artworkType} {req.artworkTypeOther ? `(${req.artworkTypeOther})` : ""}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-[#6F6A60] block uppercase">Surface</span>
                        <span className="font-bold text-[#171717] dark:text-white">
                          {req.artworkSurface} {req.artworkSurfaceOther ? `(${req.artworkSurfaceOther})` : ""}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-mono text-[#6F6A60] block uppercase">Preferred Size</span>
                        <span className="font-bold text-[#171717] dark:text-white">
                          {req.preferredSize}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <span className="text-[10px] font-mono text-[#6F6A60] block uppercase mb-1">
                        Requirements / Vision
                      </span>
                      <p className="text-xs text-[#4A463E] dark:text-[#D1C9BD] leading-relaxed bg-white dark:bg-[#181816] p-3 rounded border border-[#E8E1D4] dark:border-[#2D2B26]">
                        {req.description}
                      </p>
                    </div>

                    {/* Due Date & Additional */}
                    <div className="flex items-center justify-between text-xs text-[#6F6A60] pt-1">
                      <span>Due: <strong>{req.requiredCompletionDate}</strong></span>
                      {req.additionalInstructions && (
                        <span className="truncate max-w-[200px]" title={req.additionalInstructions}>
                          Note: {req.additionalInstructions}
                        </span>
                      )}
                    </div>

                    {/* Uploaded Reference Images */}
                    {req.referenceImages && req.referenceImages.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#6F6A60] block mb-1.5 font-bold">
                          Customer Project Images ({req.referenceImages.length})
                        </span>
                        <div className="flex items-center gap-2 overflow-x-auto py-1">
                          {req.referenceImages.map((imgUrl, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setPreviewPhoto(imgUrl)}
                              className="w-16 h-16 rounded border-2 border-[#121110] overflow-hidden shrink-0 group relative hover:opacity-90 transition-opacity"
                            >
                              <img src={imgUrl} alt={`Ref ${idx + 1}`} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                                <Eye className="w-4 h-4" />
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT: Selected Artist Proposal & Fulfillment Information */}
                  <div className="space-y-4 bg-white dark:bg-[#181816] p-4 sm:p-5 rounded-lg border-2 border-[#121110] relative">
                    
                    <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-2">
                      <span className="font-mono text-xs font-black uppercase text-[#121110] dark:text-white tracking-wider flex items-center gap-1.5">
                        <Palette className="w-4 h-4 text-[#B99A5B]" />
                        <span>Selected Artist Proposal &amp; Order Status</span>
                      </span>

                      {req.status === "rejected" && (
                        <span className="text-[10px] font-mono text-red-600 font-bold uppercase">
                          Rejected Request
                        </span>
                      )}
                    </div>

                    {/* Case 1: Rejection Reason */}
                    {req.status === "rejected" && (
                      <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-300 text-red-800 dark:text-red-200 text-xs space-y-1">
                        <span className="font-mono font-bold uppercase block text-[10px]">Rejection Reason</span>
                        <p>{req.rejectionReason || "No reason specified."}</p>
                      </div>
                    )}

                    {/* Case 2: New Request (Awaiting Proposal) */}
                    {!hasProposal && req.status === "new" && (
                      <div className="py-8 text-center space-y-3">
                        <Palette className="w-8 h-8 text-[#B99A5B]/40 mx-auto" />
                        <h4 className="font-serif text-base text-[#171717] dark:text-white">
                          No Artist Proposal Selected Yet
                        </h4>
                        <p className="text-xs text-[#6F6A60] max-w-xs mx-auto">
                          Click &quot;Accept &amp; Enter Proposal&quot; to forward quotation and artist details to the customer.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleOpenAccept(req)}
                          className="px-4 py-2 bg-[#FACC15] hover:bg-[#EAB308] border border-[#121110] text-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded shadow-xs"
                        >
                          Enter Artist Proposal
                        </button>
                      </div>
                    )}

                    {/* Case 3: Proposals Details Present */}
                    {hasProposal && (
                      <div className="space-y-3 text-xs">
                        {Array.isArray(req.proposals) && req.proposals.length > 1 ? (
                          <div className="space-y-2">
                            <span className="text-[10px] font-mono font-bold uppercase text-[#8C6D2B] dark:text-[#D8B772] block">
                              Proposals Submitted to Patron ({req.proposals.length})
                            </span>
                            <div className="space-y-2">
                              {req.proposals.map((p, pIdx) => (
                                <div
                                  key={p.id || pIdx}
                                  className={`p-2.5 rounded border ${
                                    p.accepted
                                      ? "bg-emerald-50/70 border-emerald-400 text-emerald-950"
                                      : "bg-[#FAF8F2] dark:bg-[#121110] border-[#E8E1D4] dark:border-[#262420]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-[#171717] dark:text-white">
                                      {p.artistName}
                                    </span>
                                    <span className="font-mono font-black text-xs text-[#14532D] dark:text-[#86EFAC]">
                                      ₹{Number(p.quotedPrice).toLocaleString("en-IN")}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between text-[11px] text-[#6F6A60] mt-1">
                                    <span>Time: {p.estimatedDeliveryTime || "14 Days"} · Size: {p.artworkFinalSize || req.preferredSize}</span>
                                    {p.accepted ? (
                                      <span className="px-1.5 py-0.2 bg-emerald-600 text-white font-bold text-[9px] rounded uppercase">
                                        Patron Selected
                                      </span>
                                    ) : (
                                      <span className="text-[10px] italic">
                                        {req.status === "in_review_by_customer" ? "Awaiting Decision" : "Alternate Bid"}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-3 bg-[#FAF8F2] dark:bg-[#121110] p-3 rounded border border-[#E8E1D4] dark:border-[#262420]">
                            <div>
                              <span className="text-[10px] font-mono text-[#6F6A60] block uppercase">Selected Artist</span>
                              <span className="font-bold text-sm text-[#121110] dark:text-white">
                                {req.artistName}
                              </span>
                              {req.artistProfileLink && (
                                <Link
                                  href={req.artistProfileLink}
                                  target="_blank"
                                  className="text-[11px] text-[#B99A5B] hover:underline flex items-center gap-1 mt-0.5"
                                >
                                  <span>View Profile</span>
                                  <ExternalLink className="w-3 h-3" />
                                </Link>
                              )}
                            </div>

                            <div>
                              <span className="text-[10px] font-mono text-[#6F6A60] block uppercase">Quoted Price</span>
                              <span className="font-mono text-base font-black text-[#14532D] dark:text-[#86EFAC]">
                                ₹{req.quotedPrice?.toLocaleString("en-IN")}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          <div>
                            <span className="text-[10px] font-mono text-[#6F6A60] block uppercase">Artwork Size</span>
                            <span className="font-bold text-[#171717] dark:text-white">
                              {req.artworkFinalSize || req.preferredSize}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-[#6F6A60] block uppercase">Delivery Time</span>
                            <span className="font-bold text-[#171717] dark:text-white">
                              {req.estimatedDeliveryTime}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-[#6F6A60] block uppercase">Payment Status</span>
                            <span className="font-bold text-[#171717] dark:text-white truncate block">
                              {req.paymentStatus === "paid" ? "Paid (Verified)" : req.paymentStatus === "payment_submitted" ? "Submitted (Verify)" : "Payment Pending"}
                            </span>
                          </div>
                        </div>

                        {(req.paymentTransactionRef || req.paymentMethod || req.paymentDate || req.shippingAddress) && (
                          <div className="p-3 bg-[#FAF8F2] dark:bg-[#121110] border border-[#B99A5B]/40 rounded space-y-1.5 text-xs">
                            <span className="text-[10px] font-mono font-bold uppercase text-[#8C6D2B] block">
                              Razorpay Payment &amp; Shipping Record
                            </span>
                            {(req.paymentAmount != null || req.quotedPrice != null) && (
                              <div className="flex justify-between">
                                <span className="text-[#6F6A60]">Paid Amount:</span>
                                <strong className="text-[#171717] dark:text-white">₹{Number(req.paymentAmount || req.quotedPrice || 0).toLocaleString("en-IN")}</strong>
                              </div>
                            )}
                            {req.paymentMethod && (
                              <div className="flex justify-between">
                                <span className="text-[#6F6A60]">Method:</span>
                                <strong className="text-[#171717] dark:text-white">{req.paymentMethod}</strong>
                              </div>
                            )}
                            {req.paymentTransactionRef && (
                              <div className="flex justify-between gap-2">
                                <span className="text-[#6F6A60]">Payment ID:</span>
                                <strong className="font-mono text-[#171717] dark:text-white truncate">{req.paymentTransactionRef}</strong>
                              </div>
                            )}
                            {req.razorpayOrderId && (
                              <div className="flex justify-between gap-2">
                                <span className="text-[#6F6A60]">Order ID:</span>
                                <span className="font-mono text-[#171717] dark:text-white truncate">{req.razorpayOrderId}</span>
                              </div>
                            )}
                            {req.paymentDate && (
                              <div className="flex justify-between">
                                <span className="text-[#6F6A60]">Paid At:</span>
                                <span className="text-[#171717] dark:text-white">{new Date(req.paymentDate).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                              </div>
                            )}
                            {req.shippingAddress && (
                              <div className="pt-1 border-t border-[#E8E1D4] dark:border-[#262420] text-[11px]">
                                <span className="text-[#6F6A60] block font-semibold">Shipping Address:</span>
                                <span className="text-[#171717] dark:text-white">
                                  {req.shippingName ? `${req.shippingName} • ` : ""}
                                  {req.shippingAddress}, {req.shippingCity}
                                  {req.shippingState ? `, ${req.shippingState}` : ""} - {req.shippingPincode}
                                  {req.shippingPhone ? ` (${req.shippingPhone})` : ""}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {req.artistPortfolioLink && (
                          <div className="text-[11px] text-[#6F6A60]">
                            Portfolio Link:{" "}
                            <a
                              href={req.artistPortfolioLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#B99A5B] underline"
                            >
                              {req.artistPortfolioLink}
                            </a>
                          </div>
                        )}

                        {/* Shipping & Delivery Info (if dispatched or completed) */}
                        {(req.shippingPartner || req.trackingId) && (
                          <div className="pt-2 border-t border-[#E8E1D4] dark:border-[#262420] space-y-1">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[#4338CA] dark:text-[#A5B4FC] font-bold block">
                              Shipping &amp; Tracking Information
                            </span>
                            <div className="flex items-center justify-between text-xs">
                              <span>Partner: <strong>{req.shippingPartner}</strong></span>
                              <span>Tracking ID: <strong className="font-mono">{req.trackingId}</strong></span>
                            </div>
                            {req.trackingUrl && (
                              <a
                                href={req.trackingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:underline pt-0.5"
                              >
                                <span>Track Package on Carrier Portal</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        )}

                        {/* Customer Review (if completed and reviewed) */}
                        {req.reviewRating && (
                          <div className="pt-2 border-t border-[#E8E1D4] dark:border-[#262420] bg-amber-50/60 dark:bg-amber-950/20 p-2.5 rounded">
                            <div className="flex items-center gap-1 text-amber-500 mb-1">
                              {[...Array(req.reviewRating)].map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 fill-current" />
                              ))}
                              <span className="text-[10px] font-mono text-[#6F6A60] ml-1">
                                Customer Rating ({req.reviewRating}/5)
                              </span>
                            </div>
                            {req.reviewComment && (
                              <p className="text-xs text-[#171717] dark:text-white italic">
                                &ldquo;{req.reviewComment}&rdquo;
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                  </div>

                </div>

                {/* Split Previews: Artwork Reference & Artwork Progress (Req 3 & 4) */}
                <div className="pt-4 border-t border-[#E8E1D4] dark:border-[#262420] grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Reference Image */}
                  <div className="bg-[#FAF8F5] dark:bg-[#121110] p-3 rounded-lg border border-[#E8E1D4] dark:border-[#262420] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {req.referenceImages && req.referenceImages.length > 0 ? (
                        <div 
                          className="relative w-14 h-14 rounded overflow-hidden border border-[#121110] shrink-0 cursor-pointer group"
                          onClick={() => setPreviewPhoto(req.referenceImages[0])}
                        >
                          <img 
                            src={req.referenceImages[0]} 
                            alt="Reference" 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                            <Eye className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded bg-[#E8E1D4] flex items-center justify-center text-[#6F6A60]">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#B99A5B] font-bold block">
                          Artwork Reference
                        </span>
                        <p className="text-xs font-semibold text-[#171717] dark:text-white">
                          Customer Reference Photo ({req.referenceImages?.length || 0})
                        </p>
                        <span className="text-[10px] text-[#6F6A60]">Click thumbnail to expand</span>
                      </div>
                    </div>
                  </div>

                  {/* Progress / Revision Image */}
                  <div className="bg-[#FAF8F5] dark:bg-[#121110] p-3 rounded-lg border border-[#E8E1D4] dark:border-[#262420] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {req.progressPreviewImage ? (
                        <div 
                          className="relative w-14 h-14 rounded overflow-hidden border border-[#121110] shrink-0 cursor-pointer group"
                          onClick={() => setPreviewPhoto(req.progressPreviewImage!)}
                        >
                          <img 
                            src={req.progressPreviewImage} 
                            alt="Progress" 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                            <Eye className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      ) : (
                        <div className="relative w-14 h-14 rounded overflow-hidden border border-dashed border-[#B99A5B] bg-amber-50/50 flex flex-col items-center justify-center text-center p-1">
                          <span className="text-[8px] font-mono font-bold text-[#B99A5B] uppercase leading-tight">
                            Artwork in Progress
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#B99A5B] font-bold block">
                          Artwork Progress
                        </span>
                        <p className="text-xs font-semibold text-[#171717] dark:text-white">
                          {req.progressPreviewImage ? "Artist Progress Uploaded" : "Awaiting Artist Revision Upload"}
                        </p>
                        <span className="text-[10px] text-[#6F6A60]">
                          {req.progressNotes ? req.progressNotes : "Uploaded via Owner Portal / Artist studio"}
                        </span>
                      </div>
                    </div>

                    {req.status === "in_progress" && (
                      <button
                        type="button"
                        onClick={() => handleOpenProgress(req)}
                        className="px-2.5 py-1 text-[11px] font-mono font-bold text-[#B99A5B] hover:text-[#171717] border border-[#B99A5B] rounded bg-white hover:bg-[#FEF08A]/30 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Upload Progress
                      </button>
                    )}
                  </div>
                </div>

                {/* Card Footer: Audit Trail & Details */}
                <div className="pt-3 border-t border-[#E8E1D4] dark:border-[#262420] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenHistory(req)}
                    className="text-xs text-[#6F6A60] hover:text-[#171717] dark:hover:text-white flex items-center gap-1.5 cursor-pointer underline font-medium"
                  >
                    <History className="w-3.5 h-3.5 text-[#B99A5B]" />
                    <span>View Full Audit Trail ({req.history?.length || 0} events)</span>
                  </button>

                  <div className="flex items-center gap-3 text-xs text-[#6F6A60] font-mono">
                    <span>Payment: <strong className="uppercase">{req.paymentStatus || "pending"}</strong></span>
                    <span>•</span>
                    <span>Surface: <strong>{req.artworkSurface}</strong></span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 1: ENTER & MANAGE ARTIST PROPOSALS (MULTIPLE PROPOSALS)
      ────────────────────────────────────────────────────────────── */}
      {acceptModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-3 border-[#121110] rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-2xl relative text-left my-8 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => {
                setAcceptModalOpen(false);
                setTargetRequest(null);
              }}
              className="absolute top-5 right-5 text-[#6F6A60] hover:text-[#121110] p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="font-mono text-xs font-black uppercase text-[#B99A5B] tracking-wider block">
                ARTIST PROPOSALS &amp; QUOTATIONS
              </span>
              <h3 className="font-serif text-xl sm:text-2xl text-[#121110] font-bold mt-0.5">
                Propose Artists for {targetRequest.requestId}
              </h3>
              <p className="text-xs text-[#6F6A60] mt-1">
                Enter artist quotations and estimated delivery times for patron <strong>{targetRequest.customerName}</strong> ({targetRequest.artworkType}, {targetRequest.preferredSize}). The customer will compare proposals and choose their preferred artist.
              </p>
            </div>

            <form onSubmit={handleSubmitProposal} className="space-y-5 text-xs">
              {proposalsList.map((proposal, idx) => (
                <div key={idx} className="p-4 bg-[#FAF8F5] border-2 border-[#121110] rounded-lg space-y-3 relative">
                  <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-2">
                    <span className="font-mono text-xs font-bold text-[#121110] uppercase">
                      Proposal #{idx + 1}
                    </span>
                    {proposalsList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeProposalItem(idx)}
                        className="text-red-600 hover:text-red-800 text-[11px] font-mono font-bold uppercase flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove Quote</span>
                      </button>
                    )}
                  </div>

                  {/* Registered Artists Quick-Picker */}
                  {registeredArtists && registeredArtists.length > 0 && (
                    <div>
                      <label className="block text-[10px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                        Select from Registered Artists (Optional Quick-Fill)
                      </label>
                      <select
                        className="w-full bg-white border border-[#E8E1D4] p-2 rounded text-xs text-[#121110]"
                        onChange={(e) => {
                          const selected = registeredArtists.find((a) => a.id === e.target.value || a.name === e.target.value);
                          if (selected) {
                            updateProposalField(idx, "artistName", selected.name);
                            updateProposalField(idx, "artistProfileLink", `/artists/${selected.slug || selected.id}`);
                            updateProposalField(idx, "artistPortfolioLink", selected.portfolio?.[0]?.image || selected.coverImage || "");
                            if (selected.startingPrice) {
                              updateProposalField(idx, "quotedPrice", String(selected.startingPrice));
                            }
                          }
                        }}
                      >
                        <option value="">-- Choose Registered Artist or Type Below --</option>
                        {registeredArtists.map((a) => (
                          <option key={a.id || a.slug} value={a.name}>
                            {a.name} ({a.city || "Master Artist"} · From ₹{a.startingPrice || 2000})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Artist Name & Profile Link */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                        Artist Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rohan Mehta"
                        value={proposal.artistName}
                        onChange={(e) => updateProposalField(idx, "artistName", e.target.value)}
                        className="w-full bg-white border-2 border-[#121110] p-2 rounded text-xs font-bold text-[#121110]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                        Artist Profile Link
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. /artists/rohan-mehta"
                        value={proposal.artistProfileLink}
                        onChange={(e) => updateProposalField(idx, "artistProfileLink", e.target.value)}
                        className="w-full bg-white border-2 border-[#121110] p-2 rounded text-xs text-[#121110]"
                      />
                    </div>
                  </div>

                  {/* Portfolio Link & Artwork Final Size */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                        Artwork / Portfolio Link
                      </label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={proposal.artistPortfolioLink}
                        onChange={(e) => updateProposalField(idx, "artistPortfolioLink", e.target.value)}
                        className="w-full bg-white border-2 border-[#121110] p-2 rounded text-xs text-[#121110]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                        Artwork Size *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. A2 (16.5 × 23.4 inches)"
                        value={proposal.artworkFinalSize}
                        onChange={(e) => updateProposalField(idx, "artworkFinalSize", e.target.value)}
                        className="w-full bg-white border-2 border-[#121110] p-2 rounded text-xs text-[#121110]"
                      />
                    </div>
                  </div>

                  {/* Quoted Price & Delivery Time */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                        Quoted Price (₹) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        placeholder="e.g. 4500"
                        value={proposal.quotedPrice}
                        onChange={(e) => updateProposalField(idx, "quotedPrice", e.target.value)}
                        className="w-full bg-white border-2 border-[#121110] p-2 rounded text-xs font-mono font-bold text-[#14532D]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                        Estimated Delivery Time *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 14 Days"
                        value={proposal.estimatedDeliveryTime}
                        onChange={(e) => updateProposalField(idx, "estimatedDeliveryTime", e.target.value)}
                        className="w-full bg-white border-2 border-[#121110] p-2 rounded text-xs text-[#121110]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-[#6F6A60] mb-1">
                      Artist Pitch / Notes (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Will use Belgian 400gsm cotton rag with archival museum framing"
                      value={proposal.notes}
                      onChange={(e) => updateProposalField(idx, "notes", e.target.value)}
                      className="w-full bg-white border border-[#121110] p-2 rounded text-xs text-[#121110]"
                    />
                  </div>
                </div>
              ))}

              {/* Add Another Proposal Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={addProposalItem}
                  className="w-full py-2.5 border-2 border-dashed border-[#B99A5B] bg-[#FAF8F2] hover:bg-[#FAF6EE] text-[#8C6D2B] font-mono text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>+ Add Another Artist Proposal</span>
                </button>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E8E1D4]">
                <button
                  type="button"
                  onClick={() => {
                    setAcceptModalOpen(false);
                    setTargetRequest(null);
                  }}
                  className="px-4 py-2 border border-[#E8E1D4] text-xs font-mono font-bold uppercase rounded hover:bg-[#FAF8F2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-6 py-2.5 bg-[#FACC15] hover:bg-[#EAB308] border-2 border-[#121110] text-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded shadow-xs cursor-pointer"
                >
                  {actionLoading ? "Submitting Proposals..." : `Submit ${proposalsList.length} Proposal${proposalsList.length > 1 ? "s" : ""} to Customer`}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 2: REJECT PROJECT REQUEST
      ────────────────────────────────────────────────────────────── */}
      {rejectModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#121110] rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-left">
            <button
              type="button"
              onClick={() => {
                setRejectModalOpen(false);
                setTargetRequest(null);
              }}
              className="absolute top-4 right-4 text-[#6F6A60] hover:text-[#121110] p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="font-mono text-xs font-black uppercase text-red-600 tracking-wider block">
                REJECT PROJECT REQUEST
              </span>
              <h3 className="font-serif text-xl font-bold text-[#121110] mt-0.5">
                Reject Request: {targetRequest.requestId}
              </h3>
              <p className="text-xs text-[#6F6A60] mt-1">
                Please provide a detailed rejection reason. This reason will be recorded permanently in the dashboard for the customer to review.
              </p>
            </div>

            <form onSubmit={handleSubmitReject} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                  Rejection Reason *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g., Requested medium is currently unavailable within the requested budget range; or image resolution too low for large canvas..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full bg-[#FAF8F5] border-2 border-[#121110] p-3 rounded text-xs text-[#121110]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E8E1D4]">
                <button
                  type="button"
                  onClick={() => {
                    setRejectModalOpen(false);
                    setTargetRequest(null);
                  }}
                  className="px-4 py-2 border border-[#E8E1D4] text-xs font-mono font-bold uppercase rounded hover:bg-[#FAF8F2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-bold uppercase tracking-wider rounded"
                >
                  {actionLoading ? "Rejecting..." : "Confirm Rejection"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 3: MARK OUT FOR DELIVERY (SHIPPING DETAILS)
      ────────────────────────────────────────────────────────────── */}
      {dispatchModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#121110] rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-left">
            <button
              type="button"
              onClick={() => {
                setDispatchModalOpen(false);
                setTargetRequest(null);
              }}
              className="absolute top-4 right-4 text-[#6F6A60] hover:text-[#121110] p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="font-mono text-xs font-black uppercase text-[#4338CA] tracking-wider block">
                STEP D: OUT FOR DELIVERY
              </span>
              <h3 className="font-serif text-xl font-bold text-[#121110] mt-0.5">
                Dispatch Request: {targetRequest.requestId}
              </h3>
              <p className="text-xs text-[#6F6A60] mt-1">
                Enter tracking information so the customer can follow shipment delivery in real time.
              </p>
            </div>

            <form onSubmit={handleSubmitDispatch} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                  Shipping Partner / Courier *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Blue Dart Express, Delhivery, DTDC, India Post..."
                  value={shippingForm.shippingPartner}
                  onChange={(e) => setShippingForm({ ...shippingForm, shippingPartner: e.target.value })}
                  className="w-full bg-[#FAF8F5] border-2 border-[#121110] p-2.5 rounded text-xs text-[#121110]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                  Tracking ID / AWB Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BD-8931024"
                  value={shippingForm.trackingId}
                  onChange={(e) => setShippingForm({ ...shippingForm, trackingId: e.target.value })}
                  className="w-full bg-[#FAF8F5] border-2 border-[#121110] p-2.5 rounded text-xs font-mono font-bold text-[#121110]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                  Carrier Tracking URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://www.bluedart.com/tracking?track=..."
                  value={shippingForm.trackingUrl}
                  onChange={(e) => setShippingForm({ ...shippingForm, trackingUrl: e.target.value })}
                  className="w-full bg-[#FAF8F5] border-2 border-[#121110] p-2.5 rounded text-xs text-[#121110]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E8E1D4]">
                <button
                  type="button"
                  onClick={() => {
                    setDispatchModalOpen(false);
                    setTargetRequest(null);
                  }}
                  className="px-4 py-2 border border-[#E8E1D4] text-xs font-mono font-bold uppercase rounded hover:bg-[#FAF8F2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-[#C7D2FE] hover:bg-[#A5B4FC] border border-[#4338CA] text-[#312E81] font-mono text-xs font-black uppercase tracking-wider rounded"
                >
                  {actionLoading ? "Updating..." : "Save & Mark Out for Delivery"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 5: ARTWORK PROGRESS & REVISION UPLOAD (Req 4)
      ────────────────────────────────────────────────────────────── */}
      {progressModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#121110] rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-left">
            <button
              type="button"
              onClick={() => {
                setProgressModalOpen(false);
                setTargetRequest(null);
              }}
              className="absolute top-4 right-4 text-[#6F6A60] hover:text-[#121110] p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="font-mono text-xs font-black uppercase text-[#B99A5B] tracking-wider block">
                ATELIER PROGRESS &amp; REVISIONS
              </span>
              <h3 className="font-serif text-xl font-bold text-[#121110] mt-0.5">
                Upload Artwork Revision: {targetRequest.requestId}
              </h3>
              <p className="text-xs text-[#6F6A60] mt-1">
                Upload the latest work-in-progress photo from the artist so the patron can view live creation milestones on their dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmitProgress} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                  Artwork Progress Stage *
                </label>
                <select
                  value={progressStageInput}
                  onChange={(e) => setProgressStageInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] border-2 border-[#121110] p-2.5 rounded text-xs text-[#121110] font-medium"
                >
                  <option value="in_progress">Artwork in Progress (Base Sketch / Shading)</option>
                  <option value="review">Artwork Proofing (Client Approval Stage)</option>
                  <option value="approved_for_dispatch">Approved for Dispatch (Framing &amp; Archival Crating)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                  Artwork Progress Photo (Upload Photo)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#FAF8F5] hover:bg-white border-2 border-[#121110] rounded text-xs font-mono font-bold text-[#121110] cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#B99A5B]" />
                    <span>{uploadingProgressPhoto ? "Uploading..." : progressPreviewInput ? "Change Photo" : "Upload Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingProgressPhoto}
                      onChange={(e) => e.target.files?.[0] && handleUploadProjectProgressPhoto(e.target.files[0])}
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
                  <div className="mt-2 relative w-24 aspect-[3/4] rounded border border-[#121110] overflow-hidden">
                    <img src={progressPreviewInput} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                  Estimated Artwork Completion Time
                </label>
                <input
                  type="text"
                  placeholder="e.g. 12–15 days or 18 June 2026"
                  value={completionTimeInput}
                  onChange={(e) => setCompletionTimeInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] border-2 border-[#121110] p-2.5 rounded text-xs text-[#121110]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                  Revision / Artist Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Initial charcoal outline completed. Highlights added around eyes and hair."
                  value={progressNotesInput}
                  onChange={(e) => setProgressNotesInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] border-2 border-[#121110] p-2.5 rounded text-xs text-[#121110]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E8E1D4]">
                <button
                  type="button"
                  onClick={() => {
                    setProgressModalOpen(false);
                    setTargetRequest(null);
                  }}
                  className="px-4 py-2 border border-[#E8E1D4] text-xs font-mono font-bold uppercase rounded hover:bg-[#FAF8F2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-[#FACC15] hover:bg-[#EAB308] border border-[#121110] text-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded"
                >
                  {actionLoading ? "Saving..." : "Save Progress"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 5B: ESTIMATED COMPLETION TIME UPDATE
      ────────────────────────────────────────────────────────────── */}
      {completionModalOpen && targetRequest && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#121110] rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-left">
            <button
              type="button"
              onClick={() => {
                setCompletionModalOpen(false);
                setTargetRequest(null);
              }}
              className="absolute top-4 right-4 text-[#6F6A60] hover:text-[#121110] p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div>
              <span className="font-mono text-xs font-black uppercase text-[#B99A5B] tracking-wider block">
                ARTWORK TIMELINE
              </span>
              <h3 className="font-serif text-xl font-bold text-[#121110] mt-0.5">
                Estimated Completion Time: {targetRequest.requestId}
              </h3>
            </div>
            <form onSubmit={handleSubmitCompletionTime} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#6F6A60] mb-1">
                  Estimated Artwork Completion Time *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 10–14 days or 20 June 2026"
                  value={completionTimeInput}
                  onChange={(e) => setCompletionTimeInput(e.target.value)}
                  className="w-full bg-[#FAF8F5] border-2 border-[#121110] p-2.5 rounded text-xs text-[#121110]"
                />
                <p className="text-[10px] text-[#6F6A60] mt-1">
                  Visible to the patron on their Customer Dashboard.
                </p>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E8E1D4]">
                <button
                  type="button"
                  onClick={() => {
                    setCompletionModalOpen(false);
                    setTargetRequest(null);
                  }}
                  className="px-4 py-2 border border-[#E8E1D4] text-xs font-mono font-bold uppercase rounded hover:bg-[#FAF8F2]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 bg-[#FACC15] hover:bg-[#EAB308] border border-[#121110] text-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded"
                >
                  {actionLoading ? "Saving..." : "Save Time"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 6: AUDIT TRAIL TIMELINE (Req 19)
      ────────────────────────────────────────────────────────────── */}
      {historyModalOpen && selectedHistoryRequest && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#121110] rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative text-left max-h-[85vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => {
                setHistoryModalOpen(false);
                setSelectedHistoryRequest(null);
              }}
              className="absolute top-4 right-4 text-[#6F6A60] hover:text-[#121110] p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="font-mono text-xs font-black uppercase text-[#B99A5B] tracking-wider block">
                IMMUTABLE AUDIT LOG
              </span>
              <h3 className="font-serif text-xl font-bold text-[#121110] mt-0.5 flex items-center gap-2">
                <History className="w-5 h-5 text-[#B99A5B]" />
                <span>Audit Trail — {selectedHistoryRequest.requestId}</span>
              </h3>
              <p className="text-xs text-[#6F6A60] mt-1">
                Permanent chronological record of all status transitions, quotes, payments, and fulfillment events with verified timestamps.
              </p>
            </div>

            {/* Timeline Events */}
            <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E8E1D4] pt-2">
              {selectedHistoryRequest.history && selectedHistoryRequest.history.length > 0 ? (
                selectedHistoryRequest.history.map((event, idx) => (
                  <div key={idx} className="relative text-xs">
                    <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-[#B99A5B] border-2 border-white" />
                    <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#E8E1D4] space-y-1">
                      <div className="flex items-center justify-between text-[11px] gap-2 flex-wrap">
                        <span className="font-bold text-[#121110] uppercase tracking-wide">
                          {event.action}
                        </span>
                        <span className="text-[#6F6A60] font-mono">
                          {new Date(event.timestamp).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                      </div>
                      {event.notes && (
                        <p className="text-[#121110] font-sans text-xs pt-0.5 leading-relaxed">
                          {event.notes}
                        </p>
                      )}
                      <div className="text-[10px] text-[#6F6A60] pt-1 border-t border-[#E8E1D4]/50">
                        Actor: <span className="font-mono font-semibold text-[#121110]">{event.actor}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-[#6F6A60] italic py-4">No audit events recorded yet.</div>
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-[#E8E1D4]">
              <button
                type="button"
                onClick={() => {
                  setHistoryModalOpen(false);
                  setSelectedHistoryRequest(null);
                }}
                className="px-4 py-2 border border-[#E8E1D4] text-xs font-mono font-bold uppercase rounded hover:bg-[#FAF8F2]"
              >
                Close Audit Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 4: IMAGE LIGHTBOX
      ────────────────────────────────────────────────────────────── */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setPreviewPhoto(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={previewPhoto}
              alt="Reference Preview"
              className="max-h-[82vh] max-w-full rounded border-2 border-white object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="absolute -top-10 right-0 text-white hover:text-[#B99A5B] flex items-center gap-1 font-mono text-xs uppercase"
            >
              <X className="w-5 h-5" />
              <span>Close</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
