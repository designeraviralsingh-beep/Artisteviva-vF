import React from "react";
import { Palette, Handshake, Award, Truck } from "lucide-react";

export default function TrustBar() {
  const pillars = [
    {
      id: "original",
      title: "100% Original Works",
      desc: "Every creation is certified authentic, accompanied by a signed provenance certificate.",
      icon: Palette,
    },
    {
      id: "collaboration",
      title: "Direct Collaboration",
      desc: "Communicate directly with creators via our secure studio messaging system.",
      icon: Handshake,
    },
    {
      id: "excellence",
      title: "Curated Excellence",
      desc: "Hand-selected master artisans vetted for uncompromising material integrity.",
      icon: Award,
    },
    {
      id: "shipping",
      title: "Museum-Grade Shipping",
      desc: "Custom crating and insured transit delivered directly to your residence.",
      icon: Truck,
    },
  ];

  return (
    <section className="bg-[#FAF8F2] border-b border-[#E8E1D4] py-14 text-left">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {pillars.map((p) => {
            const IconComp = p.icon;
            return (
              <div
                key={p.id}
                className="flex flex-col items-start gap-3 p-5 bg-[#FFFFFF] border border-[#E8E1D4] hover:border-[#B99A5B] transition-all rounded-sm shadow-sm"
              >
                <div className="w-10 h-10 rounded-sm border border-[#E8E1D4] flex items-center justify-center text-[#B99A5B] bg-[#FAF8F2] shrink-0">
                  <IconComp className="w-5 h-5 stroke-[1.5]" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-bold text-[#171717]">
                    {p.title}
                  </h4>
                  <p className="text-xs text-[#6F6A60] leading-relaxed mt-1">
                    {p.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
