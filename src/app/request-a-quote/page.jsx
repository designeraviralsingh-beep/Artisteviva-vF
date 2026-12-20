"use client";
import React, { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { emitLiveSync } from "@/lib/liveSync";
import {
  Upload,
  X,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Sparkles,
  Image as ImageIcon,
  ArrowLeft,
  Palette,
  Layers,
  MapPin,
  ChevronDown,
  User,
  Users,
} from "lucide-react";
import confetti from "canvas-confetti";
import { MARKETPLACE_ARTISTS } from "@/data/artistsMarketplaceData";
import { useCurrency } from "@/context/CurrencyContext";

function parseArtistSizes(sizesAndRatesText, startingPrice = 1800) {
  if (!sizesAndRatesText || typeof sizesAndRatesText !== "string" || !sizesAndRatesText.trim()) {
    const sp = Number(startingPrice) || 1800;
    return [
      { id: "A4", label: 'A4 (8" × 10")', price: sp, desc: "Single subject / Intimate keepsake" },
      { id: "A3", label: 'A3 (12" × 16")', price: Math.round(sp * 1.7), desc: "Couple / Most popular studio size" },
      { id: "A2", label: 'A2 (16" × 20")', price: Math.round(sp * 2.8), desc: "Family / Statement wall portrait" },
      { id: "A1", label: 'A1 (24" × 36")', price: Math.round(sp * 4.5), desc: "Grand heirloom centerpiece" },
    ];
  }

  const lines = sizesAndRatesText.split("\n").map((l) => l.trim()).filter(Boolean);
  const parsed = lines.map((line, idx) => {
    const parts = line.split(/[–\-:]/);
    const label = parts[0]?.trim() || `Size #${idx + 1}`;
    const pricePart = parts.slice(1).join("-") || line;
    const digits = pricePart.replace(/[^0-9]/g, "");
    const price = digits ? parseInt(digits, 10) : startingPrice;

    let id = `size_${idx}`;
    if (label.toUpperCase().includes("A4")) id = "A4";
    else if (label.toUpperCase().includes("A3")) id = "A3";
    else if (label.toUpperCase().includes("A2")) id = "A2";
    else if (label.toUpperCase().includes("A1")) id = "A1";

    let desc = "Custom handcrafted fine art dimensions";
    if (label.includes("A4") || label.includes('8"')) desc = "Single subject / Intimate keepsake";
    else if (label.includes("A3") || label.includes('12"')) desc = "Couple / Most popular studio size";
    else if (label.includes("A2") || label.includes('16"')) desc = "Family / Statement wall portrait";
    else if (label.includes("A1") || label.includes('24"')) desc = "Grand heirloom centerpiece";

    return { id, label, price, desc };
  });

  return parsed.length > 0
    ? parsed
    : [{ id: "A4", label: 'A4 (8" × 10")', price: startingPrice, desc: "Single subject / Intimate keepsake" }];
}

function RequestQuoteContent() {
  const searchParams = useSearchParams();
  const artistSlug = searchParams?.get("artist");
  const { formatPrice } = useCurrency();

  const [allArtists, setAllArtists] = useState(MARKETPLACE_ARTISTS);
  const [selectedSlug, setSelectedSlug] = useState(artistSlug || "");

  // Form Fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  // Orientation: ONLY Portrait and Landscape (Square option removed per requirement)
  const [orientation, setOrientation] = useState("Portrait");
  // Number of Heads: Text Input instead of selection box per requirement
  const [heads, setHeads] = useState("1");
  const [selectedSizeId, setSelectedSizeId] = useState("");

  // File Uploads
  const [photoToRecreate, setPhotoToRecreate] = useState(null);
  const [inspirationImage, setInspirationImage] = useState(null);

  // Form Submission Status
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Load all live artists from database
  useEffect(() => {
    fetch("/api/public/artists", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.artists) && data.artists.length > 0) {
          setAllArtists(data.artists);
        }
      })
      .catch(() => {});
  }, []);

  // Only artists who accept custom commissions are selectable here
  const commissionArtists = useMemo(() => {
    return allArtists.filter((a) => a.acceptsCommissions !== false);
  }, [allArtists]);

  // Sync selected slug if searchParam changes
  useEffect(() => {
    if (artistSlug) {
      setSelectedSlug(artistSlug);
    }
  }, [artistSlug]);

  // Selected Artist details
  const selectedArtist = useMemo(() => {
    if (!selectedSlug) return null;
    return commissionArtists.find((a) => a.slug === selectedSlug || a.id === selectedSlug) || null;
  }, [commissionArtists, selectedSlug]);

  // Specific size options linked to the artist's specific pricing and sizes
  const sizeOptions = useMemo(() => {
    if (selectedArtist) {
      return parseArtistSizes(selectedArtist.sizesAndRates, selectedArtist.startingPrice);
    }
    return parseArtistSizes(null, 1800);
  }, [selectedArtist]);

  // Auto-select first size when artist/sizes change if none selected or invalid
  useEffect(() => {
    if (sizeOptions.length > 0) {
      if (!selectedSizeId || !sizeOptions.some((s) => s.id === selectedSizeId)) {
        setSelectedSizeId(sizeOptions[0].id);
      }
    }
  }, [sizeOptions, selectedSizeId]);

  const activeSize = useMemo(() => {
    return sizeOptions.find((s) => s.id === selectedSizeId) || sizeOptions[0] || { id: "A4", label: 'A4 (8" × 10")', price: 1800 };
  }, [sizeOptions, selectedSizeId]);

  // Parse numerical head count safely from text input
  const headCount = useMemo(() => {
    const parsed = parseInt(String(heads).replace(/\D/g, ""), 10);
    return isNaN(parsed) || parsed < 1 ? 1 : parsed;
  }, [heads]);

  // Live Price Calculation strictly linked to the artist's configured price & extra head charge
  const priceCalculation = useMemo(() => {
    const sizeBasePrice = activeSize.price || 1800;
    const extraHeads = Math.max(0, headCount - 1);
    const perExtraHeadCharge = selectedArtist
      ? Math.max(0, Number(selectedArtist.extraHeadCharge ?? 0))
      : 0;
    const extraHeadsPrice = perExtraHeadCharge * extraHeads;
    const totalEstimate = sizeBasePrice + extraHeadsPrice;

    return {
      basePrice: sizeBasePrice,
      extraHeads,
      perExtraHeadCharge,
      extraHeadsPrice,
      totalEstimate,
      hasArtistPricing: Boolean(selectedArtist),
    };
  }, [activeSize, headCount, selectedArtist]);

  const uploadFileHelper = async (file) => {
    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch("/api/inquiries/upload", { method: "POST", body: data });
      const json = await res.json();
      if (res.ok && json.url) return json.url;
    } catch {}
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve("");
      reader.readAsDataURL(file);
    });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setPhotoToRecreate({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
        url: previewUrl,
      });
      const persistentUrl = await uploadFileHelper(file);
      if (persistentUrl) {
        setPhotoToRecreate({
          name: file.name,
          size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
          url: persistentUrl,
        });
      }
    }
  };

  const handleInspirationUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setInspirationImage({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
        url: previewUrl,
      });
      const persistentUrl = await uploadFileHelper(file);
      if (persistentUrl) {
        setInspirationImage({
          name: file.name,
          size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
          url: persistentUrl,
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const refId = "AV-QT-" + Math.floor(10000 + Math.random() * 90000);
    const artistName = selectedArtist?.name || "Curator Matched Master Artist";
    const payload = {
      refId,
      name,
      phone,
      email,
      description,
      orientation,
      heads: headCount,
      size: activeSize.label,
      artist: artistName,
      estimate: priceCalculation.totalEstimate,
      date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    };

    try {
      await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          inquiryType: "Commission Quote Request",
          message: description
            ? description
            : `Commission quote requested for ${artistName}. Dimensions: ${activeSize.label}, Heads: ${headCount}, Orientation: ${orientation}. Estimated Total: ₹${priceCalculation.totalEstimate.toLocaleString()}.`,
          sourcePage: "/request-a-quote",
          metadata: {
            refId,
            artist: artistName,
            artistSlug: selectedArtist?.slug || "",
            size: activeSize.label,
            heads: headCount,
            orientation,
            estimatedTotal: priceCalculation.totalEstimate,
            artistStartingPrice: selectedArtist?.startingPrice,
            photoToRecreate: photoToRecreate?.url || null,
            inspirationImage: inspirationImage?.url || null,
            referenceImages: [photoToRecreate?.url, inspirationImage?.url].filter(Boolean),
          },
        }),
      });
    } catch (err) {
      console.error("Failed to save inquiry:", err);
    } finally {
      setSubmitting(false);
    }

    setSubmittedData(payload);
    setIsSubmitted(true);
    emitLiveSync(["orders", "inquiries"]);
    try {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch (_) {}
  };

  if (isSubmitted && submittedData) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-6 text-left">
        <div className="bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-8 sm:p-10 rounded-sm shadow-sm space-y-6">
          <div className="w-14 h-14 bg-[#B99A5B]/20 border border-[#B99A5B] text-[#B99A5B] rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-widest text-[#B99A5B] font-semibold font-mono">
              Quote Request Received • Reference #{submittedData.refId}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#171717] dark:text-[#FAF8F5] font-normal">
              Your Commission Brief is Submitted
            </h2>
            <p className="text-sm text-[#6F6A60] dark:text-[#A8A29E] leading-relaxed">
              Thank you, <strong className="text-[#171717] dark:text-[#FAF8F5]">{submittedData.name}</strong>. {selectedArtist ? selectedArtist.name : "Our curatorial concierge"} will review your reference photo and specifications, and connect via phone or WhatsApp at <strong className="text-[#171717] dark:text-[#FAF8F5]">{submittedData.phone}</strong> within 2–4 hours with the final confirmed quote and timeline.
            </p>
          </div>

          <div className="p-4 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm space-y-2 text-xs">
            <div className="flex justify-between text-[#6F6A60] dark:text-[#A8A29E]">
              <span>Requested Artist:</span>
              <strong className="text-[#171717] dark:text-[#FAF8F5]">{submittedData.artist}</strong>
            </div>
            <div className="flex justify-between text-[#6F6A60] dark:text-[#A8A29E]">
              <span>Specifications:</span>
              <strong className="text-[#171717] dark:text-[#FAF8F5]">
                {submittedData.size} • {submittedData.heads} {submittedData.heads > 1 ? "Heads" : "Head"} • {submittedData.orientation}
              </strong>
            </div>
            <div className="flex justify-between text-[#6F6A60] dark:text-[#A8A29E] pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
              <span>Estimated Base Total:</span>
              <strong className="text-[#B99A5B] font-semibold font-sans text-sm">
                {formatPrice(submittedData.estimate || 0)}
              </strong>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/"
              className="px-6 py-3 bg-[#B99A5B] text-[#121110] text-xs font-bold uppercase tracking-widest rounded-sm hover:bg-[#A8894A] transition-colors shadow-sm"
            >
              Return to Gallery Home
            </Link>
            <Link
              href="/artists"
              className="px-6 py-3 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] text-[#171717] dark:text-[#FAF8F5] text-xs font-semibold uppercase tracking-widest rounded-sm hover:border-[#B99A5B] transition-colors"
            >
              Browse More Artists
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 sm:px-10 text-left relative pb-36 sm:pb-12">
      {/* Page Title & Context */}
      <div className="space-y-3 mb-8 sm:mb-10 pb-6 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
        <div className="flex items-center justify-between">
          <Link
            href="/commissions/portrait-artists"
            className="inline-flex items-center gap-1.5 text-xs text-[#6F6A60] dark:text-[#A8A29E] hover:text-[#8C6D2B] dark:hover:text-[#D8B772] transition-colors uppercase tracking-wider font-mono font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Custom Salon</span>
          </Link>
          <div className="inline-flex flex-wrap items-center gap-2">
            <span className="tag-mustard">BESPOKE ATELIER</span>
            <span className="tag-mint">NO UPFRONT CHARGE</span>
            <span className="px-2.5 py-0.5 rounded-sm bg-amber-100 text-amber-900 border border-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider">
              Queue
            </span>
          </div>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171717] dark:text-[#FAF8F5] font-normal tracking-tight uppercase">
          Request a Custom Portrait Quote
        </h1>

        <p className="text-sm sm:text-base text-[#6F6A60] dark:text-[#A8A29E] leading-relaxed max-w-2xl font-sans">
          {selectedArtist
            ? `You are commissioning ${selectedArtist.name} (${selectedArtist.city}). Provide your reference images and details below for a customized quote based directly on ${selectedArtist.name}'s studio rates.`
            : "Share your reference photos and specifications. Select an independent artist below or let our curators match you with the ideal master."}
        </p>

        <div className="p-3 bg-[#FAF6EE] dark:bg-[#201E1A] border border-[#B99A5B]/40 rounded-sm text-xs text-[#6F6A60] dark:text-[#D1C9BD] flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#B99A5B] shrink-0" />
          <span>
            <strong className="text-[#171717] dark:text-[#FAF8F5]">Queue Notice:</strong> Requests join the artist&apos;s active studio Queue in order of quote confirmation and escrow verification.
          </span>
        </div>

        {/* Artist Selector / Switcher */}
        <div className="pt-2">
          <div className="p-3.5 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              {selectedArtist ? (
                <img
                  src={selectedArtist.avatar || "/logo.png"}
                  alt={selectedArtist.name}
                  className="w-10 h-10 rounded-full object-cover border border-[#E8E1D4] dark:border-[#2D2B26] shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#B99A5B]/20 text-[#B99A5B] flex items-center justify-center shrink-0">
                  <Palette className="w-5 h-5" />
                </div>
              )}
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#B99A5B] font-bold block">
                  Commissioning Artist
                </span>
                <span className="font-serif text-base font-semibold text-[#171717] dark:text-[#FAF8F5]">
                  {selectedArtist ? selectedArtist.name : "Match Me with Best Artist"}
                </span>
                {selectedArtist && (
                  <span className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E] block">
                    {selectedArtist.city} • Starting at ₹{Number(selectedArtist.startingPrice || 1800).toLocaleString()} • {selectedArtist.turnaroundDays || 7}d Turnaround
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="artistSelect" className="text-xs text-[#6F6A60] dark:text-[#A8A29E] shrink-0">
                Change:
              </label>
              <select
                id="artistSelect"
                value={selectedArtist?.slug || ""}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs text-[#171717] dark:text-[#FAF8F5] p-2 rounded-sm focus:outline-none focus:border-[#B99A5B] cursor-pointer"
              >
                <option value="">Artiste Viva Curated Match</option>
                {commissionArtists.map((a) => (
                  <option key={a.id || a.slug} value={a.slug}>
                    {a.name} ({a.city}) — From {formatPrice(a.startingPrice || 1800)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column (7 cols): Main Form */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Contact Information */}
          <div className="space-y-4">
            <h2 className="font-serif text-xl text-[#171717] dark:text-[#FAF8F5] flex items-center gap-2">
              <span>1. Contact Details</span>
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E] mb-1 font-semibold">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] text-[#171717] dark:text-[#FAF8F5] text-xs p-3 rounded-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E] mb-1 font-semibold">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] text-[#171717] dark:text-[#FAF8F5] text-xs p-3 rounded-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E] mb-1 font-semibold">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="aarav@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] text-[#171717] dark:text-[#FAF8F5] text-xs p-3 rounded-sm focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Photo Uploads */}
          <div className="space-y-4 pt-4 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
            <h2 className="font-serif text-xl text-[#171717] dark:text-[#FAF8F5]">
              2. Reference &amp; Inspiration Photos
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Photo to be recreated */}
              <div className="p-4 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm space-y-2">
                <span className="block text-xs uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5] font-semibold">
                  Photo to be Recreated *
                </span>
                <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">
                  Primary subject or family photo to transform into art.
                </p>

                {photoToRecreate ? (
                  <div className="relative mt-2 border border-[#B99A5B]/40 rounded-sm overflow-hidden bg-[#FFFFFF] dark:bg-[#181816] p-2 flex items-center justify-between">
                    <span className="text-xs text-[#171717] dark:text-[#FAF8F5] truncate max-w-[180px]">
                      {photoToRecreate.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhotoToRecreate(null)}
                      className="p-1 text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="mt-2 flex flex-col items-center justify-center p-4 border border-dashed border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] rounded-sm cursor-pointer transition-colors bg-[#FFFFFF] dark:bg-[#181816]">
                    <Upload className="w-5 h-5 text-[#B99A5B] mb-1" />
                    <span className="text-xs text-[#6F6A60] dark:text-[#A8A29E]">Upload Subject Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      required
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Inspiration image */}
              <div className="p-4 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm space-y-2">
                <span className="block text-xs uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5] font-semibold">
                  Inspiration Image (Optional)
                </span>
                <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">
                  Preferred color mood, framing, or background style.
                </p>

                {inspirationImage ? (
                  <div className="relative mt-2 border border-[#B99A5B]/40 rounded-sm overflow-hidden bg-[#FFFFFF] dark:bg-[#181816] p-2 flex items-center justify-between">
                    <span className="text-xs text-[#171717] dark:text-[#FAF8F5] truncate max-w-[180px]">
                      {inspirationImage.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInspirationImage(null)}
                      className="p-1 text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="mt-2 flex flex-col items-center justify-center p-4 border border-dashed border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] rounded-sm cursor-pointer transition-colors bg-[#FFFFFF] dark:bg-[#181816]">
                    <ImageIcon className="w-5 h-5 text-[#6F6A60] dark:text-[#A8A29E] mb-1" />
                    <span className="text-xs text-[#6F6A60] dark:text-[#A8A29E]">Upload Inspiration Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleInspirationUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* 3. Artwork Specifications */}
          <div className="space-y-4 pt-4 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
            <h2 className="font-serif text-xl text-[#171717] dark:text-[#FAF8F5]">
              3. Portrait Specifications
            </h2>

            {/* Orientation: Square option removed per requirement */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E] mb-2 font-semibold">
                Orientation
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["Portrait", "Landscape"].map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOrientation(o)}
                    className={`py-2.5 px-3 text-xs uppercase tracking-wider rounded-sm border transition-colors ${
                      orientation === o
                        ? "bg-[#B99A5B] text-[#121110] border-[#B99A5B] font-bold shadow-xs"
                        : "bg-[#FFFFFF] dark:bg-[#21201B] text-[#6F6A60] dark:text-[#A8A29E] border-[#E8E1D4] dark:border-[#2D2B26] hover:text-[#171717] dark:hover:text-[#FAF8F5]"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            {/* Number of Heads: TEXT INPUT per requirement */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="headsInput" className="block text-xs uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E] font-semibold">
                  Number of Heads / Subjects (Text Input) *
                </label>
                <span className="text-[11px] text-[#B99A5B] font-mono font-medium">
                  {headCount === 1 ? "1 Subject (Included)" : `+${headCount - 1} Additional Subject${headCount > 2 ? "s" : ""}`}
                </span>
              </div>

              <div className="space-y-2">
                <div className="relative">
                  <User className="w-4 h-4 text-[#6F6A60] dark:text-[#A8A29E] absolute left-3 top-3" />
                  <input
                    id="headsInput"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    required
                    placeholder="Enter number of heads (e.g. 1, 2, 3...)"
                    value={heads}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setHeads(val);
                    }}
                    className="w-full pl-9 pr-3 py-2.5 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] text-xs text-[#171717] dark:text-[#FAF8F5] rounded-sm focus:outline-none transition-colors"
                  />
                </div>

                {/* Quick selector chips to easily fill text input */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A29E] uppercase tracking-wider">Quick Fill:</span>
                  {["1", "2", "3", "4", "5"].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setHeads(cnt)}
                      className={`px-2.5 py-1 text-[11px] font-mono rounded-xs border transition-colors ${
                        heads === cnt
                          ? "bg-[#B99A5B] text-[#121110] border-[#B99A5B] font-bold"
                          : "bg-[#FFFFFF] dark:bg-[#21201B] text-[#6F6A60] dark:text-[#A8A29E] border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B]"
                      }`}
                    >
                      {cnt} {cnt === "1" ? "Head" : "Heads"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Canvas Size - Linked to Artist Specific Sizes & Pricing */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E] font-semibold">
                  Canvas / Paper Dimensions &amp; Specific Pricing
                </label>
                {selectedArtist && (
                  <span className="text-[10px] text-[#8C6D2B] dark:text-[#D8B772] font-mono">
                    Linked to {selectedArtist.name}&rsquo;s Rates
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {sizeOptions.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => setSelectedSizeId(opt.id)}
                    className={`p-3 rounded-sm border cursor-pointer transition-all flex items-center justify-between ${
                      selectedSizeId === opt.id
                        ? "bg-[#B99A5B]/15 border-[#B99A5B] text-[#171717] dark:text-[#FAF8F5] shadow-xs"
                        : "bg-[#FFFFFF] dark:bg-[#21201B] border-[#E8E1D4] dark:border-[#2D2B26] text-[#6F6A60] dark:text-[#A8A29E] hover:border-[#B99A5B]"
                    }`}
                  >
                    <div>
                      <span className="font-serif text-sm block font-semibold text-[#171717] dark:text-[#FAF8F5]">
                        {opt.label}
                      </span>
                      <span className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">{opt.desc}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-[#B99A5B]">
                        {formatPrice(opt.price || 0)}
                      </span>
                      <div className="w-4 h-4 rounded-full border border-[#B99A5B] flex items-center justify-center">
                        {selectedSizeId === opt.id && <div className="w-2 h-2 rounded-full bg-[#B99A5B]" />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E] mb-1 font-semibold">
                Description of the Desired Style, Mood, or Special Details
              </label>
              <textarea
                rows={4}
                required
                placeholder="Mention desired background elements, lighting mood (chiaroscuro, soft watercolor wash, impasto), clothing details, or personal tribute notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] text-[#171717] dark:text-[#FAF8F5] text-xs p-3 rounded-sm focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-[#B99A5B] hover:bg-[#A8894A] text-[#121110] text-xs font-bold uppercase tracking-widest rounded-sm transition-all shadow-md cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Submitting Your Quote Brief..." : "Submit Custom Quote Request"}
          </button>
        </div>

        {/* Right Column (5 cols): FIXED / STICKY Estimated Quote Section */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 self-start space-y-6">
          <div className="bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-sm shadow-md space-y-6">
            <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-4">
              <span className="text-xs uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E] font-bold font-mono">
                Estimated Quote
              </span>
              <span className="text-[10px] text-[#B99A5B] font-bold uppercase tracking-wider bg-[#FAF8F2] dark:bg-[#21201B] px-2 py-0.5 rounded-sm border border-[#E8E1D4] dark:border-[#2D2B26]">
                Live Calculation
              </span>
            </div>

            {/* Selected Artist Summary Card */}
            {selectedArtist && (
              <div className="p-3 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm space-y-2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={selectedArtist.avatar || "/logo.png"}
                    alt={selectedArtist.name}
                    className="w-8 h-8 rounded-full object-cover border border-[#E8E1D4] dark:border-[#2D2B26]"
                  />
                  <div>
                    <h4 className="font-serif text-sm font-bold text-[#171717] dark:text-[#FAF8F5] leading-tight">
                      {selectedArtist.name}
                    </h4>
                    <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A29E]">
                      {selectedArtist.city} • {selectedArtist.mediums?.[0] || "Fine Art"}
                    </span>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-[#E8E1D4]/60 dark:border-[#2D2B26]/60 text-[11px] text-[#6F6A60] dark:text-[#A8A29E] space-y-0.5">
                  <p>Surfaces: <strong className="text-[#171717] dark:text-[#FAF8F5]">{selectedArtist.artworkSurfaces || "Paper, Canvas"}</strong></p>
                  <p>Turnaround: <strong className="text-[#171717] dark:text-[#FAF8F5]">{selectedArtist.turnaroundDays || 7} Days</strong></p>
                  <p>
                    Extra Head Charge:{" "}
                    <strong className="text-[#171717] dark:text-[#FAF8F5]">
                      {Number(selectedArtist.extraHeadCharge || 0) > 0
                        ? `${formatPrice(Number(selectedArtist.extraHeadCharge))} / additional person`
                        : "Quoted on review (₹0 added)"}
                    </strong>
                  </p>
                </div>
              </div>
            )}

            {/* Live Price Calculations */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-[#6F6A60] dark:text-[#A8A29E]">
                <span>Base Size ({activeSize.label}):</span>
                <span className="text-[#171717] dark:text-[#FAF8F5] font-semibold font-mono">
                  {formatPrice(priceCalculation.basePrice)}
                </span>
              </div>

              {priceCalculation.extraHeads > 0 && (
                <div className="flex items-center justify-between text-[#6F6A60] dark:text-[#A8A29E]">
                  <span>Additional Subjects (+{priceCalculation.extraHeads}):</span>
                  <span className="text-[#B99A5B] font-bold font-mono">
                    {priceCalculation.extraHeadsPrice > 0
                      ? `+${formatPrice(priceCalculation.extraHeadsPrice)}`
                      : "Included / Quoted"}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-[#6F6A60] dark:text-[#A8A29E]">
                <span>Selected Orientation:</span>
                <span className="text-[#171717] dark:text-[#FAF8F5] font-semibold">
                  {orientation}
                </span>
              </div>

              <div className="flex items-center justify-between text-[#6F6A60] dark:text-[#A8A29E]">
                <span>Number of Heads:</span>
                <span className="text-[#171717] dark:text-[#FAF8F5] font-semibold font-mono">
                  {headCount} {headCount > 1 ? "Subjects" : "Subject"}
                </span>
              </div>

              <div className="pt-3 border-t border-[#E8E1D4] dark:border-[#2D2B26] flex items-baseline justify-between">
                <div>
                  <span className="text-xs uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5] font-bold block">
                    Estimated Total
                  </span>
                  <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A29E]">
                    Inclusive of art packaging &amp; PAN-India delivery
                  </span>
                </div>
                <span className="font-serif text-2xl font-bold text-[#B99A5B]">
                  {formatPrice(priceCalculation.totalEstimate)}
                </span>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 border-t border-[#E8E1D4] dark:border-[#2D2B26] space-y-2 text-xs text-[#6F6A60] dark:text-[#A8A29E]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#B99A5B] shrink-0" />
                <span>100% Free Revisions during sketch stage</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#B99A5B] shrink-0" />
                <span>Queue confirmation &amp; quote response within 2–4 hours</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#B99A5B] shrink-0" />
                <span>Genuine handcrafted physical fine art</span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* FIXED / STICKY Bottom Summary Bar on Mobile Screens (Sticky as customer scrolls) */}
      <div className="fixed bottom-[60px] left-0 right-0 z-30 bg-[#FAF8F5]/98 dark:bg-[#181816]/98 backdrop-blur-md border-t border-[#E8E1D4] dark:border-[#2D2B26] p-3 shadow-2xl lg:hidden flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#B99A5B] font-bold block leading-tight">
            Live Estimated Total
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-xl font-bold text-[#171717] dark:text-[#FAF8F5]">
              {formatPrice(priceCalculation.totalEstimate)}
            </span>
            <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A29E] font-mono">
              ({activeSize.id} • {headCount}H • {orientation})
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const btn = document.querySelector('button[type=\"submit\"]');
            if (btn) btn.scrollIntoView({ behavior: 'smooth' });
          }}
          className="px-4 py-2 bg-[#B99A5B] text-[#121110] text-xs font-bold uppercase tracking-wider rounded-sm shadow-xs"
        >
          View Brief ↓
        </button>
      </div>
    </div>
  );
}

export default function RequestAQuotePage() {
  return (
    <div className="bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-notebook-ruled min-h-screen text-[#121110] dark:text-[#FAF8F5]">
      <Suspense
        fallback={
          <div className="max-w-2xl mx-auto py-20 text-center">
            <div className="w-8 h-8 border-2 border-[#B99A5B] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs uppercase tracking-wider text-[#6F6A60] font-mono">
              Loading Atelier Quote Calculator...
            </p>
          </div>
        }
      >
        <RequestQuoteContent />
      </Suspense>
    </div>
  );
}
