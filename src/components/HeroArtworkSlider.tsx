"use client";

import React, { useState, useEffect } from "react";

export interface HeroCardItem {
  id?: string | number;
  image: string;
  title?: string;
}

export const DEFAULT_HERO_CARDS: HeroCardItem[] = [
  {
    id: "hero-1",
    image: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1400&q=85",
    title: "Handmade Portrait Artwork",
  },
  {
    id: "hero-2",
    image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1400&q=85",
    title: "Charcoal & Graphite Legacy Study",
  },
  {
    id: "hero-3",
    image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1400&q=85",
    title: "Museum Oil Realism",
  },
];

interface Props {
  heroCard?: any;
  heroCards?: any[];
  slides?: any[];
}

export default function HeroArtworkSlider({ heroCard, heroCards, slides }: Props) {
  // Normalize cards from multiple possible sources
  let cardList: HeroCardItem[] = [];

  if (Array.isArray(heroCards) && heroCards.length > 0) {
    cardList = heroCards.filter((c) => c && c.image);
  } else if (Array.isArray(slides) && slides.length > 0) {
    cardList = slides.filter((c) => c && c.image);
  } else if (Array.isArray(heroCard?.cards) && heroCard.cards.length > 0) {
    cardList = heroCard.cards.filter((c: any) => c && c.image);
  } else if (heroCard?.image) {
    cardList = [heroCard];
  }

  if (cardList.length === 0) {
    cardList = DEFAULT_HERO_CARDS;
  }

  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-scroll artwork cards automatically every 4 seconds
  useEffect(() => {
    if (cardList.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % cardList.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [cardList.length]);

  const activeCard = cardList[currentIndex] || cardList[0];

  return (
    <div
      role="region"
      aria-label="Hero Artwork Showcase"
      className="relative w-full max-w-4xl mx-auto my-4 sm:my-8 px-0 sm:px-4"
    >
      {/* 
        PLAIN RECTANGULAR ARTWORK FRAME (No links, names, prices, titles, notches, zooms, or companion notes)
        Full width on mobile, bigger responsive scale
      */}
      <div className="relative w-full rounded-none overflow-hidden border-2 sm:border-3 border-[#121110] bg-white dark:bg-[#181816] shadow-xl sm:shadow-2xl">
        <div className="relative aspect-16/10 sm:aspect-16/9 w-full overflow-hidden bg-[#FAF8F5] dark:bg-[#121110]">
          {cardList.map((card, idx) => (
            <div
              key={card.id || card.image || idx}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                idx === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <img
                src={card.image}
                alt={card.title || "Handmade Fine Art"}
                className="w-full h-full object-cover select-none"
                loading={idx === 0 ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>

        {/* Subtle Slide Indicators if multiple cards exist */}
        {cardList.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/40 backdrop-blur-xs">
            {cardList.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  idx === currentIndex
                    ? "w-5 h-1.5 bg-[#FACC15]"
                    : "w-1.5 h-1.5 bg-white/60 hover:bg-white"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
