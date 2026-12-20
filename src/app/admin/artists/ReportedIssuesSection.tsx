"use client";
import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Search,
  ExternalLink,
  User,
  Image as ImageIcon,
  Check,
  X,
  FileText,
  Calendar,
  ShieldCheck,
  Eye,
} from "lucide-react";
import type { OrderIssue } from "@/lib/db";
import { emitLiveSync, subscribeLiveSync } from "@/lib/liveSync";

interface Props {
  initialIssues: OrderIssue[];
  initialStats?: any;
  ownerEmail: string;
  onNavigateToOrder?: (orderId: string, orderType: "custom_portrait" | "shop") => void;
}

export default function ReportedIssuesSection({
  initialIssues,
  initialStats,
  ownerEmail,
  onNavigateToOrder,
}: Props) {
  const [issues, setIssues] = useState<OrderIssue[]>(initialIssues);

  React.useEffect(() => {
    setIssues(initialIssues);
  }, [initialIssues]);
  const [currentTab, setCurrentTab] = useState<"all" | "not_resolved" | "resolved">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  // Evidence preview modal
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Resolve Modal
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<OrderIssue | null>(null);
  const [actionsTakenInput, setActionsTakenInput] = useState("");
  const [resolutionNotesInput, setResolutionNotesInput] = useState("");
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState("");

  const refreshIssues = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/issues?status=all", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setIssues(data.issues || []);
      }
    } catch (err) {
      console.error("Failed to refresh issues:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    return subscribeLiveSync(["issues", "all"], refreshIssues);
  }, [refreshIssues]);

  const pendingIssues = issues.filter((i) => i.status !== "resolved");
  const resolvedIssues = issues.filter((i) => i.status === "resolved");

  const tabIssues =
    currentTab === "all"
      ? issues
      : currentTab === "not_resolved"
      ? pendingIssues
      : resolvedIssues;

  const displayedIssues = tabIssues.filter((issue) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      issue.issueId.toLowerCase().includes(q) ||
      issue.orderId.toLowerCase().includes(q) ||
      issue.customerName.toLowerCase().includes(q) ||
      issue.customerEmail.toLowerCase().includes(q) ||
      issue.category.toLowerCase().includes(q) ||
      issue.description.toLowerCase().includes(q)
    );
  });

  const handleOpenResolve = (issue: OrderIssue) => {
    setSelectedIssue(issue);
    setActionsTakenInput("Investigated with delivery partner & artist; customer contacted directly.");
    setResolutionNotesInput("");
    setResolveError("");
    setResolveModalOpen(true);
  };

  const handleConfirmResolve = async () => {
    if (!selectedIssue) return;
    if (!resolutionNotesInput.trim()) {
      setResolveError("Resolution notes are required to close this issue report.");
      return;
    }

    setResolving(true);
    setResolveError("");

    try {
      const res = await fetch(`/api/admin/issues/${selectedIssue.issueId}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionsTaken: actionsTakenInput.trim(),
          resolutionNotes: resolutionNotesInput.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to resolve issue");

      setResolveModalOpen(false);
      setSelectedIssue(null);
      emitLiveSync(["issues", "orders"]);
      await refreshIssues();
    } catch (err: any) {
      setResolveError(err.message || "Failed to resolve issue");
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* 1. Header & Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-[#6F6A60] tracking-wider block">Total Reports</span>
          <span className="text-xl font-bold font-serif text-[#171717]">{issues.length}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider block">Pending Resolution</span>
          <span className="text-xl font-bold font-serif text-amber-800">{pendingIssues.length}</span>
        </div>
        <div className="bg-[#FFFFFF] p-3.5 border border-[#E8E1D4] rounded-sm shadow-2xs">
          <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider block">Resolved</span>
          <span className="text-xl font-bold font-serif text-emerald-800">{resolvedIssues.length}</span>
        </div>
      </div>

      {/* 2. Subsections & Search Bar */}
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-3 rounded-sm shadow-2xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#E8E1D4] pb-3">
          <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
            <button
              onClick={() => setCurrentTab("all")}
              className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === "all"
                  ? "bg-[#B99A5B] text-[#171717] font-bold shadow-xs"
                  : "text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]"
              }`}
            >
              <span>All</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  currentTab === "all"
                    ? "bg-[#171717] text-[#FAF8F2]"
                    : "bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4]"
                }`}
              >
                {issues.length}
              </span>
            </button>

            <button
              onClick={() => setCurrentTab("not_resolved")}
              className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === "not_resolved"
                  ? "bg-[#B99A5B] text-[#171717] font-bold shadow-xs"
                  : "text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]"
              }`}
            >
              <span>Not Resolved</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  currentTab === "not_resolved"
                    ? "bg-[#171717] text-[#FAF8F2]"
                    : "bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4]"
                }`}
              >
                {pendingIssues.length}
              </span>
            </button>

            <button
              onClick={() => setCurrentTab("resolved")}
              className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === "resolved"
                  ? "bg-[#B99A5B] text-[#171717] font-bold shadow-xs"
                  : "text-[#6F6A60] hover:text-[#171717] hover:bg-[#FAF8F2]"
              }`}
            >
              <span>Resolved</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  currentTab === "resolved"
                    ? "bg-[#171717] text-[#FAF8F2]"
                    : "bg-[#FAF8F2] text-[#6F6A60] border border-[#E8E1D4]"
                }`}
              >
                {resolvedIssues.length}
              </span>
            </button>
          </div>

          <button
            onClick={refreshIssues}
            disabled={loading}
            className="text-xs text-[#6F6A60] hover:text-[#171717] underline cursor-pointer"
          >
            {loading ? "Refreshing..." : "Refresh data"}
          </button>
        </div>

        {/* Search by Issue ID, Order ID, Customer */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#6F6A60] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Issue ID (AV-ISS-00001), Order ID (AV-ORD-... or AV-SHOP-...), Customer, or Category..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
          />
        </div>
      </div>

      {/* 3. Issue Reports List */}
      {displayedIssues.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-12 text-center rounded-sm">
          <AlertCircle className="w-10 h-10 text-[#6F6A60] mx-auto mb-3 opacity-40" />
          <p className="text-sm font-serif text-[#171717]">
            {currentTab === "all"
              ? "No issue reports found."
              : currentTab === "not_resolved"
              ? "No unresolved issues at this time."
              : "No resolved issues found."}
          </p>
          <p className="text-xs text-[#6F6A60] mt-1">
            {searchQuery ? "Try refining your search keyword." : "Customer issue reports will appear here as submitted."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedIssues.map((issue) => (
            <div
              key={issue.id}
              className="bg-[#FFFFFF] border border-[#E8E1D4] hover:border-[#B99A5B] transition-colors rounded-sm p-5 space-y-4 shadow-2xs"
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E1D4] pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-red-900 bg-red-50 border border-red-200 px-2.5 py-1 rounded-sm">
                    {issue.issueId}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-[#6F6A60]">for Order:</span>
                    <span className="font-mono text-xs font-bold text-[#171717] bg-[#FAF8F2] border border-[#E8E1D4] px-2 py-0.5 rounded-sm">
                      {issue.orderId}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-[#6F6A60] bg-[#FAF8F2] px-1.5 py-0.5 rounded-sm border border-[#E8E1D4]">
                      {issue.orderType === "custom_portrait" ? "Custom Portrait" : "Shop Order"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm border ${
                      issue.status === "resolved"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {issue.status}
                  </span>
                  <span className="text-xs text-[#6F6A60]">
                    {new Date(issue.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>

              {/* Grid: Category, Customer, Description */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Customer Details */}
                <div className="space-y-1 text-xs">
                  <span className="text-[10px] uppercase font-bold text-[#6F6A60] tracking-wider block">Customer</span>
                  <div className="font-semibold text-[#171717] flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#B99A5B]" />
                    {issue.customerName}
                  </div>
                  <div className="text-[11px] text-[#6F6A60]">
                    <a href={`mailto:${issue.customerEmail}`} className="hover:text-[#B99A5B] underline">
                      {issue.customerEmail}
                    </a>
                  </div>
                </div>

                {/* Category & Details */}
                <div className="space-y-1 text-xs md:col-span-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold text-[#6F6A60] tracking-wider">Issue Category:</span>
                    <span className="font-semibold text-[#171717] bg-[#FAF8F2] px-2 py-0.5 rounded-sm border border-[#E8E1D4]">
                      {issue.category}
                    </span>
                  </div>
                  <div className="bg-[#FAF8F2] p-3 rounded-sm border border-[#E8E1D4] text-xs text-[#171717] mt-2 whitespace-pre-wrap">
                    {issue.description}
                  </div>
                </div>
              </div>

              {/* Evidence Photos */}
              {issue.evidenceImages && issue.evidenceImages.length > 0 && (
                <div className="pt-2">
                  <span className="text-[10px] uppercase font-bold text-[#6F6A60] tracking-wider block mb-2">
                    Submitted Evidence ({issue.evidenceImages.length} photo{issue.evidenceImages.length > 1 ? "s" : ""}):
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {issue.evidenceImages.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPreviewImage(img)}
                        className="relative group border border-[#E8E1D4] rounded-sm overflow-hidden hover:border-[#B99A5B] transition-all cursor-pointer"
                      >
                        <img src={img} alt={`Evidence ${idx + 1}`} className="w-20 h-20 object-cover" />
                        <div className="absolute inset-0 bg-[#171717]/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Eye className="w-4 h-4 text-white" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Resolution details if resolved */}
              {issue.status === "resolved" && (
                <div className="bg-emerald-50/60 border border-emerald-200 p-3.5 rounded-sm text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      Resolution Confirmed
                    </span>
                    {issue.resolvedAt && (
                      <span className="text-[10px] text-emerald-800 font-mono">
                        {new Date(issue.resolvedAt).toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                  {issue.actionsTaken && (
                    <div className="text-emerald-950 font-medium">
                      <span className="text-emerald-700">Actions taken:</span> {issue.actionsTaken}
                    </div>
                  )}
                  {issue.resolutionNotes && (
                    <div className="text-emerald-900 bg-white/60 p-2 rounded-sm border border-emerald-100">
                      <span className="text-emerald-700 block text-[10px] font-bold uppercase tracking-wider mb-0.5">
                        Resolution Notes
                      </span>
                      {issue.resolutionNotes}
                    </div>
                  )}
                  {issue.resolvedBy && (
                    <div className="text-[10px] text-emerald-700">
                      Resolved by: <span className="font-mono text-emerald-900">{issue.resolvedBy}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E8E1D4]">
                {/* Navigation callback if provided */}
                {onNavigateToOrder && (
                  <button
                    onClick={() => onNavigateToOrder(issue.orderId, issue.orderType)}
                    className="text-xs text-[#B99A5B] hover:text-[#a6884d] flex items-center gap-1 cursor-pointer font-medium underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Jump to Order {issue.orderId}</span>
                  </button>
                )}

                <div className="flex items-center gap-2 ml-auto">
                  {issue.status === "pending" && (
                    <button
                      onClick={() => handleOpenResolve(issue)}
                      className="px-4 py-1.5 bg-[#B99A5B] hover:bg-[#a6884d] text-[#171717] text-xs font-bold rounded-sm shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Resolve Issue</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RESOLVE ISSUE MODAL */}
      {resolveModalOpen && selectedIssue && (
        <div className="fixed inset-0 z-50 bg-[#171717]/60 flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm max-w-lg w-full p-6 shadow-xl space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-3">
              <h3 className="font-serif text-base font-bold text-[#171717] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                <span>Resolve Issue — {selectedIssue.issueId}</span>
              </h3>
              <button
                onClick={() => setResolveModalOpen(false)}
                className="text-[#6F6A60] hover:text-[#171717] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-[#6F6A60] space-y-1">
              <div>
                Order: <span className="font-mono font-bold text-[#171717]">{selectedIssue.orderId}</span>
              </div>
              <div>
                Customer: <span className="font-semibold text-[#171717]">{selectedIssue.customerName}</span> ({selectedIssue.customerEmail})
              </div>
              <div>
                Category: <span className="font-semibold text-[#171717]">{selectedIssue.category}</span>
              </div>
            </div>

            {resolveError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-sm">
                {resolveError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">
                  Actions Taken
                </label>
                <input
                  type="text"
                  value={actionsTakenInput}
                  onChange={(e) => setActionsTakenInput(e.target.value)}
                  placeholder="e.g. Sent replacement frame via BlueDart / Issued ₹500 partial refund"
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">
                  Resolution Notes <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={resolutionNotesInput}
                  onChange={(e) => setResolutionNotesInput(e.target.value)}
                  placeholder="Explain the full resolution outcome for the customer and audit log..."
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm focus:border-[#B99A5B] focus:outline-none"
                />
                <p className="text-[10px] text-[#6F6A60] mt-1">
                  These notes will be recorded permanently in the issue record and displayed on the customer dashboard.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E8E1D4]">
              <button
                type="button"
                onClick={() => setResolveModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-[#6F6A60] hover:text-[#171717] bg-[#FAF8F2] rounded-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resolving}
                onClick={handleConfirmResolve}
                className="px-4 py-2 text-xs font-bold bg-[#B99A5B] hover:bg-[#a6884d] text-[#171717] rounded-sm cursor-pointer shadow-xs disabled:opacity-50"
              >
                {resolving ? "Resolving..." : "Confirm & Mark Resolved"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EVIDENCE LIGHTBOX MODAL */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-[#171717]/80 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-10 right-0 text-white hover:text-[#B99A5B] p-1"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={previewImage}
              alt="Evidence preview"
              className="max-h-[85vh] max-w-full rounded-sm border border-[#E8E1D4] object-contain shadow-2xl bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
}
