"use client";
import React, { useState, useEffect } from "react";
import Link from 'next/link';
import {
  Palette,
  Upload,
  Plus,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Settings,
  Sparkles,
  TrendingUp,
  UserCheck,
  X,
  Send,
  Eye,
  Check,
  Edit,
  Trash2,
} from "lucide-react";
import { MARKETPLACE_ARTISTS } from "@/data/artistsMarketplaceData";
// Artist Studio Dashboard


export default function ArtistStudioDashboardPage() {
  const [artistProfile, setArtistProfile] = useState(MARKETPLACE_ARTISTS[0]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("artisteviva_artist_profile");
      if (saved) setArtistProfile(JSON.parse(saved));
    }
  }, []);

  const [activeTab, setActiveTab] = useState("requests");
  const [isAccepting, setIsAccepting] = useState(artistProfile.availableForCommissions);

  // Quote Builder Modal State
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [quoteForm, setQuoteForm] = useState({
    price: 3500,
    deposit: 1750,
    deliverables: "High-contrast graphite sketch on 300gsm arches paper with custom matte varnish coating",
    revisions: 2,
    timelineDays: 5,
    framingIncluded: true,
  });

  // Mock Incoming Requests
  const [incomingRequests, setIncomingRequests] = useState([
    {
      id: "AV-2026-9901",
      customerName: "Vikram Malhotra",
      customerCity: "Mumbai",
      type: "Family Portrait",
      medium: "Graphite Pencil",
      size: "16 x 24 inches",
      budget: "₹3,000 – ₹5,000",
      deadline: "10 Oct 2026",
      description: "Combining 3 separate photos of my parents and grandmother who passed away in 2020. Need a warm family portrait sketch.",
      referenceImage: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=400&q=80",
      status: "pending_quote",
      dateReceived: "Yesterday",
    },
    {
      id: "AV-2026-9914",
      customerName: "Sneha Reddy",
      customerCity: "Hyderabad",
      type: "Couple Wedding Portrait",
      medium: "Charcoal Sketch",
      size: "12 x 18 inches",
      budget: "₹2,000 – ₹3,500",
      deadline: "05 Oct 2026",
      description: "Anniversary surprise sketch for my husband. Traditional South Indian wedding attire.",
      referenceImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80",
      status: "quoted",
      dateReceived: "2 days ago",
    },
  ]);

  // Active Projects
  const [activeProjects, setActiveProjects] = useState([
    {
      id: "AV-2026-8942",
      customerName: "Rohan D.",
      title: "Grandfather Legacy Charcoal Portrait",
      step: "Artwork In Progress",
      progressPercent: 65,
      deliveryDate: "26 Sep 2026",
      totalPrice: 3200,
      escrowPaid: 1600,
      previewUploaded: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    },
  ]);

  // Progress Upload Form State
  const [progressImageInput, setProgressImageInput] = useState("");
  const [progressSuccess, setProgressSuccess] = useState(false);

  // Portfolio items state
  const [portfolio, setPortfolio] = useState(artistProfile.portfolio || []);
  const [newArtTitle, setNewArtTitle] = useState("");
  const [newArtUrl, setNewArtUrl] = useState("");

  const handleToggleAvailability = () => {
    const updated = !isAccepting;
    setIsAccepting(updated);
    const updatedProf = { ...artistProfile, availableForCommissions: updated };
    setArtistProfile(updatedProf);
    localStorage.setItem("artisteviva_artist_profile", JSON.stringify(updatedProf));
  };

  const handleSendQuoteSubmit = (e) => {
    e.preventDefault();
    if (!selectedRequest) return;

    setIncomingRequests((prev) =>
      prev.map((req) =>
        req.id === selectedRequest.id ? { ...req, status: "quoted" } : req
      )
    );

    setQuoteModalOpen(false);
    setSelectedRequest(null);
    alert(`Formal Quote sent successfully to ${selectedRequest.customerName}!`);
  };

  const handleAddPortfolio = (e) => {
    e.preventDefault();
    if (!newArtTitle.trim() || !newArtUrl.trim()) return;
    const newItem = {
      id: Date.now(),
      title: newArtTitle,
      image: newArtUrl,
    };
    const updatedPort = [...portfolio, newItem];
    setPortfolio(updatedPort);
    const updatedProf = { ...artistProfile, portfolio: updatedPort };
    setArtistProfile(updatedProf);
    localStorage.setItem("artisteviva_artist_profile", JSON.stringify(updatedProf));
    setNewArtTitle("");
    setNewArtUrl("");
  };

  const handleUploadProgressImage = (e) => {
    e.preventDefault();
    if (!progressImageInput.trim()) return;
    setActiveProjects((prev) =>
      prev.map((proj, idx) =>
        idx === 0 ? { ...proj, previewUploaded: progressImageInput, step: "Preview Available for Customer" } : proj
      )
    );
    setProgressImageInput("");
    setProgressSuccess(true);
    setTimeout(() => setProgressSuccess(false), 4000);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled text-[#171717] pb-24 text-left">
      {/* Top Artist Studio Header Banner */}
      <div className="relative bg-[#FAF6EE] border-b border-[#E8E1D4] py-8 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={artistProfile.avatar}
                  alt={artistProfile.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#B99A5B] shadow-sm"
                />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="tag-mustard">ARTIST STUDIO PORTAL</span>
                  <span className="tag-mint">{artistProfile.badge}</span>
                </div>
                <h1 className="font-serif text-3xl font-normal text-[#171717] uppercase tracking-tight">
                  Welcome back, {artistProfile.name}
                </h1>
                <p className="text-xs text-[#6F6A60] mt-1 font-mono">
                  Studio: {artistProfile.city}, {artistProfile.state} • Rating: ★ {artistProfile.rating} ({artistProfile.reviewsCount} reviews)
                </p>
              </div>
            </div>

            {/* Status Toggle & CTA */}
            <div className="flex items-center gap-4 bg-[#FFFFFF] border border-[#E8E1D4] p-3 rounded-lg shadow-sm">
              <div className="text-left">
                <span className="block text-[10px] uppercase font-mono text-[#6F6A60]">
                  Commission Status
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isAccepting ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {isAccepting ? "● Accepting New Briefs" : "○ Currently Busy"}
                </span>
              </div>
              <button
                onClick={handleToggleAvailability}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg border transition-colors cursor-pointer ${
                  isAccepting
                    ? "bg-[#FAF8F5] border-[#E8E1D4] text-[#171717] hover:border-[#B99A5B]"
                    : "bg-[#B99A5B] text-[#171717] border-[#B99A5B]"
                }`}
              >
                Toggle
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dashboard Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Navigation Tabs */}
        <div className="flex border-b border-[#E8E1D4] overflow-x-auto gap-8 text-xs uppercase tracking-wider mb-8">
          <button
            onClick={() => setActiveTab("requests")}
            className={`py-3 font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === "requests"
                ? "border-[#B99A5B] text-[#B99A5B] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <FileText className="w-4 h-4" />
            Incoming Briefs ({incomingRequests.length})
          </button>
          <button
            onClick={() => setActiveTab("active")}
            className={`py-3 font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === "active"
                ? "border-[#B99A5B] text-[#B99A5B] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <Clock className="w-4 h-4" />
            Active Projects ({activeProjects.length})
          </button>
          <button
            onClick={() => setActiveTab("portfolio")}
            className={`py-3 font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === "portfolio"
                ? "border-[#B99A5B] text-[#B99A5B] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Portfolio Manager ({portfolio.length})
          </button>
          <button
            onClick={() => setActiveTab("earnings")}
            className={`py-3 font-medium transition-colors border-b-2 whitespace-nowrap flex items-center gap-2 ${
              activeTab === "earnings"
                ? "border-[#B99A5B] text-[#B99A5B] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Earnings &amp; Payouts
          </button>
        </div>

        {/* Tab 1: Incoming Briefs */}
        {activeTab === "requests" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#171717]">
                Commission Briefs &amp; Quote Requests
              </h2>
              <span className="text-xs text-[#6F6A60]">
                Respond quickly to maintain your {artistProfile.turnaroundDays}-day average turnaround
              </span>
            </div>

            <div className="space-y-4">
              {incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 space-y-4 rounded-sm shadow-sm"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8E1D4] pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#B99A5B] font-mono font-semibold">
                          {req.id}
                        </span>
                        <span className="text-[10px] text-[#6F6A60]">
                          Received {req.dateReceived}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl text-[#171717] mt-1">
                        {req.type} ({req.medium})
                      </h3>
                      <p className="text-xs text-[#6F6A60] mt-0.5">
                        Client: <strong className="text-[#171717]">{req.customerName}</strong> ({req.customerCity}) • Target Budget: <strong className="text-[#B99A5B]">{req.budget}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {req.status === "quoted" ? (
                        <span className="px-3 py-1.5 bg-[#FAF8F2] border border-[#B99A5B]/40 text-[#B99A5B] text-xs font-semibold flex items-center gap-1 rounded-sm">
                          <CheckCircle className="w-3.5 h-3.5" /> Quote Sent
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedRequest(req);
                            setQuoteModalOpen(true);
                          }}
                          className="px-5 py-2.5 bg-[#B99A5B] text-[#171717] font-bold text-xs uppercase tracking-widest hover:bg-[#A8894A] transition-colors rounded-sm flex items-center gap-1.5 shadow-sm"
                        >
                          <Send className="w-3.5 h-3.5" /> Send Custom Quote
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#6F6A60]">
                    <div className="md:col-span-2 space-y-2">
                      <p className="text-[#171717] leading-relaxed">
                        "{req.description}"
                      </p>
                      <div className="flex flex-wrap gap-4 pt-2 text-[11px]">
                        <span>Size: <strong className="text-[#171717]">{req.size}</strong></span>
                        <span>Deadline: <strong className="text-[#171717]">{req.deadline}</strong></span>
                      </div>
                    </div>

                    <div>
                      <span className="block text-[10px] uppercase text-[#6F6A60] mb-1 font-semibold">
                        Client Reference Image
                      </span>
                      <div className="h-28 bg-[#FAF8F2] border border-[#E8E1D4] overflow-hidden rounded-sm">
                        <img
                          src={req.referenceImage}
                          alt="Client reference"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Active Projects & Progress Upload */}
        {activeTab === "active" && (
          <div className="space-y-8">
            <h2 className="font-serif text-2xl text-[#171717]">
              Active Studio Projects &amp; Milestone Management
            </h2>

            {activeProjects.map((proj) => (
              <div
                key={proj.id}
                className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 space-y-6 rounded-sm shadow-sm"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8E1D4] pb-4">
                  <div>
                    <span className="text-xs text-[#B99A5B] font-mono font-semibold">
                      Project ID: {proj.id}
                    </span>
                    <h3 className="font-serif text-2xl text-[#171717] mt-1">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-[#6F6A60] mt-1">
                      Client: {proj.customerName} • Target Delivery: {proj.deliveryDate}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="block text-[10px] text-[#6F6A60] uppercase">
                      Total Price / Escrow
                    </span>
                    <span className="text-lg font-serif font-bold text-[#B99A5B]">
                      ₹{proj.totalPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="block text-[10px] text-emerald-700 font-semibold">
                      ₹{proj.escrowPaid.toLocaleString("en-IN")} Paid in Escrow
                    </span>
                  </div>
                </div>

                {/* Status Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#171717] font-medium">
                      Current Milestone: <span className="text-[#B99A5B] font-bold">{proj.step}</span>
                    </span>
                    <span className="text-[#6F6A60]">{proj.progressPercent}% Complete</span>
                  </div>
                  <div className="w-full h-2 bg-[#FAF8F2] border border-[#E8E1D4] overflow-hidden rounded-full">
                    <div
                      className="h-full bg-[#B99A5B] transition-all duration-500"
                      style={{ width: `${proj.progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Progress Image Upload Section */}
                <div className="bg-[#FAF8F2] border border-[#E8E1D4] p-5 space-y-4 rounded-sm">
                  <h4 className="font-serif text-lg text-[#171717] flex items-center gap-2">
                    <Upload className="w-4 h-4 text-[#B99A5B]" />
                    Upload Work-In-Progress Preview Image
                  </h4>
                  <p className="text-xs text-[#6F6A60]">
                    Share high-resolution draft sketches or WIP photos with the customer so they can inspect details before final approval.
                  </p>

                  {progressSuccess && (
                    <div className="p-3 bg-[#FAF8F2] border border-[#B99A5B] text-[#B99A5B] text-xs font-semibold flex items-center gap-2 rounded-sm">
                      <CheckCircle className="w-4 h-4" />
                      <span>Progress preview uploaded! The customer has been notified inside their dashboard.</span>
                    </div>
                  )}

                  <form onSubmit={handleUploadProgressImage} className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="url"
                      value={progressImageInput}
                      onChange={(e) => setProgressImageInput(e.target.value)}
                      placeholder="Paste image URL (e.g. https://images.unsplash.com/...)"
                      className="flex-1 bg-[#FFFFFF] border border-[#E8E1D4] text-[#171717] px-4 py-2.5 text-xs focus:outline-none focus:border-[#B99A5B] rounded-sm"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#B99A5B] text-[#171717] font-bold text-xs uppercase tracking-widest hover:bg-[#A8894A] transition-colors rounded-sm shadow-sm"
                    >
                      Post Progress Preview
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Portfolio Manager */}
        {activeTab === "portfolio" && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl text-[#171717]">
                  Studio Portfolio Manager
                </h2>
                <p className="text-xs text-[#6F6A60] mt-1">
                  Manage the high-resolution artwork pieces shown on your public profile.
                </p>
              </div>
            </div>

            {/* Add New Artwork Form */}
            <form onSubmit={handleAddPortfolio} className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 space-y-4 rounded-sm shadow-sm">
              <h3 className="font-serif text-lg text-[#171717] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#B99A5B]" />
                Add New Portfolio Artwork
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block uppercase text-[#6F6A60] mb-1 font-semibold">
                    Artwork Title
                  </label>
                  <input
                    type="text"
                    value={newArtTitle}
                    onChange={(e) => setNewArtTitle(e.target.value)}
                    placeholder="e.g. Vintage Charcoal Tribute Sketch"
                    className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] px-3 py-2 focus:outline-none focus:border-[#B99A5B] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block uppercase text-[#6F6A60] mb-1 font-semibold">
                    Image URL
                  </label>
                  <input
                    type="url"
                    value={newArtUrl}
                    onChange={(e) => setNewArtUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] px-3 py-2 focus:outline-none focus:border-[#B99A5B] rounded-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#B99A5B] text-[#171717] font-bold text-xs uppercase tracking-widest hover:bg-[#A8894A] transition-colors rounded-sm shadow-sm"
              >
                Add Artwork to Profile
              </button>
            </form>

            {/* Portfolio Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {portfolio.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#FFFFFF] border border-[#E8E1D4] overflow-hidden group relative rounded-sm shadow-sm"
                >
                  <div className="h-56 bg-[#FAF8F2] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <span className="font-serif text-sm text-[#171717] font-medium truncate">
                      {item.title}
                    </span>
                    <button
                      onClick={() =>
                        setPortfolio((prev) => prev.filter((p) => p.id !== item.id))
                      }
                      className="text-red-600 hover:text-red-700 p-1"
                      title="Remove artwork"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Earnings & Payouts */}
        {activeTab === "earnings" && (
          <div className="space-y-8 max-w-4xl mx-auto">
            <h2 className="font-serif text-2xl text-[#171717]">
              Studio Earnings &amp; Escrow Payouts
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 space-y-2 rounded-sm shadow-sm">
                <span className="text-[10px] uppercase text-[#6F6A60] tracking-wider font-semibold">
                  Total Completed Revenue
                </span>
                <p className="font-serif text-3xl font-bold text-[#B99A5B]">
                  ₹ 1,48,500
                </p>
                <span className="text-[10px] text-[#6F6A60]">Across 42 completed portrait commissions</span>
              </div>

              <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 space-y-2 rounded-sm shadow-sm">
                <span className="text-[10px] uppercase text-[#6F6A60] tracking-wider font-semibold">
                  Pending in Escrow
                </span>
                <p className="font-serif text-3xl font-bold text-[#171717]">
                  ₹ 1,600
                </p>
                <span className="text-[10px] text-emerald-700 font-semibold">Releases upon customer preview approval</span>
              </div>

              <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 space-y-2 rounded-sm shadow-sm">
                <span className="text-[10px] uppercase text-[#6F6A60] tracking-wider font-semibold">
                  Average Order Value
                </span>
                <p className="font-serif text-3xl font-bold text-[#B99A5B]">
                  ₹ 3,535
                </p>
                <span className="text-[10px] text-[#6F6A60]">Top 10% seller badge active</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quote Builder Modal */}
      {quoteModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 bg-[#171717]/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] max-w-lg w-full p-6 space-y-6 shadow-2xl relative rounded-sm">
            <button
              onClick={() => setQuoteModalOpen(false)}
              className="absolute top-4 right-4 text-[#6F6A60] hover:text-[#171717] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs uppercase tracking-widest text-[#B99A5B] font-bold">
                Quote Builder Modal
              </span>
              <h3 className="font-serif text-2xl text-[#171717] mt-1">
                Formal Quote for {selectedRequest.customerName}
              </h3>
              <p className="text-xs text-[#6F6A60] mt-1">
                Project: {selectedRequest.type} ({selectedRequest.medium})
              </p>
            </div>

            <form onSubmit={handleSendQuoteSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                    Total Quoted Price (₹)
                  </label>
                  <input
                    type="number"
                    value={quoteForm.price}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, price: Number(e.target.value) })
                    }
                    className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] px-3 py-2 text-xs focus:outline-none focus:border-[#B99A5B] rounded-sm"
                  />
                </div>

                <div>
                  <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                    50% Escrow Deposit (₹)
                  </label>
                  <input
                    type="number"
                    value={quoteForm.deposit}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, deposit: Number(e.target.value) })
                    }
                    className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] px-3 py-2 text-xs focus:outline-none focus:border-[#B99A5B] rounded-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                  Deliverables &amp; Paper Specifications
                </label>
                <textarea
                  rows={2}
                  value={quoteForm.deliverables}
                  onChange={(e) =>
                    setQuoteForm({ ...quoteForm, deliverables: e.target.value })
                  }
                  className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] px-3 py-2 text-xs focus:outline-none focus:border-[#B99A5B] rounded-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                    Turnaround (Days)
                  </label>
                  <input
                    type="number"
                    value={quoteForm.timelineDays}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, timelineDays: Number(e.target.value) })
                    }
                    className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] px-3 py-2 text-xs focus:outline-none focus:border-[#B99A5B] rounded-sm"
                  />
                </div>

                <div>
                  <label className="block text-[#6F6A60] mb-1 font-semibold uppercase text-[10px]">
                    Free Revisions Included
                  </label>
                  <input
                    type="number"
                    value={quoteForm.revisions}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, revisions: Number(e.target.value) })
                    }
                    className="w-full bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] px-3 py-2 text-xs focus:outline-none focus:border-[#B99A5B] rounded-sm"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-[#B99A5B] text-[#171717] font-bold text-xs uppercase tracking-widest hover:bg-[#A8894A] transition-colors rounded-sm shadow-sm"
                >
                  Send Formal Quote to Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
