"use client";

import React, { useState } from "react";
import Link from "next/link";
import { emitLiveSync } from "@/lib/liveSync";
import { 
  Sparkles, 
  Upload, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Calendar, 
  Info,
  ShieldCheck,
  Palette,
  FileText,
  Clock,
  Layers,
  ArrowUpRight
} from "lucide-react";

export default function LetUsFindYourArtistPage() {
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    artworkType: "Charcoal & Graphite",
    artworkTypeOther: "",
    description: "",
    preferredSize: "A2 (16.5 × 23.4 inches)",
    artworkSurface: "Paper",
    artworkSurfaceOther: "",
    budgetMin: "5000",
    budgetMax: "8000",
    requiredCompletionDate: "",
    additionalInstructions: "",
    disclaimerAccepted: false,
  });

  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedRequest, setSubmittedRequest] = useState<any | null>(null);

  const artworkTypeOptions = [
    "Pencil",
    "Charcoal & Graphite",
    "Acrylic",
    "Oil",
    "Watercolour",
    "Unique",
    "Other",
  ];

  const artworkSurfaceOptions = [
    "Paper",
    "Canvas",
    "Other",
  ];

  // Multiple image upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    setErrorMessage("");

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`File ${file.name} exceeds 10MB limit.`);
        }

        try {
          const body = new FormData();
          body.append("file", file);
          const res = await fetch("/api/inquiries/upload", {
            method: "POST",
            body,
          });
          if (res.ok) {
            const data = await res.json();
            if (data.url) {
              setReferenceImages((prev) => [...prev, data.url]);
              continue;
            }
          }
        } catch {
          // Fallback to base64 if upload route fails
        }

        // Base64 fallback
        await new Promise<void>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            const dataUrl = event.target?.result as string;
            setReferenceImages((prev) => [...prev, dataUrl]);
            resolve();
          };
          reader.onerror = () => reject(new Error("Failed to read image file"));
          reader.readAsDataURL(file);
        });
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to upload project images");
    } finally {
      setUploadingImage(false);
      // Reset input value so same files can be re-selected if desired
      e.target.value = "";
    }
  };

  const removeImage = (index: number) => {
    setReferenceImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    // Validations
    if (!formData.customerName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!formData.customerEmail.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }
    if (!formData.customerPhone.trim()) {
      setErrorMessage("Please enter your WhatsApp contact number.");
      return;
    }
    if (!formData.description.trim()) {
      setErrorMessage("Please describe your artwork requirements.");
      return;
    }
    if (!formData.preferredSize.trim()) {
      setErrorMessage("Please provide your preferred artwork size (Minimum A2).");
      return;
    }
    if (formData.artworkType === "Other" && !formData.artworkTypeOther.trim()) {
      setErrorMessage("Please specify your custom artwork type.");
      return;
    }
    if (formData.artworkSurface === "Other" && !formData.artworkSurfaceOther.trim()) {
      setErrorMessage("Please specify your custom artwork surface.");
      return;
    }

    const minB = Number(formData.budgetMin) || 0;
    const maxB = Number(formData.budgetMax) || 0;

    if (minB < 5000) {
      setErrorMessage("Minimum project budget must be at least ₹5,000.");
      return;
    }
    if (maxB < minB) {
      setErrorMessage("Maximum budget must be greater than or equal to minimum budget.");
      return;
    }

    if (!formData.requiredCompletionDate) {
      setErrorMessage("Please choose a required completion date.");
      return;
    }

    if (referenceImages.length === 0) {
      setErrorMessage("Please upload at least one project image.");
      return;
    }

    if (!formData.disclaimerAccepted) {
      setErrorMessage("Please accept the mandatory confirmation checkbox to proceed.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/project-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          customerPhone: formData.customerPhone,
          artworkType: formData.artworkType,
          artworkTypeOther: formData.artworkType === "Other" ? formData.artworkTypeOther : null,
          description: formData.description,
          preferredSize: formData.preferredSize,
          artworkSurface: formData.artworkSurface,
          artworkSurfaceOther: formData.artworkSurface === "Other" ? formData.artworkSurfaceOther : null,
          referenceImages,
          budgetMin: minB,
          budgetMax: maxB,
          requiredCompletionDate: formData.requiredCompletionDate,
          additionalInstructions: formData.additionalInstructions,
          disclaimerAccepted: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit project request");
      }

      setSubmittedRequest(data.projectRequest);
      emitLiveSync(["project_requests"]);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled text-[#121110] dark:text-[#FAF8F5] pb-24 text-left transition-colors">
      
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER BANNER: RETRO BLOCK TITLE & SUBTITLE
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 pt-12 sm:pt-16 pb-10 text-center">
        
        {/* Curatorial Badge */}
        <div className="inline-flex items-center gap-2 mb-3">
          <span className="bg-[#B99A5B] text-[#121110] font-mono text-[10px] sm:text-xs font-black uppercase px-3.5 py-1 rounded-full border border-[#121110] shadow-2xs">
            ARTIST MATCHING CONCIERGE
          </span>
          <span className="bg-[#FEF08A] text-[#854D0E] font-mono text-[10px] sm:text-xs font-black uppercase px-3.5 py-1 rounded-full border border-[#CA8A04] shadow-2xs">
            NO ARTIST PRE-SELECTION NEEDED
          </span>
        </div>

        {/* Big Pixel Block Title */}
        <h1 className="font-block-display text-4xl sm:text-6xl md:text-7xl lg:text-[76px] font-black text-[#121110] dark:text-[#FAF8F5] tracking-widest uppercase leading-none select-none">
          LET US FIND YOUR ARTIST
        </h1>

        {/* Handwritten Hook */}
        <p className="font-handwritten text-xl sm:text-3xl text-[#B99A5B] font-bold mt-2 sm:mt-3 mb-2 select-none">
          Can&apos;t decide which artist to choose?
        </p>

        {/* Editorial Subtitle */}
        <p className="text-xs sm:text-sm md:text-base text-[#4A463E] dark:text-[#D1C9BD] max-w-2xl mx-auto font-sans leading-relaxed">
          Tell us what you have in mind. We&apos;ll connect your project with suitable artists, collect their proposals, and share them with you so you can compare and choose the right artist.
        </p>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. HOW IT WORKS (4 PILLARS)
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="bg-white/80 dark:bg-[#181816]/80 border-2 sm:border-3 border-[#121110] rounded-2xl p-6 sm:p-10 shadow-[6px_6px_0px_#121110]">
          
          <div className="flex items-center gap-2.5 mb-6">
            <span className="bg-[#121110] text-[#FAF8F2] font-mono text-xs font-bold px-2.5 py-1 rounded uppercase tracking-wider">
              HOW IT WORKS
            </span>
            <span className="font-serif text-lg font-bold text-[#121110] dark:text-white">
              Transparent Matching in 4 Simple Steps
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Step 1 */}
            <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#121110] border border-[#E8E1D4] dark:border-[#262420] relative">
              <span className="w-6 h-6 rounded-full bg-[#FEF08A] text-[#854D0E] border border-[#CA8A04] flex items-center justify-center font-mono text-xs font-black mb-3">
                1
              </span>
              <h4 className="font-sans text-sm font-bold text-[#121110] dark:text-white mb-1">
                Share Your Requirements
              </h4>
              <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
                Tell us about the artwork you want, including its style, size, references, and other details.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#121110] border border-[#E8E1D4] dark:border-[#262420] relative">
              <span className="w-6 h-6 rounded-full bg-[#C7D2FE] text-[#312E81] border border-[#4338CA] flex items-center justify-center font-mono text-xs font-black mb-3">
                2
              </span>
              <h4 className="font-sans text-sm font-bold text-[#121110] dark:text-white mb-1">
                We Find Suitable Artists
              </h4>
              <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
                Artiste Viva reviews your request and contacts vetted artists who can create your desired artwork.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#121110] border border-[#E8E1D4] dark:border-[#262420] relative">
              <span className="w-6 h-6 rounded-full bg-[#BBF7D0] text-[#064E3B] border border-[#16A34A] flex items-center justify-center font-mono text-xs font-black mb-3">
                3
              </span>
              <h4 className="font-sans text-sm font-bold text-[#121110] dark:text-white mb-1">
                Receive Artist Proposals
              </h4>
              <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
                Interested artists submit their quoted prices and estimated completion turnaround times.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#121110] border border-[#E8E1D4] dark:border-[#262420] relative">
              <span className="w-6 h-6 rounded-full bg-[#FECDD3] text-[#881337] border-[#E11D48] border flex items-center justify-center font-mono text-xs font-black mb-3">
                4
              </span>
              <h4 className="font-sans text-sm font-bold text-[#121110] dark:text-white mb-1">
                Choose Your Artist
              </h4>
              <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
                Compare the proposals and select the artist you want to commission with complete peace of mind.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. ELIGIBILITY & MINIMUM REQUIREMENTS NOTE
      ────────────────────────────────────────────────────────────── */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="bg-[#FEF08A]/70 dark:bg-[#713F12]/30 border-2 border-[#CA8A04] rounded-xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-[#CA8A04] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base sm:text-lg font-bold text-[#854D0E] dark:text-[#FEF08A]">
                Initial Project Eligibility Guidelines
              </h3>
              <p className="text-xs text-[#713F12] dark:text-[#FDE047] mt-0.5 leading-relaxed max-w-2xl font-sans">
                To guarantee museum-grade archival execution and allow master artists to dedicate their time to bespoke creations, all open matching requests must meet our initial benchmarks:
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="bg-white dark:bg-[#181816] px-3.5 py-2 rounded-lg border border-[#CA8A04] shadow-2xs">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196]">Minimum Artwork Size</span>
              <span className="font-mono text-xs font-black text-[#854D0E] dark:text-[#FEF08A]">A2 (16.5 × 23.4&quot;)</span>
            </div>
            <div className="bg-white dark:bg-[#181816] px-3.5 py-2 rounded-lg border border-[#CA8A04] shadow-2xs">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196]">Minimum Project Budget</span>
              <span className="font-mono text-xs font-black text-[#854D0E] dark:text-[#FEF08A]">₹5,000</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. SUBMISSION SUCCESS MODAL / BANNER
      ────────────────────────────────────────────────────────────── */}
      {submittedRequest && (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="bg-[#BBF7D0]/90 dark:bg-[#064E3B]/80 border-3 border-[#16A34A] rounded-2xl p-6 sm:p-10 shadow-[6px_6px_0px_#16A34A] text-left animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <span className="font-mono text-xs font-black uppercase text-[#14532D] dark:text-[#86EFAC] tracking-wider block">
                  REQUEST SUBMITTED SUCCESSFULLY
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#14532D] dark:text-white">
                  Project Request ID: {submittedRequest.requestId}
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#14532D] dark:text-[#BBF7D0] leading-relaxed max-w-2xl mb-6">
              Thank you, <strong>{submittedRequest.customerName}</strong>! Our atelier team is reviewing your requirements for <strong>{submittedRequest.artworkType}</strong> on <strong>{submittedRequest.artworkSurface}</strong> ({submittedRequest.preferredSize}). We will reach out to our registered master artists and present their tailored proposals in your dashboard.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-[#121110] bg-[#121110] text-[#FAF8F2] font-mono text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_#CA8A04] hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#CA8A04] transition-all"
              >
                <span>Track in Customer Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  setSubmittedRequest(null);
                  setReferenceImages([]);
                  setFormData({
                    customerName: "",
                    customerEmail: "",
                    customerPhone: "",
                    artworkType: "Charcoal & Graphite",
                    artworkTypeOther: "",
                    description: "",
                    preferredSize: "A2 (16.5 × 23.4 inches)",
                    artworkSurface: "Paper",
                    artworkSurfaceOther: "",
                    budgetMin: "5000",
                    budgetMax: "8000",
                    requiredCompletionDate: "",
                    additionalInstructions: "",
                    disclaimerAccepted: false,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#16A34A] text-xs font-mono font-bold text-[#14532D] dark:text-[#BBF7D0] hover:bg-white/40 transition-colors"
              >
                <span>Submit Another Request</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          5. CUSTOMER SUBMISSION FORM
      ────────────────────────────────────────────────────────────── */}
      {!submittedRequest && (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/90 dark:bg-[#181816]/90 border-3 border-[#121110] rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12 shadow-[8px_8px_0px_#121110]">
            
            <div className="border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-6 mb-8">
              <span className="font-mono text-xs font-black uppercase text-[#B99A5B] tracking-wider block">
                PROJECT SPECIFICATION FORM
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#121110] dark:text-white mt-1">
                Tell Us What You Have in Mind
              </h2>
              <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196] mt-1">
                Fill in the details below. Our team reviews every submission personally before presenting to artists.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-950/40 border-2 border-red-500 text-red-700 dark:text-red-300 flex items-start gap-2.5 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Row 1: Contact Information */}
              <div>
                <h3 className="font-serif text-lg font-bold text-[#121110] dark:text-white mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#B99A5B] text-black font-mono text-xs font-black flex items-center justify-center">1</span>
                  <span>Contact Information</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ritu Kapoor"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] p-3 rounded-lg text-xs text-[#121110] dark:text-white placeholder-[#6F6A60]/60 focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. ritu@example.com"
                      value={formData.customerEmail}
                      onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                      className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] p-3 rounded-lg text-xs text-[#121110] dark:text-white placeholder-[#6F6A60]/60 focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5">
                      Phone Number (WhatsApp) *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={formData.customerPhone}
                      onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                      className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] p-3 rounded-lg text-xs text-[#121110] dark:text-white placeholder-[#6F6A60]/60 focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: Artwork Style & Medium */}
              <div className="border-t border-[#E8E1D4] dark:border-[#2D2B26] pt-6">
                <h3 className="font-serif text-lg font-bold text-[#121110] dark:text-white mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#B99A5B] text-black font-mono text-xs font-black flex items-center justify-center">2</span>
                  <span>Artwork Type &amp; Medium</span>
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-2">
                      Type of Artwork *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                      {artworkTypeOptions.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setFormData({ ...formData, artworkType: type })}
                          className={`p-2.5 rounded-lg border-2 text-xs font-mono font-bold uppercase tracking-wider text-center transition-all cursor-pointer ${
                            formData.artworkType === type
                              ? "bg-[#B99A5B] text-black border-[#121110] shadow-[2px_2px_0px_#121110]"
                              : "bg-[#FAF8F5] dark:bg-[#121110] text-[#6F6A60] dark:text-[#A8A196] border-[#E8E1D4] dark:border-[#262420] hover:border-[#121110]"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>

                    {formData.artworkType === "Other" && (
                      <div className="mt-3">
                        <label className="block text-[11px] font-mono font-bold uppercase text-[#B99A5B] mb-1">
                          Specify Artwork Style / Medium *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Gold Foil Tanjore, Gouache Miniature, Sculpted Bas-Relief..."
                          value={formData.artworkTypeOther}
                          onChange={(e) => setFormData({ ...formData, artworkTypeOther: e.target.value })}
                          className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] p-3 rounded-lg text-xs text-[#121110] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Surface & Size */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-2">
                        Artwork Surface *
                      </label>
                      <div className="grid grid-cols-3 gap-2.5">
                        {artworkSurfaceOptions.map((surface) => (
                          <button
                            key={surface}
                            type="button"
                            onClick={() => setFormData({ ...formData, artworkSurface: surface })}
                            className={`p-2.5 rounded-lg border-2 text-xs font-mono font-bold uppercase tracking-wider text-center transition-all cursor-pointer ${
                              formData.artworkSurface === surface
                                ? "bg-[#B99A5B] text-black border-[#121110] shadow-[2px_2px_0px_#121110]"
                                : "bg-[#FAF8F5] dark:bg-[#121110] text-[#6F6A60] dark:text-[#A8A196] border-[#E8E1D4] dark:border-[#262420] hover:border-[#121110]"
                            }`}
                          >
                            {surface}
                          </button>
                        ))}
                      </div>

                      {formData.artworkSurface === "Other" && (
                        <div className="mt-2.5">
                          <input
                            type="text"
                            required
                            placeholder="e.g. Wood Board, Silk, Handmade Rice Paper..."
                            value={formData.artworkSurfaceOther}
                            onChange={(e) => setFormData({ ...formData, artworkSurfaceOther: e.target.value })}
                            className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] p-2.5 rounded-lg text-xs text-[#121110] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196]">
                          Preferred Artwork Size (Width × Height) *
                        </label>
                        <span className="text-[10px] font-mono text-[#854D0E] dark:text-[#FEF08A] bg-[#FEF08A]/60 dark:bg-[#713F12]/40 px-2 py-0.5 rounded font-bold">
                          Min. A2 (16.5 × 23.4&quot;)
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="e.g. A2 (16.5 × 23.4 inches) or custom 18 × 24 inches"
                        value={formData.preferredSize}
                        onChange={(e) => setFormData({ ...formData, preferredSize: e.target.value })}
                        className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] p-3 rounded-lg text-xs text-[#121110] dark:text-white placeholder-[#6F6A60]/60 focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                      />
                    </div>
                  </div>

                  {/* Artwork Description */}
                  <div className="pt-2">
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5">
                      Artwork Description &amp; Vision Requirements *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Describe what you want to create (e.g., family portrait from grandfather's vintage photo, mood and lighting preference, specific framing requirements, or aesthetic style)..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] p-3 rounded-lg text-xs text-[#121110] dark:text-white placeholder-[#6F6A60]/60 focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                    />
                  </div>
                </div>
              </div>

              {/* Row 3: Project Images (Multiple Uploads) */}
              <div className="border-t border-[#E8E1D4] dark:border-[#2D2B26] pt-6">
                <h3 className="font-serif text-lg font-bold text-[#121110] dark:text-white mb-2 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#B99A5B] text-black font-mono text-xs font-black flex items-center justify-center">3</span>
                  <span>Project Images (Required) *</span>
                </h3>
                <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] mb-4">
                  Upload photos you want recreated, color inspiration, or room wall placements. Multiple image uploads allowed (at least 1 required).
                </p>

                <div className="space-y-4">
                  <label className="border-2 border-dashed border-[#121110]/40 dark:border-white/30 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-center">
                    <Upload className="w-8 h-8 text-[#B99A5B] mb-2" />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#121110] dark:text-white">
                      {uploadingImage ? "Uploading Images..." : "Click or Drag to Upload Project Images"}
                    </span>
                    <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A196] mt-1 font-sans">
                      JPG, PNG, WEBP up to 10MB each
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>

                  {/* Uploaded Previews Gallery */}
                  {referenceImages.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-2">
                      {referenceImages.map((imgUrl, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border-2 border-[#121110] group bg-white">
                          <img src={imgUrl} alt={`Project ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="absolute top-1 right-1 p-1 bg-black/80 hover:bg-red-600 text-white rounded-full transition-colors cursor-pointer"
                            title="Remove image"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Row 4: Budget Range & Completion Date */}
              <div className="border-t border-[#E8E1D4] dark:border-[#2D2B26] pt-6">
                <h3 className="font-serif text-lg font-bold text-[#121110] dark:text-white mb-4 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#B99A5B] text-black font-mono text-xs font-black flex items-center justify-center">4</span>
                  <span>Budget &amp; Schedule</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Budget Min */}
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5">
                      Budget Range: From (₹) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#6F6A60]">₹</span>
                      <input
                        type="number"
                        min="5000"
                        step="100"
                        required
                        value={formData.budgetMin}
                        onChange={(e) => setFormData({ ...formData, budgetMin: e.target.value })}
                        className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] pl-8 pr-3 py-3 rounded-lg text-xs font-mono font-bold text-[#121110] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                      />
                    </div>
                    <span className="text-[10px] text-[#6F6A60] mt-1 block font-mono">Min. ₹5,000</span>
                  </div>

                  {/* Budget Max */}
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5">
                      Budget Range: To (₹) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#6F6A60]">₹</span>
                      <input
                        type="number"
                        min={formData.budgetMin || "5000"}
                        step="100"
                        required
                        value={formData.budgetMax}
                        onChange={(e) => setFormData({ ...formData, budgetMax: e.target.value })}
                        className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] pl-8 pr-3 py-3 rounded-lg text-xs font-mono font-bold text-[#121110] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                      />
                    </div>
                    <span className="text-[10px] text-[#6F6A60] mt-1 block font-mono">Max. expected range</span>
                  </div>

                  {/* Required Completion Date */}
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5">
                      Required Completion Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split("T")[0]}
                      value={formData.requiredCompletionDate}
                      onChange={(e) => setFormData({ ...formData, requiredCompletionDate: e.target.value })}
                      className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] p-3 rounded-lg text-xs font-mono text-[#121110] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                    />
                  </div>
                </div>

                {/* Additional Instructions */}
                <div className="mt-4">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5">
                    Additional Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Any special packing instructions, anniversary deadlines, gift notes, or milestone requirements..."
                    value={formData.additionalInstructions}
                    onChange={(e) => setFormData({ ...formData, additionalInstructions: e.target.value })}
                    className="w-full bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] p-3 rounded-lg text-xs text-[#121110] dark:text-white placeholder-[#6F6A60]/60 focus:outline-none focus:ring-2 focus:ring-[#B99A5B]"
                  />
                </div>
              </div>

              {/* Row 5: Mandatory Checkbox */}
              <div className="border-t border-[#E8E1D4] dark:border-[#2D2B26] pt-6">
                <label className="flex items-start gap-3 p-4 bg-[#FAF8F5] dark:bg-[#121110] border-2 border-[#121110] rounded-xl cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <input
                    type="checkbox"
                    required
                    checked={formData.disclaimerAccepted}
                    onChange={(e) => setFormData({ ...formData, disclaimerAccepted: e.target.checked })}
                    className="w-5 h-5 mt-0.5 rounded border-2 border-[#121110] text-[#B99A5B] focus:ring-[#B99A5B] cursor-pointer"
                  />
                  <span className="text-xs text-[#121110] dark:text-[#FAF8F5] leading-relaxed font-sans">
                    I confirm that the information and project images provided are accurate and understand that submitting this request does not guarantee artist availability or a confirmed order.
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-xl border-3 border-[#121110] bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] font-mono text-sm font-black uppercase tracking-wider shadow-[5px_5px_0px_#121110] hover:-translate-y-0.5 hover:shadow-[7px_7px_0px_#121110] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <span>Submitting Project Request...</span>
                  ) : (
                    <>
                      <span>Submit Project Request</span>
                      <ArrowUpRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        </section>
      )}

    </div>
  );
}
