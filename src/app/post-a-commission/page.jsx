"use client";
import { useRouter } from 'next/navigation';
import React, { useState } from "react";

import { PORTRAIT_TYPES, ART_MEDIUMS, BUDGET_TIERS } from "@/data/artistsMarketplaceData";
import { ArrowLeft, ArrowRight, Upload, X, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
// Post Commission


export default function PostCommissionPage({ onAddCommissionRequest, showToast }) {
  const navigate = useRouter();

  const [projectType, setProjectType] = useState("Custom Portrait");
  const [description, setDescription] = useState("");
  const [preferredMedium, setPreferredMedium] = useState("Oil Paint");
  const [budget, setBudget] = useState("₹5,000–₹10,000");
  const [deadline, setDeadline] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [refId, setRefId] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const generatedId = "AV-MATCH-" + Math.floor(1000 + Math.random() * 9000);
    setRefId(generatedId);

    const newReq = {
      id: Date.now(),
      refNumber: generatedId,
      dateSubmitted: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }),
      artistName: "Artiste Viva Curator Match",
      artistAvatar: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=400&q=80",
      projectType,
      medium: preferredMedium,
      size: "16\" x 20\" (Custom)",
      budget,
      city,
      status: "Artist reviewing",
      statusStep: 2,
      references: [],
      contact: { fullName: name, email, phone, contactMethod: "Phone/Email" },
      details: description || "General open commission brief submitted to marketplace",
    };

    if (onAddCommissionRequest) onAddCommissionRequest(newReq);

    // Persist as inquiry in database
    try {
      await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          inquiryType: 'Open Commission Brief',
          message: description || `Open commission brief: ${projectType} in ${preferredMedium}. Budget: ${budget}, City: ${city}.`,
          sourcePage: '/post-a-commission',
          metadata: {
            refNumber: generatedId,
            projectType,
            preferredMedium,
            budget,
            city,
            deadline,
          },
        }),
      });
    } catch (err) {
      console.error('Failed to save inquiry:', err);
    }

    setSubmitted(true);
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    if (showToast) showToast("General commission brief posted!", "success");
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled text-[#171717] py-16 px-4 sm:px-6 lg:px-8 text-left">
      <div className="max-w-3xl mx-auto space-y-8 relative">
        <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-4">
          <button onClick={() => navigate.back()} className="text-xs text-[#6F6A60] hover:text-[#171717] flex items-center gap-1.5 transition-colors cursor-pointer font-mono">
            <ArrowLeft className="w-4 h-4" /> Back to Artists
          </button>
          <div className="inline-flex items-center gap-2">
            <span className="tag-mustard">BRIEF CONCIERGE</span>
            <span className="tag-mint">OPEN CALL</span>
          </div>
        </div>

        {submitted ? (
          <div className="relative">
            <div className="washi-tape-strip -top-3 left-1/2 -translate-x-1/2 rotate-1 z-20"></div>
            <div className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-xl shadow-md p-8 sm:p-12 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-[#EBF5EE] border border-[#2D6A4F] text-[#2D6A4F] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-serif text-[#171717] uppercase tracking-tight">
                  Commission Brief Posted!
                </h2>
                <p className="text-xs sm:text-sm text-[#6F6A60] max-w-md mx-auto leading-relaxed font-sans">
                  Your open brief has been broadcast to verified Indian portrait artists matching your budget and style. Interested artists will respond with portfolio proposals shortly.
                </p>
              </div>

              <div className="p-4 bg-[#FAF8F5] border border-[#E8E1D4] max-w-md mx-auto text-xs text-[#6F6A60] space-y-2 text-left rounded-lg font-mono">
                <div className="flex justify-between">
                  <span>Brief Reference ID:</span>
                  <span className="font-bold text-[#8C6D2B]">{refId}</span>
                </div>
                <div className="flex justify-between">
                  <span>Medium &amp; Budget:</span>
                  <span className="font-semibold text-[#171717]">{preferredMedium} • {budget}</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-4">
                <button onClick={() => navigate.push("/dashboard")} className="px-6 py-3 bg-[#B99A5B] text-[#171717] font-bold text-xs uppercase tracking-widest hover:bg-[#A8894A] transition-colors rounded-lg shadow-sm cursor-pointer">
                  View My Dashboard →
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative">
            <div className="washi-tape-strip -top-3 left-10 rotate-[-1deg] z-20"></div>
            <form onSubmit={handleSubmit} className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-xl shadow-md p-6 sm:p-10 space-y-6">
              <div>
                <span className="tag-mustard">ARTIST MATCHING SERVICE</span>
                <h1 className="text-3xl font-serif font-normal text-[#171717] mt-2 uppercase tracking-tight">Post a Commission Brief</h1>
                <p className="text-xs text-[#6F6A60] mt-1 font-sans">Not sure which artist to pick? Describe your vision and let Artiste Viva curate 3 matching painters for your approval.</p>
              </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[#6F6A60] font-semibold uppercase tracking-wider mb-1">Commission Category</label>
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                >
                  {PORTRAIT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#6F6A60] font-semibold uppercase tracking-wider mb-1">Brief Description</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe your vision, subject, color choices, and mood..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                ></textarea>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#6F6A60] font-semibold uppercase tracking-wider mb-1">Preferred Medium</label>
                  <select
                    value={preferredMedium}
                    onChange={(e) => setPreferredMedium(e.target.value)}
                    className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                  >
                    {ART_MEDIUMS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#6F6A60] font-semibold uppercase tracking-wider mb-1">Budget Tier</label>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                  >
                    {BUDGET_TIERS.map((tier) => (
                      <option key={tier.id} value={tier.label}>{tier.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#6F6A60] font-semibold uppercase tracking-wider mb-1">Target Completion Date</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                  />
                </div>

                <div>
                  <label className="block text-[#6F6A60] font-semibold uppercase tracking-wider mb-1">Delivery City</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., Mumbai, Delhi"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                  />
                </div>
              </div>

              <div className="border-t border-[#E8E1D4] pt-4 space-y-3">
                <p className="text-xs font-semibold text-[#B99A5B]">Contact Information</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#6F6A60] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g., Anish Verma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6F6A60] mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="anish@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] text-[#171717] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button type="submit" className="w-full py-4 bg-[#B99A5B] text-[#171717] font-bold text-xs uppercase tracking-widest hover:bg-[#A8894A] transition-colors rounded-lg flex items-center justify-center gap-2 shadow-sm cursor-pointer">
              <span>Submit Brief for Artist Matching</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
          </div>
        )}
      </div>
    </div>
  );
}
