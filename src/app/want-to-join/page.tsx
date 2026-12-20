"use client";
import React, { useRef, useState } from "react";
import Link from "next/link";
import { Sparkles, CheckCircle2, ArrowRight, ShieldCheck, Palette, User, ShoppingBag } from "lucide-react";
import PortraitArtistRegistrationForm from "@/components/PortraitArtistRegistrationForm";
import ShopSellerRegistrationForm from "@/components/ShopSellerRegistrationForm";

export default function WantToJoinPage() {
  const [selectedTrack, setSelectedTrack] = useState<"portrait" | "shop" | null>(null);
  const formSectionRef = useRef<HTMLElement | null>(null);

  const handleSelectTrack = (track: "portrait" | "shop") => {
    const nextTrack = selectedTrack === track ? null : track;
    setSelectedTrack(nextTrack);
    if (nextTrack) {
      setTimeout(() => {
        formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  };

  const perks = [
    {
      title: "Keep Creative Control",
      desc: "Set your own commission pricing, turnaround times, canvas sizes, and the styles you love to paint.",
      icon: Palette
    },
    {
      title: "Protected Escrow Payments",
      desc: "Patrons pay upfront; funds are held safely by Artiste Viva escrow and released directly to your bank upon milestone delivery.",
      icon: ShieldCheck
    },
    {
      title: "Insured Pan-India Shipping",
      desc: "We coordinate doorstep courier pickups and custom packaging guidance so your art reaches collectors undamaged.",
      icon: CheckCircle2
    },
    {
      title: "Zero Hidden Listing Fees",
      desc: "No monthly subscription or listing fees. Only a modest platform commission on successfully completed orders.",
      icon: Sparkles
    }
  ];

  return (
    <main className="w-full bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled text-[#121110] dark:text-[#FAF8F5] min-h-screen text-left pb-24 transition-colors">
      
      {/* 1. Hero Section */}
      <section className="relative px-4 sm:px-10 lg:px-16 pt-16 sm:pt-24 pb-12 sm:pb-20 border-b border-[#E8E1D4] dark:border-[#262420] bg-[#FFFFFF]/90 dark:bg-[#141412]/90 backdrop-blur-xs transition-colors">
        <div className="absolute top-12 right-12 hidden lg:flex flex-col items-end opacity-90 select-none pointer-events-none">
          <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#8C6D2B] dark:text-[#D8B772] font-bold">
            ARTISAN NETWORK // ONBOARDING
          </span>
          <span className="text-xs font-serif italic text-[#6F6A60] dark:text-[#A8A196]">
            Pan-India Handcrafted Excellence
          </span>
        </div>

        <div className="max-w-4xl mx-auto text-center space-y-4 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs font-mono font-bold tracking-wider uppercase text-[#8C6D2B] dark:text-[#D8B772] shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>JOIN AS AN ARTIST // ARTISAN COMMUNITY</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-[#121110] dark:text-[#FAF8F5] font-normal tracking-tight leading-[1.12]">
            Your Art Deserves to Be Discovered
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-[#6F6A60] dark:text-[#A8A196] leading-relaxed max-w-2xl mx-auto font-sans">
            Artiste Viva connects dedicated Indian portrait painters, sculptors, and makers with art collectors worldwide. Choose your pathway below to submit your application for owner curation.
          </p>
        </div>
      </section>

      {/* 2. Two Distinct Registration Tracks */}
      <section className="px-4 sm:px-10 lg:px-16 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-mono font-bold text-[#8C6D2B] dark:text-[#D8B772] tracking-widest uppercase">
              CHOOSE YOUR REGISTRATION TRACK
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#121110] dark:text-[#FAF8F5] font-normal">
              Two Ways to Join Artiste Viva
            </h2>
            <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196] max-w-lg mx-auto">
              Select the track that matches how you create, package, and sell your original art.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-stretch">
            
            {/* Pathway A: Portrait Artist Registration */}
            <div 
              className={`p-6 sm:p-8 bg-[#FFFFFF] dark:bg-[#181816] border-3 rounded-2xl flex flex-col justify-between transition-all duration-200 ${
                selectedTrack === "portrait"
                  ? "border-[#B99A5B] shadow-[8px_8px_0px_#B99A5B] dark:shadow-[8px_8px_0px_#D8B772]"
                  : "border-[#121110] dark:border-[#3D3A32] shadow-[6px_6px_0px_#121110] dark:shadow-[6px_6px_0px_#262420] hover:-translate-y-0.5"
              }`}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] text-[#8C6D2B] dark:text-[#D8B772] flex items-center justify-center shadow-2xs">
                    <User className="w-6 h-6" />
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#B99A5B]/15 text-[#8C6D2B] dark:text-[#D8B772] border border-[#B99A5B]/30">
                    Pathway 01 // Custom Commissions
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#121110] dark:text-[#FAF8F5] font-medium leading-snug">
                    Portrait Artist Registration
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196] mt-2 leading-relaxed">
                    For fine artists creating custom portraits from customer reference photos across Oil, Charcoal, Pencil, Watercolor, Acrylic, or Unique paper craft.
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs text-[#4A463E] dark:text-[#D1C9BD] pt-1">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Set custom pricing per canvas size, paper surface &amp; head count</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Upload 4+ portfolio sample photos for the public carousel showcase</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Dedicated artist profile &amp; instant Request-a-Quote calculator upon approval</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 border-t border-[#E8E1D4] dark:border-[#2D2B26] mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectTrack("portrait")}
                  className="flex-1 py-3 px-4 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border-2 border-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg shadow-[3px_3px_0px_#121110] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all text-center cursor-pointer"
                >
                  {selectedTrack === "portrait" ? "Hide Portrait Form" : "Fill Portrait Form Here"}
                </button>
                <Link
                  href="/want-to-join/portrait-artist"
                  className="py-3 px-4 bg-[#FFFFFF] dark:bg-[#201E1A] hover:bg-[#FAF8F5] dark:hover:bg-[#2A2824] text-[#121110] dark:text-[#FAF8F5] border-2 border-[#121110] dark:border-[#3D3A32] font-mono text-xs font-bold uppercase tracking-wider rounded-lg shadow-xs hover:translate-x-0.5 transition-all text-center inline-flex items-center justify-center gap-1.5"
                >
                  <span>Open Page</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Pathway B: Shop Seller Registration */}
            <div 
              className={`p-6 sm:p-8 bg-[#FFFFFF] dark:bg-[#181816] border-3 rounded-2xl flex flex-col justify-between transition-all duration-200 ${
                selectedTrack === "shop"
                  ? "border-[#B99A5B] shadow-[8px_8px_0px_#B99A5B] dark:shadow-[8px_8px_0px_#D8B772]"
                  : "border-[#121110] dark:border-[#3D3A32] shadow-[6px_6px_0px_#121110] dark:shadow-[6px_6px_0px_#262420] hover:-translate-y-0.5"
              }`}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] dark:bg-[#201E1A] border-2 border-[#121110] dark:border-[#3D3A32] text-[#8C6D2B] dark:text-[#D8B772] flex items-center justify-center shadow-2xs">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#B99A5B]/15 text-[#8C6D2B] dark:text-[#D8B772] border border-[#B99A5B]/30">
                    Pathway 02 // Ready-to-Ship Gallery
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#121110] dark:text-[#FAF8F5] font-medium leading-snug">
                    Shop Seller Registration
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196] mt-2 leading-relaxed">
                    For artisans, ceramicists, sculptors, and makers with finished original artworks and home decor ready for immediate packaging and pan-India dispatch.
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs text-[#4A463E] dark:text-[#D1C9BD] pt-1">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>List ready-made inventory with exact sizes, weight &amp; fixed prices</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Upload 4 distinct angle and close-up craftsmanship photos</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Featured in the verified Artiste Viva Shop upon review</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 border-t border-[#E8E1D4] dark:border-[#2D2B26] mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectTrack("shop")}
                  className="flex-1 py-3 px-4 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border-2 border-[#121110] font-mono text-xs font-black uppercase tracking-wider rounded-lg shadow-[3px_3px_0px_#121110] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all text-center cursor-pointer"
                >
                  {selectedTrack === "shop" ? "Hide Shop Form" : "Fill Shop Form Here"}
                </button>
                <Link
                  href="/want-to-join/shop-seller"
                  className="py-3 px-4 bg-[#FFFFFF] dark:bg-[#201E1A] hover:bg-[#FAF8F5] dark:hover:bg-[#2A2824] text-[#121110] dark:text-[#FAF8F5] border-2 border-[#121110] dark:border-[#3D3A32] font-mono text-xs font-bold uppercase tracking-wider rounded-lg shadow-xs hover:translate-x-0.5 transition-all text-center inline-flex items-center justify-center gap-1.5"
                >
                  <span>Open Page</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Active Form Display */}
      {selectedTrack && (
        <section
          id="registration-form-section"
          ref={formSectionRef}
          className="px-4 sm:px-10 lg:px-16 py-12 bg-[#FAF6EE] dark:bg-[#151412] border-y-2 border-[#121110] dark:border-[#2D2B26] transition-colors scroll-mt-20"
        >
          <div className="max-w-4xl mx-auto">
            {selectedTrack === "portrait" && <PortraitArtistRegistrationForm />}
            {selectedTrack === "shop" && <ShopSellerRegistrationForm />}
          </div>
        </section>
      )}

      {/* 3. Artist Benefits Grid */}
      <section className="px-4 sm:px-10 lg:px-16 py-16 border-t border-[#E8E1D4] dark:border-[#262420]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12 space-y-2">
            <span className="text-xs font-mono font-bold text-[#8C6D2B] dark:text-[#D8B772] tracking-widest uppercase">
              ARTIST-FIRST ECOSYSTEM
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#121110] dark:text-[#FAF8F5] font-normal">
              Why Creators Choose Artiste Viva
            </h2>
            <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196] max-w-md mx-auto">
              Built to protect traditional craftsmanship and celebrate master creators.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {perks.map((p, i) => {
              const Icon = p.icon;
              return (
                <div 
                  key={i} 
                  className="p-6 bg-[#FFFFFF] dark:bg-[#181816] border-2 border-[#121110] dark:border-[#3D3A32] rounded-xl space-y-3 shadow-[4px_4px_0px_#121110] dark:shadow-[4px_4px_0px_#262420] transition-transform hover:-translate-y-0.5"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#FAF8F5] dark:bg-[#201E1A] border border-[#E8E1D4] dark:border-[#3D3A32] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#8C6D2B] dark:text-[#D8B772]" />
                  </div>
                  <h4 className="font-serif text-base text-[#121110] dark:text-[#FAF8F5] font-medium">{p.title}</h4>
                  <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] leading-relaxed">{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

    </main>
  );
}
