"use client";
import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CardImageCarousel from "@/components/CardImageCarousel";
import { useCurrency } from "@/context/CurrencyContext";

export function getArtistSliderImages(artist) {
  if (!artist) return ["/logo.png"];
  const profileAndSpotlight = new Set(
    [artist.coverImage, artist.cover_image, artist.studioImage, artist.avatar]
      .filter((img) => typeof img === "string" && img.trim().length > 0)
  );

  const artworkCandidates = [
    ...(Array.isArray(artist.cardPhotos) ? artist.cardPhotos : []),
    ...(Array.isArray(artist.portfolio)
      ? artist.portfolio.map((p) => (typeof p === "string" ? p : p?.image))
      : []),
  ].filter(
    (img) => typeof img === "string" && img.trim().length > 0 && !profileAndSpotlight.has(img)
  );

  const uniqueArtworks = Array.from(new Set(artworkCandidates));
  if (uniqueArtworks.length > 0) {
    return uniqueArtworks.slice(0, 4);
  }

  const fallback = [artist.coverImage || artist.cover_image, artist.avatar]
    .filter((img) => typeof img === "string" && img.trim().length > 0);
  return (fallback.length > 0 ? fallback : ["/logo.png"]).slice(0, 4);
}

export default function MeetTheArtistCard({
  artist,
  className = "",
  imageAspectClass = "aspect-[4/5] w-full",
  compact = false,
}) {
  const { formatPrice } = useCurrency();
  const artistSlug = artist.slug || artist.id;
  const artistUrl = `/artists/${artistSlug}`;
  const images = getArtistSliderImages(artist);

  const isAvailable = artist.availableForCommissions !== false;
  const acceptsCommissions = artist.acceptsCommissions !== false;
  const queueDays = Number(artist.waitlistDays) > 0 ? Number(artist.waitlistDays) : 7;

  return (
    <div
      className={`bg-[#F8F4EA] dark:bg-[#1E1C16] rounded-xl overflow-hidden p-0 flex flex-col justify-between h-full border border-[#E8E1D4] dark:border-[#342F24] shadow-md text-left ${className}`}
    >
      {/* Centered, Wider 4-Image Artist Slider (No Upside-Down Side Text) */}
      <div className={`${compact ? "px-1.5 pt-1.5" : "px-2 pt-2"} w-full shrink-0`}>
        <Link
          href={artistUrl}
          className="block mx-auto w-full rounded-xl overflow-hidden border border-[#E8E1D4]/80 dark:border-[#342F24] bg-[#F0EAD9] dark:bg-[#14130F] group"
        >
          <CardImageCarousel
            images={images}
            alt={artist.name}
            intervalMs={3500}
            aspectRatioClass={imageAspectClass}
          />
        </Link>
      </div>

      {/* Calling-Card Typography & Metadata */}
      <div className={compact ? "p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-1.5" : "p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2 sm:gap-2.5"}>
        <div className={compact ? "space-y-1 min-w-0" : "space-y-1.5 sm:space-y-2 min-w-0"}>
          {/* Artist Name + Small Circular Portrait Avatar */}
          <div className={`flex items-center ${compact ? "gap-1.5 sm:gap-2" : "gap-2 sm:gap-2.5"}`}>
            {artist.avatar && (
              <Link
                href={artistUrl}
                className={`${compact ? "w-6 h-6" : "w-7 h-7 sm:w-8 sm:h-8"} rounded-full overflow-hidden border-2 border-[#7E3224]/30 dark:border-[#D8B772]/40 shrink-0 bg-[#F0EAD9] block`}
              >
                <img
                  src={artist.avatar}
                  alt={artist.name}
                  className="w-full h-full object-cover"
                />
              </Link>
            )}
            <Link href={artistUrl} className="min-w-0 flex-1">
              <h3 className={`font-serif ${compact ? "text-xs sm:text-sm" : "text-sm sm:text-base"} font-bold text-[#7E3224] dark:text-[#F5E7C6] leading-snug truncate`}>
                {artist.name}
              </h3>
            </Link>
          </div>

          {/* Pipe-Separated Key | Value Metadata Rows */}
          <div className={compact ? "space-y-0.5 text-[9.5px] sm:text-[10px] leading-3.5 font-mono tracking-tight" : "space-y-1 text-[11px] leading-4 font-mono tracking-tight"}>
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-[#7E3224] dark:text-[#D8B772] font-bold uppercase shrink-0">
                CITY
              </span>
              <span className="text-[#7E3224]/60 dark:text-[#D8B772]/60 shrink-0">|</span>
              <span className="text-[#234B54] dark:text-[#B5D6DC] font-semibold truncate">
                {artist.city}{artist.state ? `, ${artist.state}` : ""}
              </span>
            </div>

            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-[#7E3224] dark:text-[#D8B772] font-bold uppercase shrink-0">
                MEDIUM
              </span>
              <span className="text-[#7E3224]/60 dark:text-[#D8B772]/60 shrink-0">|</span>
              <span className="text-[#234B54] dark:text-[#B5D6DC] font-semibold truncate">
                {(artist.mediums || []).slice(0, 2).join(", ") || artist.specialty || "Handmade Art"}
              </span>
            </div>

            {acceptsCommissions ? (
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="text-[#7E3224] dark:text-[#D8B772] font-bold uppercase shrink-0">
                  PRICE
                </span>
                <span className="text-[#7E3224]/60 dark:text-[#D8B772]/60 shrink-0">|</span>
                <span className="text-[#234B54] dark:text-[#B5D6DC] font-semibold truncate">
                  Starting from {formatPrice(artist.startingPrice || 1500)}
                </span>
              </div>
            ) : (
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="text-[#7E3224] dark:text-[#D8B772] font-bold uppercase shrink-0">
                  STUDIO
                </span>
                <span className="text-[#7E3224]/60 dark:text-[#D8B772]/60 shrink-0">|</span>
                <span className="text-[#234B54] dark:text-[#B5D6DC] font-semibold truncate">
                  Original Gallery Works
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer: Availability Status (Commissions Open / Queue – X Days) & View Artist */}
        <div className={`${compact ? "pt-2 gap-1" : "pt-2.5 gap-1.5"} border-t border-[#E8E1D4] dark:border-[#342F24] flex items-center justify-between min-w-0`}>
          <span className={`inline-flex items-center gap-1 min-w-0 flex-1 ${compact ? "text-[8px] sm:text-[9px] tracking-tight sm:tracking-wider" : "text-[10px] tracking-wider"} font-mono uppercase font-bold text-[#234B54] dark:text-[#B5D6DC]`}>
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                !acceptsCommissions ? "bg-[#7E3224]" : isAvailable ? "bg-emerald-600" : "bg-amber-600"
              }`}
            />
            <span className="truncate">
              {!acceptsCommissions
                ? "Studio Profile"
                : isAvailable
                ? "Commissions Open"
                : `Queue – ${queueDays} Days`}
            </span>
          </span>

          <Link
            href={artistUrl}
            className={`inline-flex items-center gap-1 whitespace-nowrap ${
              compact ? "px-2 sm:px-2.5 py-1 min-h-[26px] sm:min-h-[28px] text-[8.5px] sm:text-[9px] tracking-tight sm:tracking-wider" : "px-3 py-1.5 min-h-[34px] text-[10px] tracking-wider"
            } rounded-full bg-[#7E3224] hover:bg-[#5E2318] dark:bg-[#D8B772] dark:hover:bg-[#FACC15] text-[#FDF6E4] dark:text-[#121110] font-mono font-bold uppercase shrink-0`}
          >
            <span>View Artist</span>
            <ArrowRight className={compact ? "hidden sm:inline w-3 h-3" : "w-3 h-3"} />
          </Link>
        </div>
      </div>
    </div>
  );
}
