"use client";
import React, { useState } from "react";
import { ARTIST_MEDIUMS } from "@/data/artistsData";
import { Palette, Brush, Droplets, Feather, Pencil, Sparkles, Clock, Tag, ArrowRight, ShieldCheck } from "lucide-react";

export default function MediumFilter({ onSelectMedium, onOpenCalculator }) {
  const [selectedMediumId, setSelectedMediumId] = useState("all");

  const iconMap = {
    Palette: Palette,
    Brush: Brush,
    Droplets: Droplets,
    Feather: Feather,
    Pencil: Pencil,
    Sparkles: Sparkles,
  };

  const filteredMediums =
    selectedMediumId === "all"
      ? ARTIST_MEDIUMS
      : ARTIST_MEDIUMS.filter((m) => m.id === selectedMediumId);

  return (
    <section id="mediums" className="py-20 bg-[#0d0d11] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Curated Art Mediums</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
            Every Style. Every Medium. <br />
            <span className="gold-gradient-text italic font-normal">Every Budget. Your Choice.</span>
          </h2>
          <p className="text-neutral-400 text-sm sm:text-base">
            Whether you desire the rich museum depth of traditional oil paints, the soulful contrast of willow charcoal, or luminous watercolor washes — our master artists bring your vision to life by hand.
          </p>
        </div>

        {/* Filter Tabs Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          <button
            onClick={() => setSelectedMediumId("all")}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              selectedMediumId === "all"
                ? "gold-gradient-bg text-neutral-950 shadow-lg shadow-amber-600/20"
                : "bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-amber-500/30"
            }`}
          >
            All Mediums
          </button>
          {ARTIST_MEDIUMS.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedMediumId(m.id)}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                selectedMediumId === m.id
                  ? "gold-gradient-bg text-neutral-950 shadow-lg shadow-amber-600/20"
                  : "bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-amber-500/30"
              }`}
            >
              <span>{m.name}</span>
            </button>
          ))}
        </div>

        {/* Medium Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredMediums.map((medium) => {
            const IconComponent = iconMap[medium.icon] || Palette;
            return (
              <div
                key={medium.id}
                className="group glass-panel rounded-2xl overflow-hidden border border-neutral-800 hover:border-amber-500/40 transition-all duration-300 hover:-translate-y-1 flex flex-col"
              >
                {/* Artwork Preview Header */}
                <div className="relative h-60 overflow-hidden bg-neutral-950">
                  <img
                    src={medium.image}
                    alt={medium.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16161e] via-[#16161e]/40 to-transparent" />

                  {/* Badge */}
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold backdrop-blur-md">
                    {medium.badge}
                  </div>

                  {/* Icon Emblem */}
                  <div className="absolute bottom-4 left-4 w-10 h-10 rounded-xl glass-panel flex items-center justify-center text-amber-400 border border-amber-500/30">
                    <IconComponent className="w-5 h-5" />
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4 text-left">
                  <div>
                    <h3 className="text-xl font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                      {medium.name}
                    </h3>
                    <p className="text-xs text-amber-400/90 font-medium mt-0.5">{medium.tagline}</p>
                    <p className="text-neutral-400 text-xs sm:text-sm mt-3 leading-relaxed">
                      {medium.description}
                    </p>
                  </div>

                  {/* Details Meta */}
                  <div className="pt-4 border-t border-neutral-800/80 space-y-2 text-xs text-neutral-300">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-neutral-400">
                        <Clock className="w-3.5 h-3.5 text-amber-400" /> Creation Time:
                      </span>
                      <span className="font-semibold text-white">{medium.dryingTime}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-neutral-400">
                        <Tag className="w-3.5 h-3.5 text-amber-400" /> Typical Budget:
                      </span>
                      <span className="font-semibold text-amber-300">{medium.priceRange}</span>
                    </div>
                  </div>

                  {/* CTA */}
                  <button
                    onClick={() => {
                      onSelectMedium(medium.name);
                      onOpenCalculator();
                    }}
                    className="w-full py-3 rounded-xl bg-neutral-900 hover:gold-gradient-bg hover:text-neutral-950 text-neutral-200 border border-neutral-800 hover:border-transparent font-semibold text-xs sm:text-sm transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-lg"
                  >
                    <span>Order {medium.name} Portrait</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
