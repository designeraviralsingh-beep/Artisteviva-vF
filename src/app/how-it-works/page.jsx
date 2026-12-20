"use client";
import React, { useRef, useState } from "react";
import Link from 'next/link';
import { Sparkles, ShieldCheck, Heart, ArrowRight, CheckCircle2, UserCheck, FileUp, CreditCard, Palette, Truck, ShoppingBag, Search, SlidersHorizontal, PackageCheck } from "lucide-react";

export default function HowItWorksPage() {
  const [activeTab, setActiveTab] = useState("commission"); // 'commission' | 'shop' | 'proposal' | 'similar_piece'
  const stepsRef = useRef(null);

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setTimeout(() => {
      stepsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  };

  const commissionSteps = [
    {
      num: "01",
      tag: "tag-mustard",
      tagLabel: "CURATION",
      title: "Choose an Artist & Style",
      description: "Browse verified independent artists across Oil, Acrylic, Charcoal, Watercolor, and Pencil. Compare their signature styles, portfolios, and turnaround times.",
      icon: UserCheck
    },
    {
      num: "02",
      tag: "tag-sky",
      tagLabel: "REFERENCE",
      title: "Submit Your Photo & Instructions",
      description: "Upload your favorite photograph (individual, couple, family, or pet). Specify preferred canvas size, number of faces, framing, and special notes.",
      icon: FileUp
    },
    {
      num: "03",
      tag: "tag-mint",
      tagLabel: "PROTECTION",
      title: "Artist Confirmation & Protected Payment",
      description: "Your chosen artist reviews your reference photo and accepts the commission. Payment is held securely in escrow by Artiste Viva until you approve the artwork.",
      icon: CreditCard
    },
    {
      num: "04",
      tag: "tag-coral",
      tagLabel: "CREATION",
      title: "Handcrafted Creation & Preview Approval",
      description: "The artist hand-paints your piece stroke by stroke. You receive high-resolution progress photos for review with free revisions until you are 100% satisfied.",
      icon: Palette
    },
    {
      num: "05",
      tag: "tag-lavender",
      tagLabel: "LOGISTICS",
      title: "Insured Doorstep Delivery",
      description: "Your approved canvas is safely framed or rolled, securely packaged in archival protective layers, and shipped directly to your doorstep across India.",
      icon: Truck
    }
  ];

  const shopSteps = [
    {
      num: "01",
      tag: "tag-mustard",
      tagLabel: "DISCOVERY",
      title: "Browse & Filter Ready Artworks",
      description: "Explore our curated permanent collection. Filter by artistic category (Pebble Art, Supari Art, Quilled Art, Oil Paintings, Sculptures, Décor) and price range.",
      icon: SlidersHorizontal
    },
    {
      num: "02",
      tag: "tag-sky",
      tagLabel: "PROVENANCE",
      title: "Explore Product & Artisan Details",
      description: "Examine detailed specifications, exact dimensions, materials used, master artisan background, multiple high-res photos, and verified collector reviews.",
      icon: Search
    },
    {
      num: "03",
      tag: "tag-mint",
      tagLabel: "ACQUISITION",
      title: "Add to Bag & Review Selection",
      description: "Select your desired original piece and add it to your shopping bag. Review your items and check insured delivery estimates.",
      icon: ShoppingBag
    },
    {
      num: "04",
      tag: "tag-coral",
      tagLabel: "DISPATCH INFO",
      title: "Enter Delivery & Contact Details",
      description: "Provide your shipping address, phone number, and contact email for dispatch notifications and courier updates.",
      icon: FileUp
    },
    {
      num: "05",
      tag: "tag-lavender",
      tagLabel: "GATEWAY",
      title: "Secure Payment",
      description: "Pay securely via UPI, credit/debit cards, or netbanking through our encrypted payment gateway. Your payment is protected until safe arrival.",
      icon: CreditCard
    },
    {
      num: "06",
      tag: "tag-mustard",
      tagLabel: "TRANSIT",
      title: "Order Confirmation & Transit Tracking",
      description: "Receive instant email order confirmation, followed by dispatch updates and a live courier tracking number so you can follow your artwork every step of the journey.",
      icon: PackageCheck
    }
  ];

  const proposalSteps = [
    {
      num: "01",
      tag: "tag-mustard",
      tagLabel: "BRIEF",
      title: "Share Your Project & Budget (Min. ₹5,000)",
      description: "Open Get Proposal (Let Us Find Your Artist), describe your custom concept (A2 size or larger, minimum ₹5,000 budget), upload Project Images, and set your required completion date.",
      icon: FileUp
    },
    {
      num: "02",
      tag: "tag-sky",
      tagLabel: "CURATION",
      title: "We Match Vetted Studio Artists",
      description: "Artiste Viva reviews your requirements and reaches out to verified artists who specialize in your chosen medium, scale, and artistic vision.",
      icon: UserCheck
    },
    {
      num: "03",
      tag: "tag-mint",
      tagLabel: "PROPOSALS",
      title: "Compare Proposals & Turnaround Times",
      description: "Interested artists submit tailored proposals inside your Customer Dashboard with exact pricing, estimated artwork completion time, and portfolio credentials.",
      icon: Sparkles
    },
    {
      num: "04",
      tag: "tag-coral",
      tagLabel: "CREATION",
      title: "Select an Artist, Pay & Track Milestones",
      description: "Accept the best proposal, complete protected payment, track artist-communicated completion time and live WIP progress updates with free revisions until approval.",
      icon: Palette
    },
    {
      num: "05",
      tag: "tag-lavender",
      tagLabel: "DELIVERY",
      title: "Insured Doorstep Delivery",
      description: "Once you approve the finished piece, it is safely packed, shipped with live courier tracking, and covered under our satisfaction guarantee.",
      icon: Truck
    }
  ];

  const similarPieceSteps = [
    {
      num: "01",
      tag: "tag-mustard",
      tagLabel: "INSPIRATION",
      title: "Pick an Artwork You Love in Shop",
      description: "Found an original piece that is sold out or want a personalized recreation in a different size or style? Click 'Request Similar Piece' on that artwork page.",
      icon: Search
    },
    {
      num: "02",
      tag: "tag-sky",
      tagLabel: "REVIEW",
      title: "Submit Request & Studio Approval",
      description: "Share your preferred dimensions, notes, and reference photo. Our studio verifies artist availability and approves your Similar Piece request with confirmed pricing and estimated completion time.",
      icon: UserCheck
    },
    {
      num: "03",
      tag: "tag-mint",
      tagLabel: "PAYMENT",
      title: "Complete Payment in Dashboard",
      description: "Once approved, your request moves to Payment inside your Customer Dashboard. Pay securely online so your assigned artist can begin creating your custom recreation.",
      icon: CreditCard
    },
    {
      num: "04",
      tag: "tag-coral",
      tagLabel: "MILESTONES",
      title: "Live Progress Previews & Completion Timeline",
      description: "Track every milestone in your Customer Dashboard, compare Reference vs. Progress previews, review the artist's communicated completion time, and report any issue if needed.",
      icon: Palette
    },
    {
      num: "05",
      tag: "tag-lavender",
      tagLabel: "DELIVERY",
      title: "Out for Delivery, Completed & Review",
      description: "Follow courier tracking when your piece is Out for Delivery. Once delivered and Completed, leave a verified review for the artwork and artist.",
      icon: PackageCheck
    }
  ];

  const currentSteps =
    activeTab === "commission"
      ? commissionSteps
      : activeTab === "shop"
      ? shopSteps
      : activeTab === "proposal"
      ? proposalSteps
      : similarPieceSteps;

  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled text-[#171717] pb-24 text-left">
      {/* Hero Header */}
      <div className="bg-[#FAF6EE] border-b border-[#E8E1D4] pt-20 sm:pt-28 pb-12 sm:pb-16 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2">
            <span className="tag-mustard">STUDIO WORKFLOWS</span>
            <span className="tag-mint">TRANSPARENT &amp; ESCROW PROTECTED</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#171717] tracking-tight uppercase">
            How Artiste Viva Works
          </h1>
          <p className="text-sm sm:text-base text-[#6F6A60] leading-relaxed max-w-2xl mx-auto font-sans">
            Whether commissioning a custom heirloom portrait or acquiring an authentic ready-to-ship gallery original, our two-way escrow process guarantees transparency from start to finish.
          </p>

          {/* Journey Toggle Tabs */}
          <div className="pt-6 flex justify-center">
            <div className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-xl bg-[#FFFFFF] border border-[#E8E1D4] shadow-sm">
              <button
                onClick={() => handleSelectTab("commission")}
                className={`px-4 sm:px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  activeTab === "commission"
                    ? "bg-[#FACC15] text-[#121110] shadow-sm font-bold border border-[#EAB308]"
                    : "text-[#6F6A60] hover:text-[#171717]"
                }`}
              >
                1. Custom Portrait Commissions
              </button>
              <button
                onClick={() => handleSelectTab("shop")}
                className={`px-4 sm:px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  activeTab === "shop"
                    ? "bg-[#FACC15] text-[#121110] shadow-sm font-bold border border-[#EAB308]"
                    : "text-[#6F6A60] hover:text-[#171717]"
                }`}
              >
                2. Ready-to-Ship Shop Artworks
              </button>
              <button
                onClick={() => handleSelectTab("proposal")}
                className={`px-4 sm:px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  activeTab === "proposal"
                    ? "bg-[#FACC15] text-[#121110] shadow-sm font-bold border border-[#EAB308]"
                    : "text-[#6F6A60] hover:text-[#171717]"
                }`}
              >
                3. Get Proposal
              </button>
              <button
                onClick={() => handleSelectTab("similar_piece")}
                className={`px-4 sm:px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                  activeTab === "similar_piece"
                    ? "bg-[#FACC15] text-[#121110] shadow-sm font-bold border border-[#EAB308]"
                    : "text-[#6F6A60] hover:text-[#171717]"
                }`}
              >
                4. Similar Piece
              </button>
            </div>
          </div>

          {/* Reference-Inspired Metric Sticky Cards */}
          <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div className="sticky-note-yellow p-4 rounded-lg rotate-[-1deg] text-center shadow-sm">
              <div className="font-mono text-2xl sm:text-3xl font-black text-[#713F12]">100%</div>
              <div className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#854D0E] mt-0.5">Handmade Guarantee</div>
            </div>
            <div className="sticky-note-sky p-4 rounded-lg rotate-[0.5deg] text-center shadow-sm">
              <div className="font-mono text-2xl sm:text-3xl font-black text-[#0C4A6E]">₹0</div>
              <div className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#075985] mt-0.5">Upfront Fee for Brief</div>
            </div>
            <div className="sticky-note-mint p-4 rounded-lg rotate-[-0.5deg] text-center shadow-sm">
              <div className="font-mono text-2xl sm:text-3xl font-black text-[#14532D]">FREE</div>
              <div className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#166534] mt-0.5">Draft Stage Revisions</div>
            </div>
          </div>
        </div>
      </div>

      {/* Step by Step Breakdown */}
      <div id="workflow-steps-start" ref={stepsRef} className="max-w-4xl mx-auto px-4 sm:px-10 pt-12 sm:pt-16 space-y-6 scroll-mt-20">
        <div className="text-center sm:text-left mb-6">
          <span className="tag-coral font-mono">
            {activeTab === "commission"
              ? "COMMISSION BLUEPRINT"
              : activeTab === "shop"
              ? "SHOP LOGISTICS BLUEPRINT"
              : activeTab === "proposal"
              ? "GET PROPOSAL BLUEPRINT"
              : "SIMILAR PIECE BLUEPRINT"}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#171717] mt-2 font-normal">
            {activeTab === "commission"
              ? "From Reference Photo to Heirloom Canvas"
              : activeTab === "shop"
              ? "From Catalog Discovery to Insured Doorstep Delivery"
              : activeTab === "proposal"
              ? "Let Us Match You with the Ideal Studio Artist (Min. ₹5,000)"
              : "Commission a Personalized Recreation of Any Shop Piece"}
          </h2>
        </div>

        {currentSteps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="bg-[#FFFFFF] border border-[#E8E1D4] p-6 sm:p-8 rounded-xl flex flex-col sm:flex-row items-start gap-5 sm:gap-6 hover:border-[#B99A5B] transition-all shadow-sm"
            >
              <div className="w-14 h-14 rounded-lg bg-[#FAF8F5] border border-[#E8E1D4] text-[#8C6D2B] font-serif text-2xl font-bold flex items-center justify-center shrink-0">
                {step.num}
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <span className={step.tag}>{step.tagLabel}</span>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#8C6D2B]">
                    STAGE {step.num}
                  </span>
                </div>
                <h3 className="font-serif text-2xl text-[#171717] font-normal">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#6F6A60] leading-relaxed font-sans">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
