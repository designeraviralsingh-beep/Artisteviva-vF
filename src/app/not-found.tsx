import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled text-[#171717] flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="relative max-w-lg w-full">
        {/* Washi tape on top of polaroid */}
        <div className="washi-tape-strip -top-4 left-1/2 -translate-x-1/2 rotate-[-2deg] z-20"></div>

        <div className="polaroid-card rotate-[0.5deg] shadow-lg">
          <div className="bg-[#FAF6EE] border border-[#E8E1D4] rounded-lg p-8 sm:p-12 space-y-6">
            <div className="w-12 h-12 rounded-full bg-[#FACC15] text-[#121110] flex items-center justify-center text-2xl font-bold mx-auto shadow-sm select-none">
              ☺
            </div>
            <div className="inline-flex items-center gap-2">
              <span className="tag-coral">EXHIBIT NOT FOUND</span>
              <span className="tag-mustard">ROOM 404</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-5xl sm:text-6xl font-normal text-[#171717] tracking-tight">
                404
              </h1>
              <h2 className="font-serif text-xl sm:text-2xl text-[#171717]">
                This Canvas Has Left the Easel
              </h2>
              <p className="text-xs sm:text-sm text-[#6F6A60] font-sans max-w-sm mx-auto leading-relaxed">
                The exhibition room or artwork you were looking for cannot be located in our gallery archive. It might have moved or been renamed.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/"
                className="w-full sm:w-auto px-6 py-3 bg-[#B99A5B] hover:bg-[#A8894A] text-[#171717] font-bold text-xs uppercase tracking-widest rounded-lg transition-colors inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Gallery</span>
              </Link>
              <Link
                href="/shop"
                className="w-full sm:w-auto px-6 py-3 bg-[#FAF8F5] border border-[#E8E1D4] hover:border-[#B99A5B] text-[#171717] font-semibold text-xs uppercase tracking-widest rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#8C6D2B]" />
                <span>Explore Shop</span>
              </Link>
            </div>
          </div>

          <div className="pt-3 pb-1 flex items-center justify-between text-[11px] font-mono text-[#8C6D2B]">
            <span>ARTISTE VIVA // LOST ARCHIVE</span>
            <span>INDEX CODE: 404-EMPTY</span>
          </div>
        </div>
      </div>
    </div>
  );
}
