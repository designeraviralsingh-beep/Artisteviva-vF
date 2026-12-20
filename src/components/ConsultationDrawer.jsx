"use client";
import React, { useState } from "react";
import { PhoneCall, X, Send, Sparkles, MessageCircle, ShieldCheck } from "lucide-react";

export default function ConsultationDrawer({ isOpen, onClose }) {
  const [phone, setPhone] = useState("");
  const [photoNeed, setPhotoNeed] = useState("Combine multiple old photos");
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
      setPhone("");
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-sm border border-[#E8E1D4] overflow-hidden shadow-2xl text-left p-6 space-y-6 bg-[#FFFFFF]">
        <div className="flex items-center justify-between border-b border-[#E8E1D4] pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-sm bg-[#B99A5B]/20 flex items-center justify-center text-[#B99A5B] font-bold">
              <MessageCircle className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#171717]">Talk to Art Curator</h3>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-sm text-[#6F6A60] hover:text-[#171717] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="text-center py-8 space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center text-xl font-bold">
              ✓
            </div>
            <p className="text-[#171717] font-serif font-bold">Callback Requested!</p>
            <p className="text-xs text-[#6F6A60]">Our senior art advisor will call you within 15 minutes.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-[#6F6A60] leading-relaxed">
              Not sure which medium or artist suits your photograph best? Enter your phone number for a free photo evaluation and advice from our curator team.
            </p>

            <div>
              <label className="text-xs font-semibold text-[#171717] block mb-1">Phone Number</label>
              <input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] placeholder-[#6F6A60]/60 focus:outline-none focus:border-[#B99A5B]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#171717] block mb-1">What do you need help with?</label>
              <select
                value={photoNeed}
                onChange={(e) => setPhotoNeed(e.target.value)}
                className="w-full p-3 bg-[#FAF8F2] border border-[#E8E1D4] rounded-sm text-xs text-[#171717] focus:outline-none focus:border-[#B99A5B] cursor-pointer"
              >
                <option value="Combine multiple old photos">Combine multiple separate old photos</option>
                <option value="Enhance low resolution photo">Enhance blurry / low-resolution photo</option>
                <option value="Select medium for anniversary">Select best medium for anniversary gift</option>
                <option value="Custom budget advice">Custom size &amp; budget advice</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-[10px] text-[#6F6A60]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B99A5B] shrink-0" />
              <span>No spam guarantee. Free 1-on-1 photo assessment.</span>
            </div>

            <button
              type="submit"
              className="btn-editorial-primary w-full py-3.5 justify-center cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Request Free Callback</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
