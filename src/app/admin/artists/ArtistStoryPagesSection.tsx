"use client";
import React, { useState } from "react";
import {
  BookOpen,
  Upload,
  Plus,
  Trash2,
  ExternalLink,
  Save,
  CheckCircle2,
  Sparkles,
  Palette,
  ShoppingBag,
  Image as ImageIcon,
  User,
  Link as LinkIcon,
  Search,
} from "lucide-react";

interface StoryLink {
  id: string;
  title: string;
  url: string;
  type?: string;
}

interface PortfolioItem {
  id?: number | string;
  title: string;
  image: string;
}

interface Artist {
  id: string;
  slug: string;
  name: string;
  avatar: string;
  coverImage: string;
  studioImage?: string;
  city: string;
  state?: string;
  bio: string;
  story?: string;
  portfolio: PortfolioItem[];
  storyLinks?: StoryLink[];
  status: string;
  mediums?: string[];
  styles?: string[];
  startingPrice?: number;
}

interface Props {
  artists: Artist[];
  onArtistUpdated?: (updated: Artist) => void;
  onArtistCreated?: (created: Artist) => void;
}

export default function ArtistStoryPagesSection({
  artists,
  onArtistUpdated,
  onArtistCreated,
}: Props) {
  const [selectedId, setSelectedId] = useState<string>(artists[0]?.id || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const selectedArtist = artists.find((a) => a.id === selectedId) || artists[0];

  // Keep selected artist & form synced when artists list updates (e.g., newly created profiles)
  React.useEffect(() => {
    if (!selectedId && artists[0]?.id) {
      setSelectedId(artists[0].id);
      setFormData(getArtistFormData(artists[0]));
    }
  }, [artists, selectedId]);

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    city: string;
    state: string;
    avatar: string;
    coverImage: string;
    studioImage: string;
    bio: string;
    story: string;
    portfolio: PortfolioItem[];
    storyLinks: StoryLink[];
  }>(() => getArtistFormData(selectedArtist));

  // Switch selected artist
  const handleSelectArtist = (artist: Artist) => {
    setSelectedId(artist.id);
    setFormData(getArtistFormData(artist));
    setSuccessMsg("");
    setErrorMsg("");
  };

  function getArtistFormData(a?: Artist) {
    if (!a) {
      return {
        name: "",
        city: "",
        state: "",
        avatar: "",
        coverImage: "",
        studioImage: "",
        bio: "",
        story: "",
        portfolio: [],
        storyLinks: [],
      };
    }
    return {
      name: a.name || "",
      city: a.city || "",
      state: a.state || "",
      avatar: a.avatar || "",
      coverImage: a.coverImage || "",
      studioImage: a.studioImage || a.coverImage || "",
      bio: a.bio || "",
      story:
        a.story ||
        "Art has been my lifelong passion and dedicated journey. Trained in traditional fine art atelier methods, my work explores the timeless interplay of light, emotion, and textural honesty. Every canvas or sketch begins with an intimate connection to the subject, preserving genuine heirloom beauty through handcrafted mastery without digital shortcuts.",
      portfolio: Array.isArray(a.portfolio)
        ? a.portfolio.map((item: any, i: number) => ({
            id: typeof item === "object" && item?.id ? item.id : i + 1,
            title: typeof item === "object" && item?.title ? item.title : `Original Piece #${i + 1}`,
            image: typeof item === "string" ? item : (item?.image || ""),
          }))
        : [],
      storyLinks: Array.isArray(a.storyLinks) && a.storyLinks.length > 0
        ? [...a.storyLinks]
        : [
            {
              id: "link-1",
              title: "Commission a Bespoke Portrait",
              url: "/commissions/portrait-artists",
              type: "commission",
            },
            {
              id: "link-2",
              title: "Browse Ready-to-Ship Artworks in Shop",
              url: "/shop",
              type: "product",
            },
          ],
    };
  }

  // Upload handler calling /api/admin/upload
  const handleFileUpload = async (file: File, field: "avatar" | "studioImage" | "newPortfolio") => {
    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: data });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Upload failed");

      if (field === "avatar") {
        setFormData((prev) => ({ ...prev, avatar: result.url }));
      } else if (field === "studioImage") {
        setFormData((prev) => ({ ...prev, studioImage: result.url }));
      } else if (field === "newPortfolio") {
        setFormData((prev) => ({
          ...prev,
          portfolio: [
            ...prev.portfolio,
            { id: Date.now(), title: "Original Artwork", image: result.url },
          ],
        }));
      }
    } catch (err: any) {
      alert(err.message || "File upload failed");
    }
  };

  // Add / Edit / Remove Links
  const handleAddLink = () => {
    const newLink: StoryLink = {
      id: `link_${Date.now()}`,
      title: "Commission Similar Piece",
      url: "/commissions/portrait-artists",
      type: "commission",
    };
    setFormData((prev) => ({
      ...prev,
      storyLinks: [...prev.storyLinks, newLink],
    }));
  };

  const handleUpdateLink = (index: number, patch: Partial<StoryLink>) => {
    setFormData((prev) => {
      const next = [...prev.storyLinks];
      next[index] = { ...next[index], ...patch };
      return { ...prev, storyLinks: next };
    });
  };

  const handleRemoveLink = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      storyLinks: prev.storyLinks.filter((_, i) => i !== index),
    }));
  };

  // Portfolio items
  const handleRemovePortfolio = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      portfolio: prev.portfolio.filter((_, i) => i !== index),
    }));
  };

  const handleUpdatePortfolioTitle = (index: number, title: string) => {
    setFormData((prev) => {
      const next = [...prev.portfolio];
      const cur: any = next[index];
      const image = typeof cur === "string" ? cur : (cur?.image || "");
      const id = typeof cur === "object" && cur?.id ? cur.id : index + 1;
      next[index] = { id, title, image };
      return { ...prev, portfolio: next };
    });
  };

  // Save changes
  const handleSave = async () => {
    if (!selectedArtist) return;
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const payload = {
        name: formData.name,
        city: formData.city,
        state: formData.state,
        avatar: formData.avatar,
        studioImage: formData.studioImage,
        coverImage: formData.studioImage || formData.coverImage,
        bio: formData.bio,
        story: formData.story,
        portfolio: formData.portfolio,
        storyLinks: formData.storyLinks,
      };

      const res = await fetch(`/api/admin/artists/${selectedArtist.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update artist story page");

      setSuccessMsg(`Story page for "${formData.name}" successfully updated!`);
      if (onArtistUpdated && data.artist) {
        onArtistUpdated(data.artist);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const filteredList = artists.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return a.name.toLowerCase().includes(q) || (a.city || "").toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner */}
      <div className="bg-[#FAF8F2] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B99A5B] uppercase tracking-wider mb-1">
            <BookOpen className="w-4 h-4" />
            <span>Artist Story Pages Manager</span>
          </div>
          <h2 className="font-serif text-2xl text-[#171717] dark:text-[#FAF8F5] font-semibold">
            Manage Individual Artist Story Pages
          </h2>
          <p className="text-xs text-[#6F6A60] dark:text-[#A8A29E] mt-1">
            Curate stories, upload photos of the artist and studio, and manage links to specific commission or product pages.
          </p>
        </div>

        {selectedArtist && (
          <a
            href={`/artists/${selectedArtist.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-[#FFFFFF] dark:bg-[#21201B] border border-[#B99A5B] text-[#B99A5B] hover:bg-[#B99A5B] hover:text-[#121110] text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors inline-flex items-center gap-2 shadow-xs shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Live Story Page</span>
          </a>
        )}
      </div>

      {/* Main Split Layout: Left Artist Selector, Right Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Artists List Sidebar */}
        <div className="lg:col-span-4 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
              Registered Artists ({artists.length})
            </span>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6F6A60] dark:text-[#A8A29E] absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Filter artists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2 py-1.5 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs text-[#171717] dark:text-[#FAF8F5] rounded-sm focus:outline-none focus:border-[#B99A5B]"
            />
          </div>

          <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
            {filteredList.map((artist) => {
              const isSelected = artist.id === selectedId;
              const linkCount = Array.isArray(artist.storyLinks) ? artist.storyLinks.length : 2;
              const photoCount = Array.isArray(artist.portfolio) ? artist.portfolio.length : 0;

              return (
                <button
                  key={artist.id}
                  onClick={() => handleSelectArtist(artist)}
                  className={`w-full p-2.5 rounded-sm border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    isSelected
                      ? "bg-[#B99A5B]/15 border-[#B99A5B] shadow-xs"
                      : "bg-[#FAF8F2] dark:bg-[#21201B] border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B]"
                  }`}
                >
                  <img
                    src={artist.avatar || "/logo.png"}
                    alt={artist.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#E8E1D4] dark:border-[#2D2B26] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-sm font-semibold text-[#171717] dark:text-[#FAF8F5] truncate">
                        {artist.name}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] text-[#B99A5B] font-mono font-bold">
                          EDITING
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E] truncate">
                      {artist.city || "India"} • {photoCount} Photos • {linkCount} Links
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Story Page Editor Form */}
        <div className="lg:col-span-8 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md p-6 space-y-6">
          {selectedArtist ? (
            <>
              {/* Form Title & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B99A5B] font-bold block">
                    Curating Story Page For
                  </span>
                  <h3 className="font-serif text-2xl text-[#171717] dark:text-[#FAF8F5] font-bold">
                    {formData.name}
                  </h3>
                  <span className="text-xs text-[#6F6A60] dark:text-[#A8A29E] font-mono">
                    /artists/{selectedArtist.slug}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`/artists/${selectedArtist.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] text-[#6F6A60] dark:text-[#A8A29E] hover:text-[#171717] dark:hover:text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Page</span>
                  </a>

                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-5 py-2 bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] hover:text-[#FAF8F2] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? "Saving..." : "Save Story Page"}</span>
                  </button>
                </div>
              </div>

              {/* Success / Error Messages */}
              {successMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs rounded-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400 text-xs rounded-sm">
                  {errorMsg}
                </div>
              )}

              {/* 1. Artist Photos Section */}
              <div className="space-y-4">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#B99A5B] block border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-1">
                  1. Photos of the Artist and Artwork
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Avatar / Portrait Photo */}
                  <div className="bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] p-4 rounded-md space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
                      Artist Portrait / Avatar
                    </label>
                    <div className="flex items-center gap-3">
                      <img
                        src={formData.avatar || "/logo.png"}
                        alt="Avatar Preview"
                        className="w-16 h-16 rounded-full object-cover border border-[#E8E1D4] dark:border-[#2D2B26] shrink-0"
                      />
                      <div className="space-y-1.5 flex-1">
                        <input
                          type="text"
                          value={formData.avatar}
                          onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                          placeholder="Image URL..."
                          className="w-full px-2.5 py-1.5 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs text-[#171717] dark:text-[#FAF8F5] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] text-[11px] font-medium text-[#171717] dark:text-[#FAF8F5] rounded-sm cursor-pointer transition-colors shadow-xs">
                          <Upload className="w-3 h-3 text-[#B99A5B]" />
                          <span>Upload Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              e.target.files?.[0] && handleFileUpload(e.target.files[0], "avatar")
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Studio / At Work Photo */}
                  <div className="bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] p-4 rounded-md space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
                      Studio / At Work Photo
                    </label>
                    <div className="flex items-center gap-3">
                      <img
                        src={formData.studioImage || formData.avatar || "/logo.png"}
                        alt="Studio Preview"
                        className="w-16 h-16 rounded-md object-cover border border-[#E8E1D4] dark:border-[#2D2B26] shrink-0"
                      />
                      <div className="space-y-1.5 flex-1">
                        <input
                          type="text"
                          value={formData.studioImage}
                          onChange={(e) => setFormData({ ...formData, studioImage: e.target.value })}
                          placeholder="Studio image URL..."
                          className="w-full px-2.5 py-1.5 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs text-[#171717] dark:text-[#FAF8F5] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] hover:border-[#B99A5B] text-[11px] font-medium text-[#171717] dark:text-[#FAF8F5] rounded-sm cursor-pointer transition-colors shadow-xs">
                          <Upload className="w-3 h-3 text-[#B99A5B]" />
                          <span>Upload Studio Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              e.target.files?.[0] && handleFileUpload(e.target.files[0], "studioImage")
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Artwork Portfolio Gallery Photos */}
                <div className="bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] p-4 rounded-md space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
                        Artwork Portfolio Photos ({formData.portfolio.length})
                      </label>
                      <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">
                        Display the artist&rsquo;s handcrafted originals on their story page.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer transition-colors shadow-xs">
                      <Plus className="w-3 h-3" />
                      <span>Add Artwork</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          e.target.files?.[0] && handleFileUpload(e.target.files[0], "newPortfolio")
                        }
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {formData.portfolio.map((item, index) => (
                      <div
                        key={index}
                        className="bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-sm p-2 space-y-1.5 relative group"
                      >
                        <div className="relative aspect-[3/4] rounded-xs overflow-hidden bg-black/5">
                          <img
                            src={typeof item === "string" ? item : item.image}
                            alt={typeof item === "string" ? `Work #${index + 1}` : item.title}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemovePortfolio(index)}
                            className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-xs opacity-80 hover:opacity-100 transition-opacity"
                            title="Remove Photo"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={typeof item === "string" ? `Original #${index + 1}` : item.title}
                          onChange={(e) => handleUpdatePortfolioTitle(index, e.target.value)}
                          placeholder="Artwork Title..."
                          className="w-full px-2 py-1 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] text-[11px] text-[#171717] dark:text-[#FAF8F5] rounded-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2. Artist Introduction & Journey Section */}
              <div className="space-y-4">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#B99A5B] block border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-1">
                  2. Artist Story, Introduction &amp; Background
                </span>

                {/* Introduction / Bio */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
                    Artist Introduction &amp; Background (Short Bio)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Short introductory summary of the artist..."
                    className="w-full p-2.5 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] rounded-sm text-xs text-[#171717] dark:text-[#FAF8F5] placeholder-[#6F6A60]/60 focus:outline-none"
                  />
                </div>

                {/* Artist Story and Journey */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#171717] dark:text-[#FAF8F5]">
                      Artist&rsquo;s Story and Journey (Full Narrative)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          story: `Art has been my lifelong passion and dedicated journey. Trained in traditional fine art atelier methods, my work explores the timeless interplay of light, emotion, and textural honesty.\n\nEvery piece begins with an intimate connection to the subject, preserving genuine heirloom beauty through handcrafted mastery without digital shortcuts. From early sketchbook studies to commissioned legacy portraits across India, each original is treated with profound care and reverence for the craft.`,
                        })
                      }
                      className="text-[10px] text-[#B99A5B] hover:underline"
                    >
                      Use Atelier Story Template
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    value={formData.story}
                    onChange={(e) => setFormData({ ...formData, story: e.target.value })}
                    placeholder="Detailed story explaining their creative journey, training, philosophies, techniques, and heritage..."
                    className="w-full p-3 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] focus:border-[#B99A5B] rounded-sm text-xs text-[#171717] dark:text-[#FAF8F5] placeholder-[#6F6A60]/60 focus:outline-none leading-relaxed"
                  />
                  <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">
                    Separate paragraphs with line breaks. This appears prominently on their dedicated story page.
                  </p>
                </div>
              </div>

              {/* 3. Links to Commission & Product Pages (Multiple links with title) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-1">
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#B99A5B] block">
                      3. Links to Specific Commission &amp; Product Pages
                    </span>
                    <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A29E]">
                      Multiple links allowed with title. Direct customers to their commission form or specific ready-to-ship shop artworks.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddLink}
                    className="px-3 py-1 bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Link</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {formData.storyLinks.map((link, idx) => (
                    <div
                      key={link.id || idx}
                      className="p-3 bg-[#FAF8F2] dark:bg-[#21201B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                    >
                      {/* Link Title */}
                      <div className="sm:col-span-5 space-y-1">
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E]">
                          Link Title
                        </label>
                        <input
                          type="text"
                          value={link.title}
                          onChange={(e) => handleUpdateLink(idx, { title: e.target.value })}
                          placeholder="e.g., Commission an Oil Portrait"
                          className="w-full px-2.5 py-1.5 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs text-[#171717] dark:text-[#FAF8F5] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                        />
                      </div>

                      {/* Destination URL */}
                      <div className="sm:col-span-4 space-y-1">
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E]">
                          Destination URL / Path
                        </label>
                        <input
                          type="text"
                          value={link.url}
                          onChange={(e) => handleUpdateLink(idx, { url: e.target.value })}
                          placeholder="/commissions/portrait-artists or /shop/..."
                          className="w-full px-2.5 py-1.5 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs text-[#171717] dark:text-[#FAF8F5] rounded-sm focus:outline-none focus:border-[#B99A5B]"
                        />
                      </div>

                      {/* Link Type */}
                      <div className="sm:col-span-2 space-y-1">
                        <label className="block text-[10px] font-mono uppercase tracking-wider text-[#6F6A60] dark:text-[#A8A29E]">
                          Category
                        </label>
                        <select
                          value={link.type || "commission"}
                          onChange={(e) =>
                            handleUpdateLink(idx, {
                              type: e.target.value as "commission" | "product" | "custom",
                            })
                          }
                          className="w-full px-2 py-1.5 bg-[#FFFFFF] dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] text-xs text-[#171717] dark:text-[#FAF8F5] rounded-sm focus:outline-none focus:border-[#B99A5B] cursor-pointer"
                        >
                          <option value="commission">Commission</option>
                          <option value="product">Product / Shop</option>
                          <option value="custom">Custom</option>
                        </select>
                      </div>

                      {/* Delete Button */}
                      <div className="sm:col-span-1 flex justify-end pt-3 sm:pt-4">
                        <button
                          type="button"
                          onClick={() => handleRemoveLink(idx)}
                          className="p-1.5 text-red-500 hover:text-red-700 transition-colors"
                          title="Remove Link"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {formData.storyLinks.length === 0 && (
                    <div className="p-4 bg-[#FAF8F2] dark:bg-[#21201B] border border-dashed border-[#E8E1D4] dark:border-[#2D2B26] rounded-md text-center">
                      <p className="text-xs text-[#6F6A60] dark:text-[#A8A29E]">
                        No links added yet. Click &ldquo;Add Link&rdquo; to add custom pathways to their commission or shop pages.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Save Bar */}
              <div className="pt-4 border-t border-[#E8E1D4] dark:border-[#2D2B26] flex items-center justify-end gap-3">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-6 py-2.5 bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] hover:text-[#FAF8F2] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors flex items-center gap-2 shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? "Saving Changes..." : "Save Story Page"}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="py-20 text-center text-[#6F6A60] dark:text-[#A8A29E]">
              Select an artist on the left to edit their story page.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
