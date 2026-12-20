"use client";
import React from "react";
import MeetTheArtistCard from "@/components/MeetTheArtistCard";

export default function ArtistSalonCard({ artist }) {
  return <MeetTheArtistCard artist={artist} compact imageAspectClass="aspect-[4/5] w-full" />;
}
