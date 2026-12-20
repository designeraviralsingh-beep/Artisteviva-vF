"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Send, CheckCircle, Sparkles, UserCheck, ExternalLink, AlertCircle } from "lucide-react";
import { useContactSettings } from "@/hooks/useContactSettings";
import { emitLiveSync } from "@/lib/liveSync";

export default function ContactPage() {
  const { settings } = useContactSettings();

  const [activeTab, setActiveTab] = useState("support");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    website_hp: "", // Honeypot
  });
  const [submittedData, setSubmittedData] = useState(null);

  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingPhoto(true);
    try {
      for (const file of files) {
        try {
          const data = new FormData();
          data.append("file", file);
          const res = await fetch("/api/inquiries/upload", { method: "POST", body: data });
          const json = await res.json();
          if (res.ok && json.url) {
            setUploadedPhotos((prev) => [...prev, json.url]);
            continue;
          }
        } catch {}
        // Fallback to base64
        const dataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => resolve("");
          reader.readAsDataURL(file);
        });
        if (dataUrl) {
          setUploadedPhotos((prev) => [...prev, dataUrl]);
        }
      }
    } finally {
      setUploadingPhoto(false);
    }
  };

  const removePhoto = (index) => {
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      inquiryType: activeTab === "support" ? "Customer Support" : "Artist Inquiry",
      message: form.message,
    };

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          sourcePage: "/contact",
          website_hp: form.website_hp,
          metadata: {
            attachments: uploadedPhotos,
            photos: uploadedPhotos,
            inquiryCategory: activeTab === "support" ? "Customer Support" : "Artist Inquiry",
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit message");
      }

      setSubmittedData({ ...payload, ticketId: data.id ? `#${data.id}` : "" });
      setSubmitted(true);
      emitLiveSync(["inquiries"]);
    } catch (err) {
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled text-[#171717] pb-24 text-left">
      {/* Header Banner */}
      <div className="relative bg-[#FAF6EE] border-b border-[#E8E1D4] py-16 text-center overflow-hidden">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 relative z-10">
          <div className="w-14 h-14 rounded-full bg-[#FACC15] text-[#121110] flex items-center justify-center text-3xl font-bold mx-auto mb-2 shadow-sm border border-black/10 select-none">
            ☺
          </div>
          <div className="inline-flex items-center gap-2">
            <span className="tag-mustard">LET&apos;S TALK // SUPPORT DESK</span>
            <span className="tag-mint">PAN-INDIA ATELIER</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#171717] uppercase tracking-tight">
            Get in Touch With Curators
          </h1>
          <p className="text-xs sm:text-sm text-[#6F6A60] font-sans max-w-xl mx-auto">
            Got a custom portrait inquiry, framing question, or looking to collaborate? Send a message to our curator desk.
          </p>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-10">
        {/* Quick Contact Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {/* Card 1: Email */}
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-lg space-y-2 shadow-sm hover:border-[#B99A5B] transition-all">
            <div className="flex items-center justify-between">
              <span className="tag-lavender">EMAIL DESK</span>
              <Mail className="w-4 h-4 text-[#B99A5B]" />
            </div>
            <p className="text-sm font-serif text-[#171717] break-all pt-1">{settings.contactEmail}</p>
            <p className="text-[11px] text-[#6F6A60]">Replies typically within 12–24 business hours</p>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="text-xs text-[#8C6D2B] hover:underline inline-flex items-center gap-1 font-semibold pt-1"
            >
              <span>Send Direct Email</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Card 2: Phone */}
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-lg space-y-2 shadow-sm hover:border-[#B99A5B] transition-all">
            <div className="flex items-center justify-between">
              <span className="tag-mustard">WHATSAPP &amp; CALL</span>
              <Phone className="w-4 h-4 text-[#B99A5B]" />
            </div>
            <p className="text-sm font-serif text-[#171717] pt-1">{settings.whatsappNumber || '+91 98765 43210'}</p>
            <p className="text-[11px] text-[#6F6A60]">Direct consultation with art curator</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={settings.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#15803D] hover:underline inline-flex items-center gap-1 font-bold"
              >
                <span>Chat on WhatsApp</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-[#E8E1D4]">|</span>
              <a
                href={`tel:${(settings.whatsappNumber || '+919876543210').replace(/[^\d+]/g, '')}`}
                className="text-xs text-[#8C6D2B] hover:underline inline-flex items-center gap-1 font-semibold"
              >
                <span>Connect on Call</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Card 3: Studio & Location */}
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-5 rounded-lg space-y-2 shadow-sm hover:border-[#B99A5B] transition-all">
            <div className="flex items-center justify-between">
              <span className="tag-mint">STUDIO NETWORK</span>
              <MapPin className="w-4 h-4 text-[#B99A5B]" />
            </div>
            <p className="text-sm font-serif text-[#171717] pt-1">Pan-India Independent Artisans</p>
            <p className="text-[11px] text-[#6F6A60]">Insured shipping across India &amp; Worldwide</p>
            <Link
              href="/commissions/portrait-artists"
              className="text-xs text-[#8C6D2B] hover:underline inline-flex items-center gap-1 font-semibold pt-1"
            >
              <span>Explore Artist Roster</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Toggle Tabs */}
        <div className="flex justify-center border-b border-[#E8E1D4] gap-6 text-xs uppercase tracking-wider font-mono">
          <button
            onClick={() => {
              setActiveTab("support");
              setSubmitted(false);
              setErrorMsg("");
            }}
            className={`py-3 transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === "support"
                ? "border-[#B99A5B] text-[#171717] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <Mail className="w-4 h-4 text-[#B99A5B]" /> Customer Support
          </button>
          <button
            onClick={() => {
              setActiveTab("artist");
              setSubmitted(false);
              setErrorMsg("");
            }}
            className={`py-3 transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === "artist"
                ? "border-[#B99A5B] text-[#171717] font-bold"
                : "border-transparent text-[#6F6A60] hover:text-[#171717]"
            }`}
          >
            <UserCheck className="w-4 h-4 text-[#B99A5B]" /> Artist Onboarding Desk
          </button>
        </div>

        {/* Form Container with washi tape strip */}
        <div className="relative">
          <div className="washi-tape-strip -top-3 left-12 rotate-[-1deg] z-20"></div>
          <div className="bg-[#FFFFFF] border border-[#E8E1D4] p-8 md:p-10 rounded-xl shadow-md">
            {submitted ? (
              <div className="text-center py-12 space-y-5">
                <CheckCircle className="w-12 h-12 text-[#2D6A4F] mx-auto" />
                <h3 className="font-serif text-3xl text-[#171717]">
                  Thank you for reaching out!
                </h3>
                <p className="text-xs md:text-sm text-[#6F6A60] max-w-md mx-auto leading-relaxed">
                  Your message has been captured in our system. Our customer support team will review your message and reply via email or phone within 12–24 business hours.
                </p>

                {submittedData && (
                  <div className="p-4 bg-[#FAF8F5] border border-[#E8E1D4] max-w-md mx-auto rounded-lg text-left text-xs space-y-1.5 text-[#6F6A60] font-mono">
                    {submittedData.ticketId && (
                      <div><strong className="text-[#171717]">Support Ticket ID:</strong> <span className="text-[#B99A5B] font-bold">{submittedData.ticketId}</span></div>
                    )}
                    <div><strong className="text-[#171717]">Name:</strong> {submittedData.name}</div>
                    <div><strong className="text-[#171717]">Email:</strong> {submittedData.email}</div>
                    {submittedData.phone && <div><strong className="text-[#171717]">Phone:</strong> {submittedData.phone}</div>}
                    <div className="pt-2 border-t border-[#E8E1D4] text-[#171717]/90 italic">{submittedData.message}</div>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setSubmittedData(null);
                      setForm({ name: "", email: "", phone: "", message: "", website_hp: "" });
                    }}
                    className="px-6 py-3 bg-[#FAF8F5] border border-[#E8E1D4] hover:border-[#B99A5B] text-[#171717] text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 text-xs">
                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label>Do not fill this</label>
                  <input
                    type="text"
                    name="website_hp"
                    value={form.website_hp}
                    onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 bg-red-50 border border-red-300 rounded-lg text-xs text-red-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[#6F6A60] mb-1.5 uppercase font-mono tracking-wider font-semibold">
                      Your Full Name <span className="text-[#B99A5B]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Vikram Sharma"
                      className="w-full bg-[#FAF8F5] border border-[#E8E1D4] text-[#171717] px-4 py-3 focus:outline-none focus:border-[#B99A5B] rounded-lg transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6F6A60] mb-1.5 uppercase font-mono tracking-wider font-semibold">
                      Email Address <span className="text-[#B99A5B]">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                      className="w-full bg-[#FAF8F5] border border-[#E8E1D4] text-[#171717] px-4 py-3 focus:outline-none focus:border-[#B99A5B] rounded-lg transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#6F6A60] mb-1.5 uppercase font-mono tracking-wider font-semibold">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full bg-[#FAF8F5] border border-[#E8E1D4] text-[#171717] px-4 py-3 focus:outline-none focus:border-[#B99A5B] rounded-lg transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[#6F6A60] mb-1.5 uppercase font-mono tracking-wider font-semibold">
                    {activeTab === "support"
                      ? "How can we assist you?"
                      : "Tell us about your art or inquiry details"} <span className="text-[#B99A5B]">*</span>
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={
                      activeTab === "support"
                        ? "Describe your question regarding art commissions, delivery, or custom framing..."
                        : "Are you an artist looking to showcase your work, or do you have a curatorial question?"
                    }
                    className="w-full bg-[#FAF8F5] border border-[#E8E1D4] text-[#171717] px-4 py-3 focus:outline-none focus:border-[#B99A5B] rounded-lg transition-colors"
                  />
                </div>

                {/* Option to Upload Photos (Customer Support & Artist Inquiries) */}
                <div className="space-y-2">
                  <label className="block text-[#6F6A60] uppercase font-mono tracking-wider font-semibold text-[11px]">
                    {activeTab === "support"
                      ? "Attach Reference Photos or Documents (Optional)"
                      : "Attach Artwork Samples or Reference Photos (Optional)"}
                  </label>
                  
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 bg-[#FAF8F5] border border-[#E8E1D4] hover:border-[#B99A5B] text-[#171717] rounded-lg transition-colors font-mono text-xs font-semibold">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="hidden"
                        disabled={uploadingPhoto}
                      />
                      <Sparkles className="w-4 h-4 text-[#B99A5B]" />
                      <span>{uploadingPhoto ? "Uploading..." : "Upload Photos"}</span>
                    </label>
                    <span className="text-[11px] text-[#6F6A60]">PNG, JPG, WEBP up to 10MB each</span>
                  </div>

                  {uploadedPhotos.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {uploadedPhotos.map((photoUrl, idx) => (
                        <div key={idx} className="relative group w-16 h-16 rounded-md overflow-hidden border border-[#E8E1D4] bg-white shadow-2xs">
                          <img src={photoUrl} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removePhoto(idx)}
                            className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Remove photo"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {activeTab === "artist" && (
                  <div className="p-4 bg-[#FAF6EE] border border-[#E8E1D4] rounded-lg text-xs text-[#6F6A60] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span>Looking to submit a complete portfolio for verification and gallery listing?</span>
                    <Link
                      href="/want-to-join"
                      className="text-[#8C6D2B] hover:underline font-bold uppercase tracking-wider inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Full Artist Application</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-8 py-3.5 bg-[#B99A5B] text-[#171717] font-bold text-xs uppercase tracking-widest hover:bg-[#A8894A] transition-colors rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#171717] border-t-transparent rounded-full animate-spin" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>{activeTab === "support" ? "Send Support Message" : "Submit Artist Inquiry"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
