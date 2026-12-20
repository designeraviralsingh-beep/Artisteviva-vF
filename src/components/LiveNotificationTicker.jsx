"use client";
import React, { useState, useEffect } from "react";
import { LIVE_COMMISSIONS } from "@/data/artistsData";
import { Sparkles, X, ShoppingBag } from "lucide-react";

export default function LiveNotificationTicker() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % LIVE_COMMISSIONS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  if (!visible) return null;

  const current = LIVE_COMMISSIONS[index];

  return (
    <div className="fixed bottom-5 left-5 z-40 max-w-xs sm:max-w-sm animate-in slide-in-from-bottom-5 duration-500">
      <div className="glass-panel p-3.5 rounded-2xl border border-amber-500/30 shadow-2xl flex items-start gap-3 text-left relative bg-neutral-950/90 backdrop-blur-xl">
        <div className="w-9 h-9 rounded-xl gold-gradient-bg flex items-center justify-center text-neutral-950 font-bold shrink-0 mt-0.5 shadow-md">
          <ShoppingBag className="w-4 h-4" />
        </div>

        <div className="flex-1 pr-5">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white">{current.name}</span>
            <span className="text-[10px] text-amber-400 font-medium">• {current.location}</span>
          </div>
          <p className="text-[11px] text-neutral-300 mt-0.5">
            Ordered <strong className="text-amber-300">{current.medium}</strong> by {current.artist}
          </p>
          <p className="text-[9px] text-neutral-500 mt-1">{current.timeAgo}</p>
        </div>

        <button
          onClick={() => setVisible(false)}
          className="absolute top-2.5 right-2.5 text-neutral-500 hover:text-white"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
