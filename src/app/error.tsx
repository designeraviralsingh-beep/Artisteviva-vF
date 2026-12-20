"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, ArrowLeft, AlertCircle } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Runtime error caught:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0F0F0D] bg-paper-ruled text-[#171717] dark:text-[#FAF8F2] flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="relative max-w-lg w-full">
        <div className="washi-tape-strip -top-4 left-1/2 -translate-x-1/2 rotate-[1.5deg] z-20"></div>

        <div className="polaroid-card shadow-lg">
          <div className="bg-[#FAF6EE] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-lg p-8 sm:p-12 space-y-6">
            <div className="inline-flex items-center gap-2">
              <span className="tag-coral">SYSTEM PAUSE</span>
              <span className="tag-mustard">STUDIO REFRESH</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#171717] dark:text-[#FAF8F2] tracking-tight uppercase">
                Something Went Askew
              </h1>
              <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#C5BFB5] font-sans max-w-sm mx-auto leading-relaxed">
                An unexpected hiccup occurred while rendering this gallery view. Our curatorial systems have recorded the occurrence.
              </p>
              {error?.message && (
                <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded text-left font-mono text-[11px] text-red-700 dark:text-red-300 overflow-x-auto max-h-32">
                  <div className="font-bold flex items-center gap-1 mb-1">
                    <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                    <span>Error Details:</span>
                  </div>
                  <pre className="whitespace-pre-wrap">{error.message}</pre>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => reset()}
                className="w-full sm:w-auto px-6 py-3 bg-[#B99A5B] hover:bg-[#A8894A] text-[#141312] font-bold text-xs uppercase tracking-widest rounded-lg transition-colors inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Rendering</span>
              </button>
              <Link
                href="/"
                className="w-full sm:w-auto px-6 py-3 bg-[#FAF8F5] dark:bg-[#22211D] border border-[#E8E1D4] dark:border-[#3D3A32] hover:border-[#B99A5B] text-[#171717] dark:text-[#FAF8F2] font-semibold text-xs uppercase tracking-widest rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#8C6D2B] dark:text-[#D8B772]" />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>

          <div className="pt-3 pb-1 flex items-center justify-between text-[11px] font-mono text-[#8C6D2B] dark:text-[#D8B772]">
            <span>ARTISTE VIVA ATELIER RECOVERY</span>
            <span>SYSTEM-RELOAD</span>
          </div>
        </div>
      </div>
    </div>
  );
}
