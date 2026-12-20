import React from "react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] bg-paper-ruled flex flex-col items-center justify-center px-4 py-24 text-center">
      <div className="space-y-4 max-w-sm w-full">
        <div className="w-12 h-12 border-2 border-[#B99A5B] border-t-transparent rounded-full animate-spin mx-auto" />
        <div className="space-y-2">
          <div className="tag-mustard inline-block">CURATING EXHIBITION</div>
          <h2 className="font-serif text-xl text-[#171717] tracking-tight">Preparing Handcrafted Works...</h2>
          <p className="text-xs text-[#6F6A60] font-mono">PAN-INDIA ATELIER NETWORK</p>
        </div>
      </div>
    </div>
  );
}
