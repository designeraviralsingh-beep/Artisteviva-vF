"use client";
import React, { useState } from "react";
import { FAQS } from "@/data/artistsData";
import { ChevronDown, Search, HelpCircle, Sparkles } from "lucide-react";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0); // expand first by default
  const [faqSearch, setFaqSearch] = useState("");

  const filteredFaqs = FAQS.filter(
    (faq) =>
      faq.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
      faq.answer.toLowerCase().includes(faqSearch.toLowerCase())
  );

  return (
    <section id="faqs" className="py-20 bg-[#0a0a0e] relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Clear Answers</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            Frequently Asked <span className="gold-gradient-text italic font-normal">Questions</span>
          </h2>
          <p className="text-neutral-400 text-sm">
            Everything you need to know about our handmade process, revisions, shipping, and artist selection.
          </p>

          {/* Search Box */}
          <div className="relative max-w-md mx-auto mt-6">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
            <input
              type="text"
              placeholder="Search questions (e.g. AI, revisions, delivery, prices)..."
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-neutral-900 border border-neutral-800 rounded-xl text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50"
            />
          </div>
        </div>

        {/* Accordion List */}
        <div className="space-y-4 text-left">
          {filteredFaqs.length === 0 ? (
            <div className="text-center py-8 text-neutral-400 text-sm">
              No questions found matching "{faqSearch}". Contact our support team for help!
            </div>
          ) : (
            filteredFaqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={index}
                  className="glass-panel rounded-2xl border border-neutral-800 overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full p-5 flex items-center justify-between text-left gap-4 hover:bg-neutral-900/50 transition-colors"
                  >
                    <span className="font-serif font-bold text-sm sm:text-base text-white flex items-center gap-3">
                      <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
                      {faq.question}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-400 shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180 bg-amber-500/10 border-amber-500/30" : ""
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-neutral-300 text-xs sm:text-sm leading-relaxed border-t border-neutral-800/60 bg-neutral-950/40 animate-in fade-in duration-200">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
