"use client";
import React, { useState, useMemo } from "react";
import { ARTIST_MEDIUMS, CANVAS_SIZES, FRAMING_OPTIONS, ARTISTS } from "@/data/artistsData";
import { X, Sparkles, Upload, Check, ShieldCheck, Clock, Calculator, CreditCard, ChevronRight, User, Users, Image as ImageIcon, Gift, Calendar } from "lucide-react";
import confetti from "canvas-confetti";

export default function PriceCalculatorModal({ isOpen, onClose, initialArtist = null, initialMedium = "Oil Painting" }) {
  const [selectedMedium, setSelectedMedium] = useState(
    initialMedium || "Oil Painting"
  );
  const [selectedSize, setSelectedSize] = useState(CANVAS_SIZES[1]); // 12x16 default
  const [subjectCount, setSubjectCount] = useState(1);
  const [selectedFrame, setSelectedFrame] = useState(FRAMING_OPTIONS[0]);
  const [addGiftPackaging, setAddGiftPackaging] = useState(false);
  const [addWaxSealCard, setAddWaxSealCard] = useState(false);
  const [tonePreference, setTonePreference] = useState("Warm Golden Vintage");
  const [uploadedPhoto, setUploadedPhoto] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState(null);
  const [assignedArtist, setAssignedArtist] = useState(initialArtist || ARTISTS[0]);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  // Dynamic Price Calculation
  const totalPrice = useMemo(() => {
    let basePrice = 1800;
    if (selectedMedium.includes("Oil")) basePrice = 3800;
    else if (selectedMedium.includes("Acrylic")) basePrice = 2800;
    else if (selectedMedium.includes("Watercolor")) basePrice = 2200;
    else if (selectedMedium.includes("Charcoal")) basePrice = 1400;
    else if (selectedMedium.includes("Pencil")) basePrice = 1600;
    else if (selectedMedium.includes("Unique")) basePrice = 3200;

    // Apply size multiplier
    let calculated = basePrice * selectedSize.multiplier;

    // Additional subject cost (+35% for extra faces)
    if (subjectCount > 1) {
      calculated += calculated * 0.35 * (subjectCount - 1);
    }

    // Add framing price
    calculated += selectedFrame.price;

    // Add gift extras
    if (addGiftPackaging) calculated += 450;
    if (addWaxSealCard) calculated += 250;

    return Math.round(calculated);
  }, [selectedMedium, selectedSize, subjectCount, selectedFrame, addGiftPackaging, addWaxSealCard]);

  // Estimated Days
  const estimatedDays = useMemo(() => {
    if (selectedMedium.includes("Oil")) return "10-14 days";
    if (selectedMedium.includes("Acrylic")) return "5-7 days";
    if (selectedMedium.includes("Watercolor")) return "4-6 days";
    if (selectedMedium.includes("Charcoal")) return "3-5 days";
    return "5-8 days";
  }, [selectedMedium]);

  if (!isOpen) return null;

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedPhoto(file);
      setPhotoPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    setOrderConfirmed(true);
    // Trigger celebratory confetti
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="w-full max-w-4xl rounded-sm border border-[#E8E1D4] overflow-hidden shadow-2xl text-left my-auto flex flex-col max-h-[92vh] bg-[#FFFFFF]">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#E8E1D4] bg-[#FAF8F2] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-[#B99A5B]/20 flex items-center justify-center text-[#B99A5B] font-bold">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-serif font-bold text-[#171717]">Custom Portrait Price Estimator</h3>
              <p className="text-xs text-[#6F6A60]">Configure size, medium &amp; framing for instant pricing in ₹ INR</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-sm bg-[#FFFFFF] border border-[#E8E1D4] text-[#6F6A60] hover:text-[#171717] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderConfirmed ? (
          /* Success Screen */
          <div className="p-8 sm:p-12 text-center space-y-6 my-auto">
            <div className="w-20 h-20 rounded-full bg-[#B99A5B]/20 border-2 border-[#B99A5B] text-[#B99A5B] mx-auto flex items-center justify-center text-3xl font-bold">
              ✓
            </div>
            <div className="space-y-2">
              <h4 className="text-2xl sm:text-3xl font-serif font-bold text-[#171717]">
                Commission Request Reserved!
              </h4>
              <p className="text-[#6F6A60] text-sm max-w-md mx-auto">
                Thank you! Your reference details have been routed to <strong className="text-[#B99A5B]">{assignedArtist.name}</strong>. Our art team will confirm artwork specs with you via phone or email shortly.
              </p>
            </div>

            <div className="p-4 bg-[#FAF8F2] rounded-sm max-w-md mx-auto border border-[#E8E1D4] text-xs text-[#6F6A60] space-y-2 text-left shadow-2xs">
              <div className="flex justify-between">
                <span className="text-[#6F6A60]">Medium:</span>
                <span className="font-semibold text-[#171717]">{selectedMedium}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6F6A60]">Canvas Size:</span>
                <span className="font-semibold text-[#171717]">{selectedSize.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6F6A60]">Est. Completion:</span>
                <span className="font-semibold text-[#171717]">{estimatedDays}</span>
              </div>
              <div className="flex justify-between border-t border-[#E8E1D4] pt-2">
                <span className="text-[#6F6A60]">Estimated Total:</span>
                <span className="font-bold text-[#B99A5B] text-sm">₹{totalPrice.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="btn-editorial-primary px-8 py-3 text-sm cursor-pointer mx-auto"
            >
              Back to Marketplace
            </button>
          </div>
        ) : (
          /* Calculator & Order Form */
          <div className="grid lg:grid-cols-12 flex-1 overflow-y-auto">
            {/* Left Column: Configurator Steps */}
            <div className="lg:col-span-7 p-6 space-y-6 border-r border-[#E8E1D4] bg-[#FFFFFF]">
              {/* Step 1: Medium Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#B99A5B] uppercase tracking-wider">
                  1. Choose Art Medium
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ARTIST_MEDIUMS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMedium(m.name)}
                      className={`p-3 rounded-sm text-xs text-left border transition-all cursor-pointer ${
                        selectedMedium === m.name
                          ? "bg-[#FAF8F2] border-[#B99A5B] text-[#171717] font-semibold shadow-2xs"
                          : "bg-[#FFFFFF] border-[#E8E1D4] text-[#6F6A60] hover:border-[#B99A5B]/60"
                      }`}
                    >
                      <p className="font-serif font-bold text-sm text-[#171717]">{m.name}</p>
                      <p className="text-[10px] text-[#6F6A60] mt-0.5 truncate">{m.dryingTime}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Canvas Size Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#B99A5B] uppercase tracking-wider">
                  2. Select Canvas Size
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CANVAS_SIZES.map((size) => (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`p-3 rounded-sm text-xs text-left border transition-all cursor-pointer ${
                        selectedSize.id === size.id
                          ? "bg-[#FAF8F2] border-[#B99A5B] text-[#171717] font-semibold shadow-2xs"
                          : "bg-[#FFFFFF] border-[#E8E1D4] text-[#6F6A60] hover:border-[#B99A5B]/60"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-bold text-sm text-[#171717]">{size.label}</span>
                        {size.popular && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-xs bg-[#B99A5B]/20 text-[#B99A5B] font-medium">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-[#6F6A60] mt-1 truncate">{size.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3: Number of Subjects/Faces */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-[#B99A5B] uppercase tracking-wider">
                    3. Number of Subjects / Faces
                  </label>
                  <span className="text-xs font-bold text-[#171717] bg-[#FAF8F2] px-2.5 py-1 rounded-sm border border-[#E8E1D4]">
                    {subjectCount} {subjectCount === 1 ? "Person / Pet" : "People / Subjects"}
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-[#FAF8F2] p-3 rounded-sm border border-[#E8E1D4]">
                  <User className="w-4 h-4 text-[#6F6A60]" />
                  <input
                    type="range"
                    min="1"
                    max="6"
                    value={subjectCount}
                    onChange={(e) => setSubjectCount(parseInt(e.target.value))}
                    className="w-full accent-[#B99A5B] cursor-pointer"
                  />
                  <Users className="w-4 h-4 text-[#B99A5B]" />
                </div>
              </div>

              {/* Step 4: Framing Option */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#B99A5B] uppercase tracking-wider">
                  4. Framing &amp; Display Option
                </label>
                <div className="space-y-2">
                  {FRAMING_OPTIONS.map((frame) => (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => setSelectedFrame(frame)}
                      className={`w-full p-3 rounded-sm text-xs flex items-center justify-between border transition-all cursor-pointer ${
                        selectedFrame.id === frame.id
                          ? "bg-[#FAF8F2] border-[#B99A5B] text-[#171717] shadow-2xs font-semibold"
                          : "bg-[#FFFFFF] border-[#E8E1D4] text-[#6F6A60] hover:border-[#B99A5B]/60"
                      }`}
                    >
                      <div className="text-left">
                        <p className="font-semibold text-[#171717] text-sm">{frame.name}</p>
                        <p className="text-[11px] text-[#6F6A60]">{frame.desc}</p>
                      </div>
                      <span className="font-bold text-[#B99A5B]">
                        {frame.price === 0 ? "Free" : `+₹${frame.price}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 5: Gift & Customization Add-ons */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#B99A5B] uppercase tracking-wider">
                  5. Gift &amp; Personalization Add-ons
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAddGiftPackaging(!addGiftPackaging)}
                    className={`p-3 rounded-sm text-xs text-left border flex items-center justify-between transition-all cursor-pointer ${
                      addGiftPackaging
                        ? "bg-[#FAF8F2] border-[#B99A5B] text-[#171717] font-semibold"
                        : "bg-[#FFFFFF] border-[#E8E1D4] text-[#6F6A60]"
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[#171717]">Velvet Gift Box</p>
                      <p className="text-[10px] text-[#6F6A60]">Handcrafted box</p>
                    </div>
                    <span className="font-bold text-[#B99A5B]">+₹450</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAddWaxSealCard(!addWaxSealCard)}
                    className={`p-3 rounded-sm text-xs text-left border flex items-center justify-between transition-all cursor-pointer ${
                      addWaxSealCard
                        ? "bg-[#FAF8F2] border-[#B99A5B] text-[#171717] font-semibold"
                        : "bg-[#FFFFFF] border-[#E8E1D4] text-[#6F6A60]"
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[#171717]">Wax-Sealed Message</p>
                      <p className="text-[10px] text-[#6F6A60]">Calligraphy card</p>
                    </div>
                    <span className="font-bold text-[#B99A5B]">+₹250</span>
                  </button>
                </div>
              </div>

              {/* Step 6: Reference Photo Uploader */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#B99A5B] uppercase tracking-wider">
                  6. Upload Reference Photo (Optional Preview)
                </label>
                <div className="relative border-2 border-dashed border-[#E8E1D4] hover:border-[#B99A5B] rounded-sm p-4 text-center bg-[#FAF8F2] transition-all">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                  />
                  {photoPreviewUrl ? (
                    <div className="flex items-center gap-4 text-left">
                      <img
                        src={photoPreviewUrl}
                        alt="Uploaded preview"
                        className="w-16 h-16 rounded-sm object-cover border border-[#B99A5B]"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#171717]">Reference Photo Uploaded!</p>
                        <p className="text-[10px] text-emerald-600">Ready for artist evaluation</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-6 h-6 text-[#B99A5B] mx-auto" />
                      <p className="text-xs font-medium text-[#171717]">Drag &amp; drop your photograph here or click to browse</p>
                      <p className="text-[10px] text-[#6F6A60]">Supports JPG, PNG, WEBP up to 25MB</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Live Price Summary & Checkout */}
            <div className="lg:col-span-5 p-6 bg-[#FAF8F2] flex flex-col justify-between space-y-6 text-left">
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-[#B99A5B] uppercase tracking-wider mb-3">
                    Order Cost Summary
                  </h4>
                  <div className="p-4 rounded-sm space-y-3 text-xs border border-[#E8E1D4] bg-[#FFFFFF] shadow-2xs">
                    <div className="flex justify-between">
                      <span className="text-[#6F6A60]">Medium:</span>
                      <span className="font-semibold text-[#171717]">{selectedMedium}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6F6A60]">Canvas Dimensions:</span>
                      <span className="font-semibold text-[#171717]">{selectedSize.label}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6F6A60]">Subjects ({subjectCount}):</span>
                      <span className="font-semibold text-[#171717]">
                        {subjectCount === 1 ? "1 Face" : `${subjectCount} Faces (+35% extra face)`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6F6A60]">Framing:</span>
                      <span className="font-semibold text-[#171717]">{selectedFrame.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6F6A60]">Estimated Turnaround:</span>
                      <span className="font-semibold text-emerald-700">{estimatedDays}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6F6A60]">Artist Assigned:</span>
                      <span className="font-semibold text-[#B99A5B]">{assignedArtist.name}</span>
                    </div>

                    <div className="pt-3 border-t border-[#E8E1D4] flex justify-between items-end">
                      <div>
                        <p className="text-[10px] text-[#6F6A60] uppercase tracking-wider">Estimated Total</p>
                        <p className="text-2xl font-serif font-bold text-[#B99A5B]">₹{totalPrice.toLocaleString("en-IN")}</p>
                      </div>
                      <span className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-1 rounded-xs border border-emerald-200 font-medium">
                        ✓ All Taxes Included
                      </span>
                    </div>
                  </div>
                </div>

                {/* Artist Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#171717]">Select Preferred Artist:</label>
                  <select
                    value={assignedArtist.id}
                    onChange={(e) => {
                      const found = ARTISTS.find((a) => a.id === e.target.value);
                      if (found) setAssignedArtist(found);
                    }}
                    className="w-full p-3 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B] cursor-pointer"
                  >
                    {ARTISTS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.city}) — ★{a.rating}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Special Instructions */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#171717]">Special Notes or Instructions:</label>
                  <textarea
                    rows={2}
                    placeholder="E.g., Combine two separate photos, emphasize blue saree background..."
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    className="w-full p-3 bg-[#FFFFFF] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] placeholder-[#6F6A60]/60 focus:outline-none focus:border-[#B99A5B]"
                  ></textarea>
                </div>

                {/* Trust Promises */}
                <div className="space-y-2 text-[11px] text-[#6F6A60]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#B99A5B] shrink-0" />
                    <span>Free unlimited revisions before dispatch</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#B99A5B] shrink-0" />
                    <span>Progress photo &amp; video previews sent for approval</span>
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                onClick={handleConfirmOrder}
                className="btn-editorial-primary w-full py-4 justify-center text-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Reserve Commission (₹{totalPrice.toLocaleString("en-IN")})</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
