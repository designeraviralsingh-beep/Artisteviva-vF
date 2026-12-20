"use client";
import React, { useState } from "react";
import { Search, ChevronDown, HelpCircle, ShieldCheck, Clock, RefreshCw, Truck } from "lucide-react";
import { MARKETPLACE_FAQS } from "@/data/artistsMarketplaceData";

export default function FaqPage() {
  const [search, setSearch] = useState("");
  const [openIdx, setOpenIdx] = useState(0);

  const filteredFaqs = MARKETPLACE_FAQS.filter(
    (faq) =>
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled text-[#171717] pb-24 text-left">
      {/* Header */}
      <div className="relative bg-[#FAF6EE] border-b border-[#E8E1D4] py-16 text-center overflow-hidden">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2">
            <span className="tag-mustard">HELP &amp; ATELIER MANUAL</span>
            <span className="tag-sky">FREQUENTLY ASKED</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#171717] uppercase tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-xs sm:text-sm text-[#6F6A60] font-sans max-w-lg mx-auto">
            Everything you need to know about commissioning portraits, escrow payments, custom framing, and delivery across India.
          </p>

          {/* Search bar */}
          <div className="pt-4 max-w-md mx-auto relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g. revisions, framing, delivery time)..."
              className="w-full bg-[#FFFFFF] border border-[#E8E1D4] text-[#171717] pl-10 pr-4 py-3 text-xs focus:outline-none focus:border-[#B99A5B] rounded-xl shadow-sm transition-colors"
            />
            <Search className="w-4 h-4 text-[#8C6D2B] absolute left-3.5 top-7.5" />
          </div>
        </div>
      </div>

      {/* Accordion Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-4">
        {filteredFaqs.length === 0 ? (
          <div className="text-center py-12 bg-[#FFFFFF] border border-[#E8E1D4] rounded-xl p-8">
            <HelpCircle className="w-8 h-8 text-[#8C6D2B] mx-auto mb-2 opacity-60" />
            <p className="font-serif text-lg text-[#171717]">No questions found matching &ldquo;{search}&rdquo;</p>
            <p className="text-xs text-[#6F6A60] mt-1">Try searching for keywords like &ldquo;framing&rdquo;, &ldquo;shipping&rdquo;, or &ldquo;photo&rdquo;.</p>
          </div>
        ) : (
          filteredFaqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-[#FFFFFF] border border-[#E8E1D4] rounded-xl overflow-hidden shadow-sm hover:border-[#B99A5B] transition-all"
            >
              <button
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-serif text-base sm:text-lg text-[#171717] hover:text-[#8C6D2B] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#8C6D2B] font-bold">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{faq.question}</span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#8C6D2B] transition-transform duration-200 shrink-0 ${
                    openIdx === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openIdx === idx && (
                <div className="px-5 sm:px-6 pb-6 text-xs sm:text-sm text-[#6F6A60] leading-relaxed border-t border-[#E8E1D4]/60 pt-4 font-sans bg-[#FAF8F5]">
                  {faq.answer}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
