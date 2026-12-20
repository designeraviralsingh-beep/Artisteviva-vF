export interface BlogAuthor {
  name: string;
  role: string;
  avatar: string;
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  quote?: string;
  tip?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  category: "Techniques" | "Medium Comparison" | "Framing & Care" | "Artisan Spotlights" | "Collector Guides";
  tags: string[];
  author: BlogAuthor;
  publishedAt: string;
  readTime: string;
  coverImage: string;
  featured?: boolean;
  content: {
    intro: string;
    sections: BlogSection[];
    conclusion: string;
  };
  relatedArtStyles?: string[];
  commissionCta?: {
    title: string;
    description: string;
    link: string;
    buttonText: string;
  };
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "art-of-handcrafted-oil-portraits",
    title: "The Art of Handcrafted Oil Portraits: From Canvas Sizing to Impasto Glazes",
    subtitle: "A master painter's guide to how archival oil portraits are built layer by layer.",
    excerpt: "Discover how our traditional oil painters build heirloom portraits layer by layer—from Belgian linen preparation and imprimatura underpaintings to luminous translucent glazes that endure for generations.",
    category: "Techniques",
    tags: ["Oil Painting", "Portraiture", "Canvas", "Fine Art", "Techniques"],
    author: {
      name: "Rohan Mehta",
      role: "Master Oil Painter & Studio Mentor",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    },
    publishedAt: "November 8, 2026",
    readTime: "6 min read",
    coverImage: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    relatedArtStyles: ["Oil", "Acrylic"],
    commissionCta: {
      title: "Commission an Heirloom Oil Portrait",
      description: "Have a cherished family photograph transformed into a museum-grade oil painting on Belgian linen canvas.",
      link: "/commissions/portrait-artists",
      buttonText: "Explore Oil Portrait Artists",
    },
    content: {
      intro: "Unlike digital prints or quick acrylic sketches, an authentic oil portrait is a living record of patience, craftsmanship, and light. When applied across stretched Belgian linen, oil paint doesn't simply coat a surface—it refracts ambient room light through dozens of semi-transparent crystalline layers, lending human flesh tones a subtle inner luminosity that cameras cannot capture.",
      sections: [
        {
          heading: "1. The Groundwork: Preparing Archival Linen",
          paragraphs: [
            "Every lasting oil portrait starts before a single pigment touches the brush. Master ateliers insist on heavy-weight, tightly woven Belgian flax linen. Unlike cotton, flax fibers expand and contract minimally under shifting atmospheric humidity—vital for longevity in diverse Indian climates.",
            "The linen is traditionally sized with rabbit-skin glue or neutral pH PVA to seal the raw fibers against the acidic degradation of linseed oil, followed by three hand-sanded coats of titanium-zinc gesso. This creates an ultra-smooth tooth that allows brushes to glide without drag.",
          ],
          tip: "Always inquire whether your commissioned portrait is painted on stretched Belgian linen or cotton canvas; linen remains flat and taut for well over a century.",
        },
        {
          heading: "2. The Imprimatura & Grisaille Underpainting",
          paragraphs: [
            "Before color is considered, the artist washes the white canvas with a warm neutral ground—usually raw umber or burnt sienna thinned with odorless mineral spirits. This 'imprimatura' prevents blinding canvas glare and establishes a unified warm undertone.",
            "Next comes the monochromatic tonal value map, or grisaille. By executing the facial anatomy, light sources, and dark shadows in pure tones of raw umber and lead white, the portrait's likeness is locked in before any color is applied. If the grisaille is accurate, the portrait will look striking even without color.",
          ],
          quote: "If you get the values right, the colors take care of themselves. The underpainting is the skeletal structure upon which beauty rests.",
        },
        {
          heading: "3. 'Fat-Over-Lean' and the Magic of Glazing",
          paragraphs: [
            "Oil painting operates on a cardinal scientific rule: 'fat over lean'. Early painting layers use more pigment and solvent (lean), drying quickly. Subsequent layers contain progressively higher concentrations of walnut or cold-pressed linseed oil (fat), ensuring that upper layers dry slower and remain flexible without cracking.",
            "Once opaque base skin tones are laid in, translucent glazes are brushed across the dried portrait. Warm vermilion glazes bring flush to cheeks, while ultramarine glazes cool receding shadows around temple hollows. Light travels through these transparent films, bounces off the white underpainting, and returns to the viewer's eye with striking dimensional depth.",
          ],
        },
      ],
      conclusion: "An authentic oil portrait takes between three to six weeks to properly cure and varnish, but its reward is timelessness. Decades from now, the brushstrokes will retain their rich physical texture, continuing to tell the story of your family with classical elegance.",
    },
  },
  {
    slug: "charcoal-vs-graphite-portrait-guide",
    title: "Charcoal vs. Graphite: Choosing the Perfect Monochrome Medium for Your Portrait",
    subtitle: "How to decide between the velvety drama of charcoal and the crisp precision of graphite pencil.",
    excerpt: "Understand the subtle emotional and tonal differences between the velvety deep blacks of vine charcoal and the crisp, photographic precision of high-grade graphite pencil work.",
    category: "Medium Comparison",
    tags: ["Charcoal", "Graphite", "Pencil", "Monochrome", "Comparison"],
    author: {
      name: "Ananya Sharma",
      role: "Charcoal Specialist & Portrait Master",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    },
    publishedAt: "November 4, 2026",
    readTime: "5 min read",
    coverImage: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    relatedArtStyles: ["Charcoal & Graphite", "Pencil"],
    commissionCta: {
      title: "Order a Custom Monochrome Portrait",
      description: "Commission an expressive charcoal or finely detailed graphite drawing from our certified specialists.",
      link: "/commissions/portrait-artists",
      buttonText: "View Monochrome Artists",
    },
    content: {
      intro: "Monochrome artwork possesses a rare, quiet power. Stripped of distracting hues, a black-and-white portrait distills a subject into pure light, shadow, texture, and emotional presence. However, clients frequently ask: should I choose charcoal or graphite? While both are carbon-based media, their personalities on 300gsm paper could not be more different.",
      sections: [
        {
          heading: "The Soul of Charcoal: Velvety Depth & Dramatic Atmosphere",
          paragraphs: [
            "Charcoal is made from burnt willow or vine twigs, or compressed carbon powder bound with natural gum. It is matte, non-reflective, and produces the deepest pitch blacks achievable on paper.",
            "Because charcoal particles sit loosely atop paper tooth, artists manipulate it using blending tortillons, chamois leather, and kneaded erasers. This makes charcoal unrivaled for dramatic chiaroscuro, sweeping hair textures, expressive gaze intensity, and heritage vintage moods.",
          ],
          quote: "Charcoal doesn't sketch lines; it sculpts atmospheric shadow out of empty paper.",
        },
        {
          heading: "The Spirit of Graphite: Surgical Detail & Silvery Sheen",
          paragraphs: [
            "Graphite is crystalline carbon mixed with clay and fired into slender leads ranging from hard (9H) to velvety soft (9B). Because it can be sharpened to a microscopic point, graphite excels at rendering razor-sharp eyelashes, delicate fabric lace, intricate jewelry, and realistic skin pores.",
            "Graphite has a natural, slightly metallic sheen when layered densely. In well-lit modern interiors, this silvery reflection gives portraits a clean, contemporary, and photographic feel.",
          ],
          tip: "Choose graphite for tight, high-resolution headshots with intricate details; choose charcoal for emotional, moody portraits with powerful shadow contrasts.",
        },
        {
          heading: "The Hybrid Approach: Charcoal & Graphite Together",
          paragraphs: [
            "Many of our top portrait masters combine both media in a single piece. The deep, velvety charcoal provides an absolute black background and dense shadows, while fine graphite leads render delicate eyes, lips, and facial hair without smudging.",
            "When completed, every piece is protected with multiple light coats of archival fixative, locking loose carbon particles into the archival cotton paper so it never smudges during transit or framing.",
          ],
        },
      ],
      conclusion: "Whether you lean toward the moody romance of charcoal or the meticulous elegance of graphite, both mediums deliver an enduring tribute that transcends fleeting color trends.",
    },
  },
  {
    slug: "preserving-hand-painted-artwork-indian-climate",
    title: "Preserving Hand-Painted Artworks: Framing, UV Glass & Care in Indian Climates",
    subtitle: "Essential conservation advice for protecting fine art from tropical humidity, heat, and sunlight.",
    excerpt: "Essential conservation advice for collectors: humidity control, acid-free mounts, UV-protective glass, and proper hanging locations to safeguard your original paintings against tropical weathering.",
    category: "Framing & Care",
    tags: ["Art Care", "Framing", "Preservation", "Collector Advice"],
    author: {
      name: "Artiste Viva Conservation Desk",
      role: "Atelier Curatorial & Archival Team",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    },
    publishedAt: "October 28, 2026",
    readTime: "7 min read",
    coverImage: "https://images.unsplash.com/photo-1582561424760-0321d75e81fa?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    relatedArtStyles: ["Watercolour", "Oil", "Acrylic", "Charcoal & Graphite"],
    commissionCta: {
      title: "Need Custom Framing with Your Commission?",
      description: "Our artisans offer archival conservation framing with museum acrylic and acid-free mounts upon request.",
      link: "/let-us-find-your-artist",
      buttonText: "Request Conservation Framing",
    },
    content: {
      intro: "Collecting original art is a journey of appreciation, but in a sub-continental climate with monsoon humidity spikes, intense summer sun, and dry winters, proper care is paramount. A masterfully crafted painting can easily last centuries if framed and hung with a few basic archival principles in mind.",
      sections: [
        {
          heading: "1. The Invisible Enemy: Direct Sunlight & UV Radiation",
          paragraphs: [
            "Ultraviolet rays break down organic pigment molecules, causing vibrant watercolours and charcoals to fade and unvarnished oil binders to yellow or become brittle. Never hang an original artwork on a wall opposite large unshaded south- or west-facing windows.",
            "For works on paper, always insist on conservation-grade acrylic or Museum Glass offering at least 97% to 99% UV rejection. Acrylic is also shatter-resistant, making it significantly safer when shipping artwork across India.",
          ],
          tip: "Museum acrylic eliminates 99% of reflective glare while shielding against UV rays, making the artwork look practically frameless.",
        },
        {
          heading: "2. The Importance of Acid-Free Mounts and Spacers",
          paragraphs: [
            "Cheap cardboard mounts leach lignin and acids onto paper, leaving unsightly yellow-brown burn marks along the edges of drawings over time. Always specify 100% cotton rag, acid-free archival mat board.",
            "Crucially, the artwork must never touch the glass surface. During monsoons, ambient humidity inside the frame can cause paper to adhere permanently to glass, destroying the painted surface. A double mat board or discrete perimeter spacer provides essential breathing room.",
          ],
          quote: "A quality archival frame is not merely decorative trim; it is a sealed micro-climate that protects your investment.",
        },
        {
          heading: "3. Climate Control & Wall Selection",
          paragraphs: [
            "Avoid hanging original artworks directly on damp exterior walls that face heavy rains, or in the direct blast of an air conditioning unit. Drastic temperature swings cause canvas fibres to slacken and tighten rapidly, stressing oil paint films.",
            "Dust your frames gently using an ultra-soft goat-hair hake brush or dry microfibre cloth. Never spray liquid glass cleaners directly onto framed artwork; spray onto a cloth first to prevent cleaner seepage under the frame rebate.",
          ],
        },
      ],
      conclusion: "With proper archival framing, indirect lighting, and sensible humidity care, your hand-painted commission will remain as vivid and breath-taking on its fiftieth anniversary as on the day it was unveiled.",
    },
  },
  {
    slug: "jaipur-miniature-painting-tradition-pigments",
    title: "Inside Jaipur's Miniature Painting Tradition: Stone Pigments & Single-Hair Brushes",
    subtitle: "A meditative look into the generational ateliers preserving Rajasthan's most intricate heritage art form.",
    excerpt: "A journey into the heritage ateliers of Rajasthan, where master artisans grind lapis lazuli and gold leaf to create microscopic details that take weeks of meditative focus.",
    category: "Artisan Spotlights",
    tags: ["Miniature Art", "Jaipur", "Natural Pigments", "Heritage", "Artisan"],
    author: {
      name: "Priya Patel",
      role: "Heritage Miniature Specialist & Curator",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    },
    publishedAt: "October 20, 2026",
    readTime: "8 min read",
    coverImage: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80",
    relatedArtStyles: ["Watercolour", "Unique"],
    commissionCta: {
      title: "Commission Traditional Indian Miniature Art",
      description: "Commission authentic Rajasthani miniature portraits or heritage motifs created with natural stone pigments and 24K gold leaf.",
      link: "/commissions/portrait-artists",
      buttonText: "Meet Miniature Artisans",
    },
    content: {
      intro: "Step into an ancient lane in the walled city of Jaipur, and you will find ateliers where artists sit cross-legged on white cotton mattresses, holding brushes made from a single hair plucked humanely from a baby squirrel's tail. Here, the miniature painting tradition perfected during the Mughal and Rajput courts continues unbroken.",
      sections: [
        {
          heading: "Colors Born of the Earth: Mineral & Gemstone Pigments",
          paragraphs: [
            "Traditional Indian miniatures do not use factory-produced synthetic paints. The vibrant blues come from ground lapis lazuli imported along historic trade routes; the rich yellows from raw volcanic sulfur and harital; deep greens from crushed malachite; and velvety reds from cinnabar and vermilion.",
            "Each mineral is hand-ground in stone mortars for up to sixty hours until it reaches sub-micron fineness, then bound with purified gum arabic and crystalline rock sugar. Because mineral pigments are inorganic, they never fade; miniatures painted four centuries ago retain the exact saturation seen today.",
          ],
          quote: "When you paint with ground lapis lazuli, you aren't applying pigment; you are layering crushed gemstones onto paper.",
        },
        {
          heading: "The 'Vasli' Paper: Hand-Burnished Antiquity",
          paragraphs: [
            "Miniatures are rendered on Vasli—a composite handmade archival paper created by laminating multiple sheets of unbleached cotton rag with starch paste. Once dried, the surface is vigorously burnished with a smooth agate stone until it gains an ivory-smooth, porcelain sheen.",
            "This glass-like finish prevents tiny single-hair brushstrokes from bleeding or feathering, allowing artisans to paint intricate jewellery pearls and eyelash strands measuring less than one-tenth of a millimetre.",
          ],
        },
        {
          heading: "The Gilded Glow: 24K Pure Gold Leaf (Hilkaari)",
          paragraphs: [
            "No royal miniature is complete without authentic gold leaf embellishment. Artisans grind 24-karat gold foil into a paste called 'Gold Hilkaari', carefully painted onto turbans, royal jewels, and throne borders.",
            "After application, the gold is polished with a pointed agate pencil to yield a radiant, reflective metallic burnish that glints whenever ambient lighting shifts in the room.",
          ],
        },
      ],
      conclusion: "Supporting these generational artisans ensures that centuries of intimate material knowledge, patience, and visual poetry thrive in our modern automated world.",
    },
  },
  {
    slug: "how-to-commission-custom-portrait-photo-selection",
    title: "How to Commission a Custom Portrait: Photo Selection & Artist Communication Guide",
    subtitle: "A practical guide for collectors to ensure stunning results from your commissioned artwork.",
    excerpt: "The ultimate checklist for commissioning a bespoke portrait. Learn what lighting, resolution, and angles work best, and how to communicate your artistic vision to your painter.",
    category: "Collector Guides",
    tags: ["Commissions", "Customer Guide", "Portraiture", "Ordering Art"],
    author: {
      name: "Artiste Viva Curatorial Team",
      role: "Client Atelier Advisory",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    },
    publishedAt: "October 14, 2026",
    readTime: "5 min read",
    coverImage: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
    relatedArtStyles: ["Charcoal & Graphite", "Oil", "Watercolour", "Acrylic"],
    commissionCta: {
      title: "Ready to Commission Your Piece?",
      description: "Not sure which artist to choose? Use our 'Let Us Find Your Artist' service and receive curated proposals.",
      link: "/let-us-find-your-artist",
      buttonText: "Let Us Find Your Artist",
    },
    content: {
      intro: "Commissioning an original artwork is a deeply personal, memorable collaboration. You aren't simply buying an object; you are inviting an artisan to interpret an emotion, a memory, or a milestone through their unique handcraft. To ensure an effortless experience and a masterwork that exceeds expectations, here is our curators' guide to photo selection and project communication.",
      sections: [
        {
          heading: "1. The Power of Natural Side-Lighting",
          paragraphs: [
            "The greatest enemy of an expressive portrait is direct flash photography. Flash flattens facial contours, eliminates natural skin gradients, and washes out eye depths. Instead, select photographs taken in soft, directional daylight—for instance, near a window or outdoors during golden hour.",
            "Directional lighting creates clear transitions between highlights, mid-tones, and cast shadows. This three-dimensional sculptural definition is what enables artists to achieve striking realism.",
          ],
          tip: "If commissioning a portrait of an ancestor from a faded vintage print, submit 2-3 supporting photos so the artist can cross-reference facial angles and eye structure.",
        },
        {
          heading: "2. Resolution: Look at the Eyes",
          paragraphs: [
            "You don't need a professional DSLR photograph, but zoom into the subject's eyes on your phone. If you can see the iris color, the catchlight (sparkle), and eyelid contours, the artist has plenty of detail to work with. If the eyes dissolve into pixel blur, look for a sharper alternative.",
          ],
        },
        {
          heading: "3. Communicate Emotion & Atmosphere, Not Just Dimensions",
          paragraphs: [
            "Tell your artist the backstory: Is this an anniversary surprise? A tribute to beloved grandparents? A celebratory graduation gift? Knowing the emotional heart of the piece guides the artist's color palette, brushwork vigor, and background treatment.",
            "Our secure escrow system holds all funds until you review and confirm the artist's progress preview, giving you peace of mind throughout the journey.",
          ],
        },
      ],
      conclusion: "When thoughtful reference photography meets the dedication of a master artist, the resulting artwork becomes an irreplaceable family heirloom treasured for generations.",
    },
  },
  {
    slug: "watercolour-on-cotton-rag-heritage-landscapes",
    title: "Watercolour on 300gsm Cotton Rag: Capturing Luminous Heritage Landscapes",
    subtitle: "Why 100% cotton cold-pressed paper is the soul of expressive, spontaneous watercolour art.",
    excerpt: "Why 100% cotton cold-pressed paper is the soul of expressive watercolour painting, allowing spontaneous wet-on-wet washes and luminous pigment granulation.",
    category: "Techniques",
    tags: ["Watercolour", "Paper", "Landscapes", "Cotton Rag", "Techniques"],
    author: {
      name: "Devendra Singh",
      role: "Watercolorist & Plein-Air Master",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    },
    publishedAt: "October 5, 2026",
    readTime: "6 min read",
    coverImage: "https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?auto=format&fit=crop&w=1200&q=80",
    relatedArtStyles: ["Watercolour"],
    commissionCta: {
      title: "Commission a Heritage Watercolour",
      description: "Capture your ancestral home, travel memory, or sacred landscape in luminous hand-painted watercolour.",
      link: "/commissions/portrait-artists",
      buttonText: "Discover Watercolour Artists",
    },
    content: {
      intro: "Watercolour is renowned as the most unforgiving, yet breathtakingly expressive of all painting mediums. There is no white paint; the light emanating from a master watercolour is the pure white of the paper shining through transparent washes of ground pigment. This unique physics makes the choice of paper just as vital as the artist's brush.",
      sections: [
        {
          heading: "Why 100% Cotton Rag Outclasses Wood Pulp Paper",
          paragraphs: [
            "Commercial sketchpads use wood cellulose paper treated with optical bleaches. Under wet washes, cellulose papers buckle, buckle into ridges, and absorb paint unpredictably, leaving dull blotches.",
            "In contrast, archival 300gsm (140 lb) cold-pressed cotton rag paper is made from pure cotton linters. The interlocking fibers absorb and hold substantial volumes of water without warping, allowing pigments to drift across wet paper in ethereal, atmospheric gradients.",
          ],
        },
        {
          heading: "Granulation: The Poetry of Heavy Earth Pigments",
          paragraphs: [
            "Certain mineral pigments—like French Ultramarine, Cerulean Blue, Raw Umber, and Burnt Sienna—have naturally heavy particles. As water slowly evaporates from cold-pressed paper, these particles settle into the microscopic valleys of the textured paper tooth.",
            "This phenomenon, known as 'granulation', creates an organic stippled texture that breathes lifelike atmospheric vibration into misty Ghat skies, weathered sandstone temples, and tranquil riverbanks.",
          ],
          quote: "In watercolour, water does half the painting. The master's role is simply to guide where the pigment settles.",
        },
      ],
      conclusion: "When framed behind anti-reflective UV acrylic, an original watercolour retains its crisp, luminous morning light for well over a century.",
    },
  },
];

export function getAllBlogPosts(): BlogPost[] {
  return BLOG_POSTS;
}

export function getFeaturedBlogPosts(limit = 3): BlogPost[] {
  const featured = BLOG_POSTS.filter((p) => p.featured);
  if (featured.length >= limit) return featured.slice(0, limit);
  return BLOG_POSTS.slice(0, limit);
}

export function getBlogPostBySlug(slug: string): BlogPost | null {
  return BLOG_POSTS.find((p) => p.slug === slug) || null;
}

export function getBlogCategories(): string[] {
  const cats = new Set(BLOG_POSTS.map((p) => p.category));
  return Array.from(cats);
}

export function getRelatedBlogPosts(currentSlug: string, limit = 3): BlogPost[] {
  const current = getBlogPostBySlug(currentSlug);
  if (!current) return BLOG_POSTS.filter((p) => p.slug !== currentSlug).slice(0, limit);
  
  // Prioritize same category
  const sameCategory = BLOG_POSTS.filter(
    (p) => p.slug !== currentSlug && p.category === current.category
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);

  // Fill remainder from other posts
  const others = BLOG_POSTS.filter(
    (p) => p.slug !== currentSlug && p.category !== current.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}
