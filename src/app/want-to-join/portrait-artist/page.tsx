import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PortraitArtistRegistrationForm from "@/components/PortraitArtistRegistrationForm";

export const metadata = {
  title: "Portrait Artist Registration | Artiste Viva",
  description: "Register as a bespoke portrait artist on Artiste Viva. Showcase your art style, set your custom commission pricing, and receive paid orders."
};

export default function PortraitArtistRegistrationPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled text-[#121110] dark:text-[#FAF8F5] pb-24 text-left transition-colors">
      <div className="bg-[#FAF6EE] dark:bg-[#151412] border-b border-[#E8E1D4] dark:border-[#2D2B26] py-3.5 px-4 sm:px-10 lg:px-16 text-xs text-[#6F6A60] dark:text-[#A8A196]">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono">
            <Link href="/" className="hover:text-[#B99A5B] transition-colors">Home</Link>
            <span>/</span>
            <Link href="/want-to-join" className="hover:text-[#B99A5B] transition-colors">Join as Artist</Link>
            <span>/</span>
            <span className="text-[#121110] dark:text-[#FAF8F5] font-semibold">Portrait Artist Application</span>
          </div>
          <Link href="/want-to-join" className="inline-flex items-center gap-1.5 text-[#8C6D2B] dark:text-[#D8B772] hover:underline font-mono font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Pathways</span>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-8 pt-8 sm:pt-12">
        <PortraitArtistRegistrationForm />
      </div>
    </div>
  );
}
