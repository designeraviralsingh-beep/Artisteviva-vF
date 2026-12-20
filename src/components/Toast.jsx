"use client";
import React, { useEffect } from "react";
import { CheckCircle2, Heart, Sparkles, X } from "lucide-react";

export default function Toast({ message, type = "info", onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom duration-300">
      <div className="bg-[#171717] border border-[#B99A5B]/50 text-[#FAF8F2] px-5 py-3.5 rounded-sm shadow-2xl flex items-center gap-3 max-w-sm text-xs text-left">
        {type === "heart" ? (
          <Heart className="w-4 h-4 text-[#B99A5B] fill-[#B99A5B] shrink-0" />
        ) : type === "success" ? (
          <CheckCircle2 className="w-4 h-4 text-[#B99A5B] shrink-0" />
        ) : (
          <Sparkles className="w-4 h-4 text-[#B99A5B] shrink-0" />
        )}
        <p className="flex-1 font-medium">{message}</p>
        <button onClick={onClose} className="p-1 text-[#E8E1D4]/70 hover:text-[#FAF8F2] transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
