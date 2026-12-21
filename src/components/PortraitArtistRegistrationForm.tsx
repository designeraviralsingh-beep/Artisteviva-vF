"use client";
import React, { useState } from "react";
import { Upload, X, CheckCircle2, AlertTriangle, AlertCircle, Sparkles, Image as ImageIcon } from "lucide-react";
import confetti from "canvas-confetti";
import { emitLiveSync } from "@/lib/liveSync";
import AddressDropdownFields from "@/components/AddressDropdownFields";
import { validateIndianAddress } from "@/lib/indiaLocations";

export default function PortraitArtistRegistrationForm({ onSubmitted }: { onSubmitted?: (appId: string) => void }) {
  const [formData, setFormData] = useState({
    name: "",
    dob: "",
    phone: "",
    email: "",
    instagramName: "",
    instagram: "",
    streetAddress: "",
    city: "",
    state: "",
    pincode: "",
    preferredStyle: "Charcoal & Graphite",
    artworkSurfaces: ["Paper"] as string[], // Supports "Paper", "Canvas", or both
    sizesAndRates: `A4 (8" × 10") – ₹1,500\nA3 (12" × 16") – ₹2,500`,
    extraHeadCharge: "800",
    turnaroundDays: "7",
    additionalCharges: "",
    otherStyleSpecification: "",
    about: "",
    termsAccepted: false
  });

  const [avatarUrl, setAvatarUrl] = useState("");
  const [coverPhotoUrl, setCoverPhotoUrl] = useState("");
  const [portfolioPhotos, setPortfolioPhotos] = useState<string[]>([]);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [applicationId, setApplicationId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Preferred Art Style options: Charcoal & Graphite, Pencil, Oil, Acrylic, Watercolor, Unique, and Other
  const artStyles = [
    "Charcoal & Graphite",
    "Pencil",
    "Oil",
    "Acrylic",
    "Watercolor",
    "Unique",
    "Other"
  ];

  // Artwork Surfaces options: exactly Paper and Canvas
  const artworkSurfacesOptions = ["Paper", "Canvas"];

  // Streaming upload to disk via /api/applications/upload
  const handleUploadFile = async (file: File, type: "avatar" | "cover" | "portfolio") => {
    if (type === "avatar") setUploadingAvatar(true);
    if (type === "cover") setUploadingCover(true);
    if (type === "portfolio") setUploadingPortfolio(true);
    setErrorMessage("");

    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch("/api/applications/upload", {
        method: "POST",
        body: data
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Upload failed");
      }

      if (type === "avatar") {
        setAvatarUrl(result.url);
      } else if (type === "cover") {
        setCoverPhotoUrl(result.url);
      } else {
        setPortfolioPhotos((prev) => [...prev, result.url]);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "File upload failed");
    } finally {
      if (type === "avatar") setUploadingAvatar(false);
      if (type === "cover") setUploadingCover(false);
      if (type === "portfolio") setUploadingPortfolio(false);
    }
  };

  const removePortfolioPhoto = (idx: number) => {
    setPortfolioPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const addrCheck = validateIndianAddress({
      streetAddress: formData.streetAddress,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
    });
    if (!addrCheck.valid) {
      setErrorMessage(addrCheck.error || "Please complete a valid studio address (State, City, PIN Code, and Street).");
      return;
    }

    // Validate at least one artwork surface (Paper and/or Canvas)
    const selectedSurfaces = formData.artworkSurfaces.filter((s) =>
      artworkSurfacesOptions.includes(s)
    );
    if (selectedSurfaces.length === 0) {
      setErrorMessage("Please select at least one Artwork Surface (Paper and/or Canvas).");
      return;
    }

    // Validate 6 portfolio photos
    if (portfolioPhotos.length < 6) {
      setErrorMessage(`Please upload at least 6 portfolio photos. (Currently uploaded: ${portfolioPhotos.length}/6)`);
      return;
    }

    if (!formData.termsAccepted) {
      setErrorMessage("Please accept the terms and certification checkbox to continue.");
      return;
    }

    setIsSubmitting(true);

    try {
      const effectiveStyle = formData.preferredStyle === "Other" && formData.otherStyleSpecification.trim()
        ? `Other: ${formData.otherStyleSpecification.trim()}`
        : formData.preferredStyle;

      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          application_type: "portrait_artist",
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          city: `${formData.city.trim()}, ${formData.state.trim()}`,
          art_forms: [effectiveStyle],
          instagram_name: formData.instagramName.trim(),
          instagram: formData.instagram.trim(),
          portfolio_link: formData.instagram.trim(),
          experience: "Active Artisan",
          about: formData.about.trim(),
          sample_images: portfolioPhotos,
          formData: {
            dob: formData.dob,
            instagramName: formData.instagramName.trim(),
            streetAddress: formData.streetAddress,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode,
            avatarUrl,
            coverPhotoUrl,
            avatar: avatarUrl,
            coverPhoto: coverPhotoUrl,
            preferredStyle: effectiveStyle,
            artStyle: effectiveStyle,
            rawPreferredStyle: formData.preferredStyle,
            otherStyleSpecification: formData.otherStyleSpecification.trim(),
            additionalCharges: formData.additionalCharges.trim(),
            artworkSurfaces: selectedSurfaces.join(", "),
            surfaces: selectedSurfaces,
            sizesAndRates: formData.sizesAndRates.trim(),
            extraHeadCharge: formData.extraHeadCharge !== "" ? Math.max(0, Number(formData.extraHeadCharge) || 0) : 0,
            turnaroundDays: Number(formData.turnaroundDays) || 7,
            portfolioCount: portfolioPhotos.length
          }
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit portrait artist application");
      }

      setApplicationId(data.id || "");
      setSubmitSuccess(true);
      emitLiveSync(["applications"]);
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      if (onSubmitted) onSubmitted(data.id);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit application. Please check all fields.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="bg-[#FFFFFF] dark:bg-[#181816] border-3 border-[#121110] dark:border-[#3D3A32] p-8 sm:p-12 rounded-2xl text-center space-y-5 max-w-2xl mx-auto shadow-[8px_8px_0px_#121110] dark:shadow-[8px_8px_0px_#B99A5B] transition-colors">
        <div className="w-16 h-16 rounded-full bg-[#BBF7D0] border-2 border-[#16A34A] text-[#15803D] flex items-center justify-center mx-auto shadow-xs">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#8C6D2B] dark:text-[#D8B772] block">
            APPLICATION RECEIVED
          </span>
          <h3 className="font-serif text-3xl sm:text-4xl text-[#121110] dark:text-[#FAF8F5] font-medium">
            Registration Submitted!
          </h3>
        </div>
        <p className="text-sm text-[#6F6A60] dark:text-[#A8A196] leading-relaxed max-w-lg mx-auto font-sans">
          Thank you, <strong className="text-[#121110] dark:text-white font-semibold">{formData.name}</strong>. Your portrait artist application has been recorded and entered into private review. Our curation team will evaluate your portfolio and contact you via phone or email.
        </p>
        <div className="p-3.5 bg-[#FAF6EE] dark:bg-[#201E1A] border-2 border-[#121110]/20 dark:border-[#3D3A32] rounded-xl text-xs text-[#6F6A60] dark:text-[#A8A196] font-mono">
          Application Reference ID: <span className="text-[#8C6D2B] dark:text-[#D8B772] font-bold">{applicationId}</span>
        </div>
        <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A196] italic">
          Note: Your profile will not appear publicly until verified and published by website management.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#181816] border-3 border-[#121110] dark:border-[#3D3A32] p-5 sm:p-10 rounded-2xl text-left shadow-[8px_8px_0px_#121110] dark:shadow-[8px_8px_0px_#262420] space-y-8 transition-colors">
      
      {/* Form Header */}
      <div className="border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-6 space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#8C6D2B] dark:text-[#D8B772] font-bold">
          <Sparkles className="w-4 h-4" />
          <span>Bespoke Portrait Artisans</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl text-[#121110] dark:text-[#FAF8F5] font-normal">
          Portrait Artist Registration
        </h2>
        <p className="text-sm text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">
          Showcase your portraiture style, set your custom commission pricing, and receive paid portrait orders with protected milestone payments.
        </p>
      </div>

      {/* Mandatory Prominent Note */}
      <div className="p-4 bg-[#FAF6EE] dark:bg-[#201E1A] border-l-4 border-[#B99A5B] border border-[#E8E1D4] dark:border-[#3D3A32] rounded-xl flex items-start gap-3.5 shadow-2xs">
        <AlertTriangle className="w-5 h-5 text-[#8C6D2B] dark:text-[#D8B772] shrink-0 mt-0.5" />
        <div>
          <h4 className="font-serif text-sm font-semibold text-[#121110] dark:text-[#FAF8F5]">
            Important Requirement for Multi-Style Artists:
          </h4>
          <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] mt-1 leading-relaxed">
            If you work in more than one art style, please submit a separate form for each style — otherwise, your registration will not be counted.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900 rounded-xl text-xs text-red-800 dark:text-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* 1. Personal & Contact Details */}
        <div className="space-y-4">
          <h3 className="font-serif text-xl sm:text-2xl text-[#121110] dark:text-[#FAF8F5] border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-2 font-medium">
            1. Personal &amp; Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ananya Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Date of Birth (DOB) *
              </label>
              <input
                type="date"
                required
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Phone / WhatsApp Number (Preferred) *
              </label>
              <input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="artist@domain.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Instagram Profile Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. @ananya.art or Ananya Sketches"
                value={formData.instagramName}
                onChange={(e) => setFormData({ ...formData, instagramName: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Instagram Profile Link *
              </label>
              <input
                type="text"
                required
                placeholder="https://instagram.com/yourhandle"
                value={formData.instagram}
                onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Full Address (Structured Dropdown + PIN Verification) */}
          <AddressDropdownFields
            streetAddress={formData.streetAddress}
            onStreetAddressChange={(val) => setFormData((prev) => ({ ...prev, streetAddress: val }))}
            city={formData.city}
            onCityChange={(val) => setFormData((prev) => ({ ...prev, city: val }))}
            state={formData.state}
            onStateChange={(val) => setFormData((prev) => ({ ...prev, state: val }))}
            pincode={formData.pincode}
            onPincodeChange={(val) => setFormData((prev) => ({ ...prev, pincode: val }))}
            streetLabel="Street Address *"
            streetPlaceholder="House / Studio number, Street, Landmark"
          />
        </div>

        {/* 2. Art Style, Artwork Surfaces, Sizes & Rates, Turnaround */}
        <div className="space-y-4">
          <h3 className="font-serif text-xl sm:text-2xl text-[#121110] dark:text-[#FAF8F5] border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-2 font-medium">
            2. Art Style, Artwork Surfaces &amp; Pricing
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Preferred Art Style *
              </label>
              <select
                value={formData.preferredStyle}
                onChange={(e) => setFormData({ ...formData, preferredStyle: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] p-3 rounded-lg focus:outline-none cursor-pointer transition-colors"
              >
                {artStyles.map((style) => (
                  <option key={style} value={style}>{style}</option>
                ))}
              </select>

              {/* If "Other" is selected, display an additional text input where they can specify their art style */}
              {formData.preferredStyle === "Other" && (
                <div className="mt-3 space-y-1">
                  <label htmlFor="otherStyleInput" className="block text-[11px] font-mono uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772] font-bold">
                    Specify Your Art Style *
                  </label>
                  <input
                    id="otherStyleInput"
                    type="text"
                    required
                    placeholder="e.g., Supari Carving, Coffee Painting, Mixed Media, Soft Pastel, Scratchboard..."
                    value={formData.otherStyleSpecification}
                    onChange={(e) => setFormData({ ...formData, otherStyleSpecification: e.target.value })}
                    className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#B99A5B] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none shadow-xs"
                  />
                  <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A196] block">
                    Describe your unique or alternative artistic medium.
                  </span>
                </div>
              )}

              {formData.preferredStyle !== "Other" && (
                <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A196] mt-1 block">
                  Offered styles: Charcoal &amp; Graphite, Pencil, Oil, Acrylic, Watercolor, Unique, Other
                </span>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Artwork Surfaces (Paper / Canvas) *
              </label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {artworkSurfacesOptions.map((surface) => {
                  const isSelected = formData.artworkSurfaces.includes(surface);
                  return (
                    <label
                      key={surface}
                      className={`flex items-center justify-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all text-xs font-mono font-bold uppercase ${
                        isSelected
                          ? "bg-[#FACC15]/20 dark:bg-[#FACC15]/10 border-[#121110] dark:border-[#FACC15] text-[#121110] dark:text-[#FACC15] shadow-xs"
                          : "bg-[#FAF8F5] dark:bg-[#201E1A] border-[#E8E1D4] dark:border-[#3D3A32] text-[#6F6A60] dark:text-[#A8A196] hover:border-[#B99A5B]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        name="artworkSurfaces"
                        value={surface}
                        checked={isSelected}
                        onChange={() => {
                          setFormData((prev) => {
                            const exists = prev.artworkSurfaces.includes(surface);
                            const next = exists
                              ? prev.artworkSurfaces.filter((s) => s !== surface)
                              : [...prev.artworkSurfaces, surface];
                            return { ...prev, artworkSurfaces: next };
                          });
                        }}
                        className="accent-[#B99A5B]"
                      />
                      <span>{surface}</span>
                    </label>
                  );
                })}
              </div>
              <span className="text-[10px] text-[#6F6A60] dark:text-[#A8A196] mt-1 block">
                Select Paper, Canvas, or both surfaces you work on.
              </span>
            </div>
          </div>

          {/* Sizes & Rates Multiline Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] font-bold">
                Sizes &amp; Rates (Multiple entries) *
              </label>
              <span className="text-[10px] sm:text-[11px] text-[#8C6D2B] dark:text-[#D8B772] font-mono font-bold">
                Format: Size first, then price
              </span>
            </div>
            <textarea
              rows={4}
              required
              placeholder={`A4 (8" × 10") – ₹1,500\nA3 (12" × 16") – ₹2,500\n16" × 20" – ₹4,200`}
              value={formData.sizesAndRates}
              onChange={(e) => setFormData({ ...formData, sizesAndRates: e.target.value })}
              className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none font-mono leading-relaxed transition-colors"
            />
            <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A196] mt-1">
              Enter one size-and-price entry per line, with the size first and its price in the same entry—for example, <code className="bg-[#FAF6EE] dark:bg-[#201E1A] border border-[#E8E1D4] dark:border-[#3D3A32] px-1 py-0.5 rounded text-[#121110] dark:text-[#FAF8F5] font-mono">A4 (8" × 10") – ₹1,500</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Extra per Additional Face (₹) *
              </label>
              <input
                type="number"
                required
                min="0"
                step="1"
                placeholder="800"
                value={formData.extraHeadCharge}
                onChange={(e) => setFormData({ ...formData, extraHeadCharge: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
                Turnaround Time (Days) *
              </label>
              <input
                type="number"
                required
                min="1"
                max="60"
                placeholder="7"
                value={formData.turnaroundDays}
                onChange={(e) => setFormData({ ...formData, turnaroundDays: e.target.value })}
                className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Separate Box: Additional Charges for Extra Services or Requirements */}
          <div className="space-y-1.5 pt-1">
            <label htmlFor="additionalChargesInput" className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] font-bold">
              Additional Charges for Extra Services or Requirements (Optional)
            </label>
            <textarea
              id="additionalChargesInput"
              rows={3}
              placeholder="Mention any fees for extra services or custom requirements (e.g., Detailed architectural/outdoor background: ₹800, Museum-grade Teak Framing: ₹1,500, Rush 48-Hour Dispatch: ₹1,200, Custom dedication in 24k gold leaf: ₹600)..."
              value={formData.additionalCharges}
              onChange={(e) => setFormData({ ...formData, additionalCharges: e.target.value })}
              className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none leading-relaxed transition-colors"
            />
            <p className="text-[10px] text-[#6F6A60] dark:text-[#A8A196]">
              Outline any optional add-ons, premium materials, or special requirements you offer so clients can review them during quotation.
            </p>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] mb-1.5 font-bold">
              Artist Statement / Biography *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Tell us about your background, training, paper/canvas preferences, and what makes your portraits special..."
              value={formData.about}
              onChange={(e) => setFormData({ ...formData, about: e.target.value })}
              className="w-full bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110]/30 dark:border-[#3D3A32] focus:border-[#B99A5B] dark:focus:border-[#D8B772] text-xs text-[#121110] dark:text-[#FAF8F5] placeholder-[#8C857B] p-3 rounded-lg focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* 3. Photos Upload: Profile Photo & Minimum 6 Portfolio Photos (Cover photo not required) */}
        <div className="space-y-4">
          <h3 className="font-serif text-xl sm:text-2xl text-[#121110] dark:text-[#FAF8F5] border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-2 font-medium">
            3. Profile &amp; Portfolio Upload (Minimum 6 Artwork Photos)
          </h3>

          {/* Prominent Photo Notice */}
          <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border-l-4 border-amber-600 border border-amber-200 dark:border-amber-900/50 rounded-xl flex items-start gap-3 shadow-2xs">
            <AlertCircle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-mono text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wide">
                Photo Upload Guidelines:
              </h4>
              <p className="text-xs text-amber-900 dark:text-amber-200/90 mt-0.5 font-medium leading-relaxed">
                All uploaded photos must be free of watermarks and any kind of name, signature, logo, or other identifying text. Cover photo upload is not required.
              </p>
            </div>
          </div>

          {/* Profile Photo */}
          <div>
            <div className="p-4 bg-[#FAF6EE] dark:bg-[#201E1A] border border-[#E8E1D4] dark:border-[#3D3A32] rounded-xl space-y-2 max-w-md">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] font-bold">
                Artist Profile Photo (Avatar)
              </label>
              <div className="flex items-center gap-3">
                {avatarUrl ? (
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#B99A5B] bg-[#FFFFFF] dark:bg-[#181816] shrink-0 shadow-xs">
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-full border border-dashed border-[#E8E1D4] dark:border-[#3D3A32] bg-[#FFFFFF] dark:bg-[#181816] flex items-center justify-center text-[10px] text-[#6F6A60] dark:text-[#A8A196] shrink-0">
                    Photo
                  </div>
                )}
                <label className="px-3.5 py-2 border-2 border-[#121110] dark:border-[#3D3A32] hover:border-[#B99A5B] text-[#121110] dark:text-[#FAF8F5] bg-[#FFFFFF] dark:bg-[#181816] text-xs font-mono font-bold uppercase rounded-lg cursor-pointer transition-all inline-flex items-center gap-2 shadow-2xs">
                  <Upload className="w-3.5 h-3.5 text-[#8C6D2B] dark:text-[#D8B772]" />
                  <span>{uploadingAvatar ? "Uploading..." : avatarUrl ? "Change Photo" : "Upload Avatar"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingAvatar}
                    onChange={(e) => e.target.files?.[0] && handleUploadFile(e.target.files[0], "avatar")}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Portfolio Photos (At least 6 unique artwork photos) */}
          <div className="p-4 bg-[#FAF6EE] dark:bg-[#201E1A] border border-[#E8E1D4] dark:border-[#3D3A32] rounded-xl space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A196] font-bold block">
                  Artwork Portfolio Photos * (At least 6 unique photos required)
                </label>
                <span className="text-[11px] text-[#6F6A60] dark:text-[#A8A196]">
                  High-resolution pictures of distinct handmade portrait commissions.
                </span>
              </div>
              <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${
                portfolioPhotos.length >= 6 
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800" 
                  : "bg-amber-50 dark:bg-amber-950/40 text-[#8C6D2B] dark:text-[#D8B772] border-[#B99A5B]/30"
              }`}>
                {portfolioPhotos.length}/6 uploaded {portfolioPhotos.length >= 6 ? "✓" : "(Min 6 required)"}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 items-center pt-1">
              {portfolioPhotos.map((url, idx) => (
                <div key={idx} className="w-20 h-20 rounded-xl overflow-hidden border-2 border-[#121110]/30 dark:border-[#3D3A32] relative group bg-[#FFFFFF] dark:bg-[#181816] shadow-2xs">
                  <img src={url} alt={`Portfolio ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePortfolioPhoto(idx)}
                    className="absolute top-1 right-1 p-1 bg-black/80 rounded-full text-white hover:text-red-400 cursor-pointer"
                    title="Remove photo"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <span className="absolute bottom-1 left-1 px-1.5 bg-black/70 text-[9px] text-[#FACC15] rounded-xs font-mono font-bold">
                    #{idx + 1}
                  </span>
                </div>
              ))}

              <label className="w-20 h-20 border-2 border-dashed border-[#B99A5B] rounded-xl flex flex-col items-center justify-center text-[10px] font-mono font-bold text-[#8C6D2B] dark:text-[#D8B772] cursor-pointer hover:bg-[#FFFFFF] dark:hover:bg-[#181816] transition-colors shrink-0">
                <Upload className="w-4 h-4 mb-1 text-[#8C6D2B] dark:text-[#D8B772]" />
                <span>{uploadingPortfolio ? "..." : "+ Add Photo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={uploadingPortfolio}
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    files.forEach(f => handleUploadFile(f, "portfolio"));
                  }}
                />
              </label>
            </div>
            {portfolioPhotos.length < 6 && (
              <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium pt-1">
                Notice: You must upload at least 6 unique artwork photos to submit this application (currently {portfolioPhotos.length}/6 uploaded).
              </p>
            )}
          </div>
        </div>

        {/* 4. Terms and Declaration */}
        <div className="pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26] space-y-4">
          <label className="flex items-start gap-3 cursor-pointer p-4 bg-[#FAF6EE] dark:bg-[#201E1A] border-2 border-[#121110]/20 dark:border-[#3D3A32] rounded-xl shadow-2xs hover:border-[#B99A5B] transition-colors">
            <input
              type="checkbox"
              required
              checked={formData.termsAccepted}
              onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
              className="mt-1 accent-[#B99A5B] w-4 h-4 cursor-pointer"
            />
            <span className="text-xs text-[#121110] dark:text-[#FAF8F5] leading-relaxed">
              I certify that all uploaded artwork photos and details represent 100% genuine, handcrafted work created by me. I confirm that I have read and agree to all Terms &amp; Conditions, policies, and guidelines of Artiste Viva. I understand that submitting this form creates a pending application for verification by the website owner, and that my public artist profile will not be published until it is approved.
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting || uploadingAvatar || uploadingCover || uploadingPortfolio || portfolioPhotos.length < 6 || !formData.termsAccepted}
            className="w-full py-4 bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-50 text-[#121110] border-2 border-[#121110] font-mono text-xs font-black uppercase tracking-widest rounded-lg shadow-[3px_3px_0px_#121110] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-[#121110] border-t-transparent rounded-full animate-spin" />
                <span>Submitting Portrait Application...</span>
              </>
            ) : (
              <span>Submit Portrait Artist Application</span>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
