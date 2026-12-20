"use client";
import React, { useState, useMemo } from "react";
import { X, Upload, Shield, Clock, Check, ArrowRight, Sparkles, User, Users } from "lucide-react";
import confetti from "canvas-confetti";
import { ARTISTS } from "@/data/mockData";
import { emitLiveSync } from "@/lib/liveSync";

export default function CommissionModal({ isOpen, onClose }) {
  const [medium, setMedium] = useState("Oil Painting");
  const [size, setSize] = useState("12\" x 16\"");
  const [subjects, setSubjects] = useState(1);
  const [frame, setFrame] = useState("Stretched Canvas");
  const [artist, setArtist] = useState("Mayank");
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [notes, setNotes] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const price = useMemo(() => {
    let base = 2500;
    if (medium.includes("Oil")) base = 3500;
    if (medium.includes("Charcoal")) base = 1800;
    if (medium.includes("Watercolor")) base = 2200;

    let multiplier = 1.35;
    if (size.includes("8x10")) multiplier = 1.0;
    if (size.includes("16x20")) multiplier = 1.75;
    if (size.includes("20x24")) multiplier = 2.2;
    if (size.includes("24x36")) multiplier = 2.9;

    let total = base * multiplier;
    if (subjects > 1) total += total * 0.35 * (subjects - 1);
    if (frame.includes("Teakwood")) total += 1450;
    if (frame.includes("Gold")) total += 1850;

    return Math.round(total);
  }, [medium, size, subjects, frame]);

  if (!isOpen) return null;

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoUploaded(true);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim()) {
      setFormError("Please enter your name and email address.");
      return;
    }
    setFormError("");

    try {
      await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: customerName.trim(),
          email: customerEmail.trim(),
          phone: customerPhone.trim(),
          inquiryType: 'Custom Artwork Commission',
          message: notes ? notes : `Commission reserved for artist ${artist} (${medium}, ${size}, ${subjects} faces, frame: ${frame}). Estimated total: ₹${price}.`,
          sourcePage: 'CommissionModal',
          metadata: {
            artist,
            medium,
            size,
            subjects,
            frame,
            estimatedPrice: price,
          },
        }),
      });
      emitLiveSync(['inquiries', 'orders']);
    } catch (err) {
      console.error('Failed to save inquiry:', err);
    }

    setConfirmed(true);
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200 text-left">
      <div className="bg-[#FFFFFF] border border-[#E8E1D4] w-full max-w-4xl rounded-sm overflow-hidden shadow-2xl my-auto flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#E8E1D4] bg-[#FAF8F2] flex items-center justify-between">
          <div>
            <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#B99A5B]">
              CUSTOM COMMISSIONS
            </span>
            <h3 className="text-xl font-serif font-bold text-[#171717]">
              Commission Custom Handmade Artwork
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#6F6A60] hover:text-[#171717] cursor-pointer">
            <X className="w-6 h-6" />
          </button>
        </div>

        {confirmed ? (
          <div className="p-10 text-center space-y-6 my-auto">
            <div className="w-16 h-16 rounded-full bg-[#B99A5B]/20 border border-[#B99A5B] text-[#B99A5B] mx-auto flex items-center justify-center">
              <Check className="w-8 h-8" />
            </div>
            <h4 className="text-3xl font-serif font-bold text-[#171717]">
              Commission Reserved!
            </h4>
            <p className="text-xs text-[#6F6A60] max-w-md mx-auto leading-relaxed">
              Your custom artwork details have been assigned to artist <strong className="text-[#B99A5B]">{artist}</strong>. Our art curator will contact you via phone or email for final photo approval.
            </p>

            <div className="p-4 bg-[#FAF8F2] border border-[#E8E1D4] max-w-md mx-auto text-xs text-[#6F6A60] space-y-1.5 text-left shadow-2xs">
              <div className="flex justify-between">
                <span>Medium:</span>
                <span className="font-semibold text-[#171717]">{medium}</span>
              </div>
              <div className="flex justify-between">
                <span>Canvas Size:</span>
                <span className="font-semibold text-[#171717]">{size}</span>
              </div>
              <div className="flex justify-between border-t border-[#E8E1D4] pt-2">
                <span>Estimated Total:</span>
                <span className="font-bold text-[#B99A5B] text-sm">₹ {price.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button onClick={onClose} className="btn-editorial-primary px-8 text-xs cursor-pointer">
                BACK TO GALLERY
              </button>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 flex-1 overflow-y-auto">
            {/* Form Column (7 cols) */}
            <div className="lg:col-span-7 p-6 space-y-5 border-r border-[#E8E1D4] bg-[#FFFFFF]">
              {/* Medium */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#B99A5B] uppercase tracking-wider block">
                  1. Select Art Medium
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {["Oil Painting", "Charcoal & Graphite", "Acrylic Canvas", "Watercolor", "Prick Art", "Supari Art"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMedium(m)}
                      className={`p-2.5 rounded-sm border text-left transition-colors cursor-pointer ${
                        medium === m
                          ? "bg-[#FAF8F2] border-[#B99A5B] text-[#171717] shadow-2xs"
                          : "bg-[#FFFFFF] border-[#E8E1D4] text-[#6F6A60] hover:border-[#B99A5B]/60"
                      }`}
                    >
                      <p className="font-serif font-bold text-xs">{m}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Size */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#B99A5B] uppercase tracking-wider block">
                  2. Select Canvas Dimensions
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {["8\" x 10\"", "12\" x 16\"", "16\" x 20\"", "20\" x 24\"", "24\" x 36\""].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`p-2.5 rounded-sm border text-left transition-colors cursor-pointer ${
                        size === s
                          ? "bg-[#FAF8F2] border-[#B99A5B] text-[#171717] shadow-2xs"
                          : "bg-[#FFFFFF] border-[#E8E1D4] text-[#6F6A60] hover:border-[#B99A5B]/60"
                      }`}
                    >
                      <p className="font-serif font-bold text-xs">{s}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Subjects */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-[#B99A5B] uppercase tracking-wider">
                    3. Number of Subjects / Faces
                  </label>
                  <span className="font-bold text-[#171717] bg-[#FAF8F2] px-2 py-0.5 border border-[#E8E1D4] rounded-xs">
                    {subjects} {subjects === 1 ? "Person / Pet" : "People / Subjects"}
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-[#FAF8F2] p-3 border border-[#E8E1D4] rounded-sm">
                  <User className="w-4 h-4 text-[#6F6A60]" />
                  <input
                    type="range"
                    min="1"
                    max="6"
                    value={subjects}
                    onChange={(e) => setSubjects(parseInt(e.target.value))}
                    className="w-full accent-[#B99A5B] cursor-pointer"
                  />
                  <Users className="w-4 h-4 text-[#B99A5B]" />
                </div>
              </div>

              {/* Photo Upload */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#B99A5B] uppercase tracking-wider block">
                  4. Upload Reference Photo
                </label>
                <div className="relative border border-dashed border-[#E8E1D4] hover:border-[#B99A5B] rounded-sm p-4 text-center bg-[#FAF8F2] transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {photoPreview ? (
                    <div className="flex items-center gap-3 text-left">
                      <img src={photoPreview} alt="Preview" className="w-12 h-12 object-cover rounded-sm border border-[#B99A5B]" />
                      <div>
                        <p className="text-xs font-semibold text-[#171717]">Photo Uploaded!</p>
                        <p className="text-[10px] text-[#B99A5B]">Ready for artist review</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-5 h-5 text-[#B99A5B] mx-auto" />
                      <p className="text-xs text-[#6F6A60]">Click to upload reference image</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Price Summary & Checkout Column (5 cols) */}
            <div className="lg:col-span-5 p-6 bg-[#FAF8F2] flex flex-col justify-between space-y-6">
              <div className="space-y-5 text-xs text-[#6F6A60]">
                <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B99A5B]">
                  Commission Summary
                </h4>

                <div className="p-4 bg-[#FFFFFF] border border-[#E8E1D4] space-y-2 rounded-sm shadow-2xs">
                  <div className="flex justify-between">
                    <span>Medium:</span>
                    <span className="font-semibold text-[#171717]">{medium}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dimensions:</span>
                    <span className="font-semibold text-[#171717]">{size}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Subjects:</span>
                    <span className="font-semibold text-[#171717]">{subjects}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E8E1D4] pt-2 text-sm font-bold text-[#B99A5B]">
                    <span>Estimated Cost:</span>
                    <span>₹ {price.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#171717]">Select Preferred Artist:</label>
                  <select
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    className="w-full p-2.5 bg-[#FFFFFF] border border-[#E8E1D4] text-xs text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B] cursor-pointer"
                  >
                    {ARTISTS.map((a) => (
                      <option key={a.id} value={a.name}>
                        {a.name} — {a.specialty}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#171717]">Notes for Artist:</label>
                  <textarea
                    rows={2}
                    placeholder="Describe special background preferences..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-2.5 bg-[#FFFFFF] border border-[#E8E1D4] text-xs text-[#171717] placeholder-[#6F6A60]/60 rounded-sm focus:outline-none focus:border-[#B99A5B]"
                  ></textarea>
                </div>

                {/* Customer Contact Details */}
                <div className="space-y-2 pt-2 border-t border-[#E8E1D4]">
                  <label className="block text-[11px] font-semibold text-[#B99A5B] uppercase tracking-wider">
                    Your Contact Information *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name *"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full p-2 bg-[#FFFFFF] border border-[#E8E1D4] text-xs text-[#171717] placeholder-[#6F6A60]/60 rounded-sm focus:outline-none focus:border-[#B99A5B]"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address *"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full p-2 bg-[#FFFFFF] border border-[#E8E1D4] text-xs text-[#171717] placeholder-[#6F6A60]/60 rounded-sm focus:outline-none focus:border-[#B99A5B]"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number (Optional)"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full p-2 bg-[#FFFFFF] border border-[#E8E1D4] text-xs text-[#171717] placeholder-[#6F6A60]/60 rounded-sm focus:outline-none focus:border-[#B99A5B]"
                  />
                  {formError && (
                    <p className="text-[11px] text-red-600">{formError}</p>
                  )}
                </div>
              </div>

              <button
                onClick={handleConfirm}
                className="btn-editorial-primary w-full py-3.5 justify-center cursor-pointer"
              >
                <span>RESERVE COMMISSION (₹ {price.toLocaleString("en-IN")})</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
