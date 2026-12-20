// The 6 Curated Art Styles requested for Artiste Viva Custom Commissions
export const ART_STYLES = [
  {
    id: "watercolour",
    name: "Watercolour",
    tagline: "Fluid, luminous pigments with delicate transparent washes",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("watercol"));
    },
  },
  {
    id: "acrylic",
    name: "Acrylic",
    tagline: "Vibrant hues, modern textures, and bold layered brushwork",
    image: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("acrylic"));
    },
  },
  {
    id: "oil",
    name: "Oil",
    tagline: "Timeless rich impasto, museum depth, and heirloom longevity",
    image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("oil"));
    },
  },
  {
    id: "pencil",
    name: "Pencil",
    tagline: "Hyper-detailed graphite sketches, fine cross-hatching and subtle shading",
    image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("pencil") || m.includes("graphite") || m.includes("sketch"));
    },
  },
  {
    id: "charcoal",
    name: "Charcoal",
    tagline: "Dramatic monochromatic contrast, rich darks, and velvety legacy textures",
    image: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) => m.includes("charcoal"));
    },
  },
  {
    id: "unique",
    name: "Unique",
    tagline: "Supari carving, prick relief, crochet miniatures, and mixed tactile media",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    match: (artist) => {
      const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => x.toLowerCase());
      return all.some((m) =>
        ["mixed media", "supari", "pebble", "prick", "crochet", "ceramic", "wood", "sculpture", "ink", "unique"].some((k) =>
          m.includes(k)
        )
      );
    },
  },
];

export function matchArtistToStyle(styleConfig, artist) {
  if (!styleConfig || !artist) return true;
  if (typeof styleConfig.match === "function") {
    return styleConfig.match(artist);
  }
  const all = [...(artist.mediums || []), ...(artist.styles || [])].map((x) => String(x || "").toLowerCase());
  const keywords = Array.isArray(styleConfig.keywords) && styleConfig.keywords.length > 0
    ? styleConfig.keywords.map((k) => String(k || "").toLowerCase()).filter(Boolean)
    : [String(styleConfig.name || styleConfig.id || "").toLowerCase()].filter(Boolean);
  return all.some((m) => keywords.some((kw) => m.includes(kw)));
}
