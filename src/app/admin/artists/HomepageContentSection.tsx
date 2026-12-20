"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Save,
  RotateCcw,
  Upload,
  ExternalLink,
  Eye,
  Check,
  AlertCircle,
  Palette,
  Image as ImageIcon,
  Type,
  Layers,
  ArrowUpRight,
  Plus,
  Trash2,
} from "lucide-react";
import { emitLiveSync } from "@/lib/liveSync";

interface Props {
  artists: any[];
  showBanner: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export default function HomepageContentSection({ artists, showBanner }: Props) {
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [content, setContent] = useState<any>(null);
  const [activeSubTab, setActiveSubTab] = useState<'hero' | 'about' | 'pathways' | 'letstalk' | 'artstyles'>('hero');

  useEffect(() => {
    fetch('/api/admin/homepage-content')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.content) {
          setContent(data.content);
        }
      })
      .catch((err) => {
        showBanner('error', 'Failed to load homepage content configuration.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, targetPath: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(targetPath);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to upload image');
      }

      // Update nested state
      updateNestedField(targetPath, data.url);
      showBanner('success', 'Image uploaded successfully!');
    } catch (err: any) {
      showBanner('error', err.message || 'Image upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const handleAddPathwayImage = async (e: React.ChangeEvent<HTMLInputElement>, pathwayKey: 'p1Images' | 'p2Images') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const targetPath = `pathways.${pathwayKey}`;
    setUploadingField(targetPath);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to upload image');
      }
      setContent((prev: any) => {
        if (!prev) return prev;
        const clone = JSON.parse(JSON.stringify(prev));
        if (!clone.pathways) clone.pathways = {};
        const existing = Array.isArray(clone.pathways[pathwayKey]) ? clone.pathways[pathwayKey] : [];
        clone.pathways[pathwayKey] = [...existing, data.url];
        return clone;
      });
      showBanner('success', 'Pathway photo uploaded successfully!');
    } catch (err: any) {
      showBanner('error', err.message || 'Image upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const handleRemovePathwayImage = (pathwayKey: 'p1Images' | 'p2Images', idx: number) => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      if (!clone.pathways || !Array.isArray(clone.pathways[pathwayKey])) return prev;
      clone.pathways[pathwayKey] = clone.pathways[pathwayKey].filter((_: any, i: number) => i !== idx);
      return clone;
    });
  };

  const handleArtStylePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fieldKey = `artStyles.${index}.image`;
    setUploadingField(fieldKey);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to upload image');
      }
      setContent((prev: any) => {
        if (!prev) return prev;
        const clone = JSON.parse(JSON.stringify(prev));
        if (!Array.isArray(clone.artStyles)) clone.artStyles = [];
        if (clone.artStyles[index]) {
          clone.artStyles[index].image = data.url;
        }
        return clone;
      });
      showBanner('success', `Art Style #${index + 1} photo uploaded! Click Save Elements to publish.`);
    } catch (err: any) {
      showBanner('error', err.message || 'Image upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const handleAddArtStyle = () => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      const list = Array.isArray(clone.artStyles) ? clone.artStyles : [];
      const nextIdx = list.length + 1;
      clone.artStyles = [
        ...list,
        {
          id: `custom-style-${nextIdx}`,
          name: `New Style ${nextIdx}`,
          tagline: 'Bespoke handmade portrait artistry crafted from your reference photos',
          image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80',
          keywords: ['custom'],
        },
      ];
      return clone;
    });
  };

  const handleUpdateArtStyle = (index: number, field: string, value: any) => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      if (!Array.isArray(clone.artStyles) || !clone.artStyles[index]) return prev;
      clone.artStyles[index][field] = value;
      return clone;
    });
  };

  const handleRemoveArtStyle = (index: number) => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      if (!Array.isArray(clone.artStyles)) return prev;
      clone.artStyles = clone.artStyles.filter((_: any, i: number) => i !== index);
      return clone;
    });
  };

  const updateNestedField = (pathStr: string, value: any) => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      const parts = pathStr.split('.');
      let curr = clone;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!curr[parts[i]]) curr[parts[i]] = {};
        curr = curr[parts[i]];
      }
      curr[parts[parts.length - 1]] = value;
      return clone;
    });
  };

  const handleSave = async () => {
    if (!content) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/homepage-content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save changes');
      }

      setContent(data.content);
      emitLiveSync(['homepage']);
      showBanner('success', 'Homepage content & hero elements saved successfully! Check the main page.');
    } catch (err: any) {
      showBanner('error', err.message || 'Error saving homepage elements');
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefaults = () => {
    if (!confirm('Are you sure you want to reset homepage elements to standard brand defaults?')) return;
    fetch('/api/admin/homepage-content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setContent(data.content);
          emitLiveSync(['homepage']);
          showBanner('success', 'Homepage content reset to defaults.');
        }
      })
      .catch(() => {
        showBanner('error', 'Failed to reset homepage content.');
      });
  };

  const addHeroCard = () => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      if (!clone.hero) clone.hero = {};
      if (!Array.isArray(clone.hero.heroCards)) {
        clone.hero.heroCards = clone.hero.heroCard?.image
          ? [{ id: 'card-1', image: clone.hero.heroCard.image, title: clone.hero.heroCard.title || 'Featured Artwork' }]
          : [];
      }
      clone.hero.heroCards.push({
        id: `hero_card_${Date.now()}`,
        image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1400&q=85',
        title: 'Featured Artwork',
      });
      return clone;
    });
    showBanner('info', 'Added new hero artwork card. Click Save Elements to publish.');
  };

  const removeHeroCard = (index: number) => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      if (Array.isArray(clone.hero?.heroCards)) {
        clone.hero.heroCards.splice(index, 1);
      }
      return clone;
    });
    showBanner('info', 'Removed hero card. Click Save Elements to publish.');
  };

  const updateHeroCardField = (index: number, field: string, value: string) => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      if (!clone.hero) clone.hero = {};
      if (!Array.isArray(clone.hero.heroCards)) {
        clone.hero.heroCards = clone.hero.heroCard?.image
          ? [{ id: 'card-1', image: clone.hero.heroCard.image, title: clone.hero.heroCard.title || 'Featured Artwork' }]
          : [];
      }
      if (clone.hero.heroCards[index]) {
        clone.hero.heroCards[index][field] = value;
      }
      return clone;
    });
  };

  const addFloatingAvatar = () => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      if (!clone.hero) clone.hero = {};
      if (!Array.isArray(clone.hero.floatingAvatars) || clone.hero.floatingAvatars.length === 0) {
        clone.hero.floatingAvatars = [
          {
            id: "avatar_left",
            position: "left-center",
            artistSlug: clone.hero.leftArtist?.artistSlug || "ananya-sharma",
            customImageUrl: clone.hero.leftArtist?.customImageUrl || "",
            customName: clone.hero.leftArtist?.customName || "Ananya S.",
            customRole: clone.hero.leftArtist?.customRole || "Master Portraitist",
            ringColor: "#F97316",
          },
          {
            id: "avatar_right",
            position: "right-center",
            artistSlug: clone.hero.rightArtist?.artistSlug || "rohan-mehta",
            customImageUrl: clone.hero.rightArtist?.customImageUrl || "",
            customName: clone.hero.rightArtist?.customName || "Rohan M.",
            customRole: clone.hero.rightArtist?.customRole || "Oil & Charcoal Realist",
            ringColor: "#F97316",
          },
        ];
      }

      const existingPositions = clone.hero.floatingAvatars.map((a: any) => a.position);
      const allPositions = ["top-left", "top-right", "bottom-left", "bottom-right", "left-center", "right-center"];
      const nextPos = allPositions.find((p: string) => !existingPositions.includes(p)) || "top-left";
      const ringPalette = ["#F97316", "#EAB308", "#10B981", "#8B5CF6", "#F43F5E", "#0EA5E9"];
      const nextRing = ringPalette[clone.hero.floatingAvatars.length % ringPalette.length];

      clone.hero.floatingAvatars.push({
        id: `avatar_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        position: nextPos,
        artistSlug: artists[0]?.slug || "",
        customImageUrl: "",
        customName: "",
        customRole: "",
        ringColor: nextRing,
      });

      return clone;
    });
    showBanner('info', 'Added new floating avatar! Select an artist or enter a photo URL, then click Save.');
  };

  const removeFloatingAvatar = (index: number) => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      if (!Array.isArray(clone.hero?.floatingAvatars)) {
        clone.hero.floatingAvatars = [
          {
            id: "avatar_left",
            position: "left-center",
            artistSlug: clone.hero?.leftArtist?.artistSlug || "ananya-sharma",
            customImageUrl: clone.hero?.leftArtist?.customImageUrl || "",
            customName: clone.hero?.leftArtist?.customName || "Ananya S.",
            customRole: clone.hero?.leftArtist?.customRole || "Master Portraitist",
            ringColor: "#F97316",
          },
          {
            id: "avatar_right",
            position: "right-center",
            artistSlug: clone.hero?.rightArtist?.artistSlug || "rohan-mehta",
            customImageUrl: clone.hero?.rightArtist?.customImageUrl || "",
            customName: clone.hero?.rightArtist?.customName || "Rohan M.",
            customRole: clone.hero?.rightArtist?.customRole || "Oil & Charcoal Realist",
            ringColor: "#F97316",
          },
        ];
      }
      clone.hero.floatingAvatars.splice(index, 1);
      return clone;
    });
    showBanner('info', 'Removed floating avatar. Click Save Elements to publish changes.');
  };

  const updateFloatingAvatar = (index: number, field: string, value: any) => {
    setContent((prev: any) => {
      if (!prev) return prev;
      const clone = JSON.parse(JSON.stringify(prev));
      if (!clone.hero) clone.hero = {};
      if (!Array.isArray(clone.hero.floatingAvatars)) {
        clone.hero.floatingAvatars = [
          {
            id: "avatar_left",
            position: "left-center",
            artistSlug: clone.hero?.leftArtist?.artistSlug || "ananya-sharma",
            customImageUrl: clone.hero?.leftArtist?.customImageUrl || "",
            customName: clone.hero?.leftArtist?.customName || "Ananya S.",
            customRole: clone.hero?.leftArtist?.customRole || "Master Portraitist",
            ringColor: "#F97316",
          },
          {
            id: "avatar_right",
            position: "right-center",
            artistSlug: clone.hero?.rightArtist?.artistSlug || "rohan-mehta",
            customImageUrl: clone.hero?.rightArtist?.customImageUrl || "",
            customName: clone.hero?.rightArtist?.customName || "Rohan M.",
            customRole: clone.hero?.rightArtist?.customRole || "Oil & Charcoal Realist",
            ringColor: "#F97316",
          },
        ];
      }
      if (clone.hero.floatingAvatars[index]) {
        clone.hero.floatingAvatars[index][field] = value;

        // Backward compatibility sync with leftArtist & rightArtist
        if (clone.hero.floatingAvatars[index].position === 'left-center') {
          if (!clone.hero.leftArtist) clone.hero.leftArtist = {};
          if (field === 'artistSlug') clone.hero.leftArtist.artistSlug = value;
          if (field === 'customImageUrl') clone.hero.leftArtist.customImageUrl = value;
          if (field === 'customName') clone.hero.leftArtist.customName = value;
          if (field === 'customRole') clone.hero.leftArtist.customRole = value;
        } else if (clone.hero.floatingAvatars[index].position === 'right-center') {
          if (!clone.hero.rightArtist) clone.hero.rightArtist = {};
          if (field === 'artistSlug') clone.hero.rightArtist.artistSlug = value;
          if (field === 'customImageUrl') clone.hero.rightArtist.customImageUrl = value;
          if (field === 'customName') clone.hero.rightArtist.customName = value;
          if (field === 'customRole') clone.hero.rightArtist.customRole = value;
        }
      }
      return clone;
    });
  };

  const handleFloatingAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fieldKey = `hero.floatingAvatars.${index}.customImageUrl`;
    setUploadingField(fieldKey);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to upload image');
      }

      updateFloatingAvatar(index, 'customImageUrl', data.url);
      showBanner('success', `Avatar #${index + 1} photo uploaded successfully!`);
    } catch (err: any) {
      showBanner('error', err.message || 'Image upload failed');
    } finally {
      setUploadingField(null);
    }
  };



  if (loading) {
    return (
      <div className="p-12 text-center text-[#6F6A60] font-mono text-sm">
        <Sparkles className="w-6 h-6 animate-spin mx-auto mb-2 text-[#B99A5B]" />
        Loading homepage content settings...
      </div>
    );
  }

  if (!content) {
    return (
      <div className="p-8 text-center text-red-600">
        Could not load homepage content. Please refresh the page.
      </div>
    );
  }

  // Pre-calculated live previews & floating avatars list
  const floatingList: any[] = Array.isArray(content.hero?.floatingAvatars) && content.hero.floatingAvatars.length > 0
    ? content.hero.floatingAvatars
    : [
        {
          id: "avatar_left",
          position: "left-center",
          artistSlug: content.hero?.leftArtist?.artistSlug || "ananya-sharma",
          customImageUrl: content.hero?.leftArtist?.customImageUrl || "",
          customName: content.hero?.leftArtist?.customName || "Ananya S.",
          customRole: content.hero?.leftArtist?.customRole || "Master Portraitist",
          ringColor: "#F97316",
        },
        {
          id: "avatar_right",
          position: "right-center",
          artistSlug: content.hero?.rightArtist?.artistSlug || "rohan-mehta",
          customImageUrl: content.hero?.rightArtist?.customImageUrl || "",
          customName: content.hero?.rightArtist?.customName || "Rohan M.",
          customRole: content.hero?.rightArtist?.customRole || "Oil & Charcoal Realist",
          ringColor: "#F97316",
        },
      ];

  const leftArtistMatch = artists.find(
    (a) => a.slug === content.hero?.leftArtist?.artistSlug || a.id === content.hero?.leftArtist?.artistSlug
  );
  const effectiveLeftAvatar =
    content.hero?.leftArtist?.customImageUrl?.trim() ||
    leftArtistMatch?.avatar ||
    leftArtistMatch?.cover_image ||
    content.resolved?.hero?.leftImage;

  const rightArtistMatch = artists.find(
    (a) => a.slug === content.hero?.rightArtist?.artistSlug || a.id === content.hero?.rightArtist?.artistSlug
  );
  const effectiveRightAvatar =
    content.hero?.rightArtist?.customImageUrl?.trim() ||
    rightArtistMatch?.avatar ||
    rightArtistMatch?.cover_image ||
    content.resolved?.hero?.rightImage;

  return (
    <div className="space-y-6">
      
      {/* Top Action Bar */}
      <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-4 sm:p-6 rounded-lg shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 mb-1">
            <span className="tag-mustard text-[10px]">OWNER CONTROL</span>
            <span className="tag-sky text-[10px]">LIVE HOMEPAGE</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#121110] dark:text-[#FAF8F5]">
            Homepage Elements &amp; Hero Content Editor
          </h2>
          <p className="text-xs sm:text-sm text-[#6F6A60] dark:text-[#A8A196] mt-0.5">
            Directly customize text, stickers, buttons, and bind hero avatars to registered artists or upload custom photos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Link
            href="/"
            target="_blank"
            className="px-3.5 py-2 border border-[#E8E1D4] dark:border-[#2D2B26] hover:bg-[#FAF8F5] dark:hover:bg-[#20201D] text-xs font-mono font-bold uppercase rounded text-[#121110] dark:text-[#FAF8F5] inline-flex items-center gap-1.5 transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleResetToDefaults}
            className="px-3.5 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-mono font-bold uppercase rounded inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Reset all homepage texts and photos to defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 bg-[#B99A5B] hover:bg-[#A38344] text-[#121110] text-xs font-mono font-bold uppercase rounded shadow-sm inline-flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <Sparkles className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saving ? 'Saving...' : 'Save Elements'}</span>
          </button>
        </div>
      </div>

      {/* Sub-Tab Navigation */}
      <div className="flex border-b border-[#E8E1D4] dark:border-[#2D2B26] gap-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('hero')}
          className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'hero'
              ? 'border-[#B99A5B] text-[#B99A5B]'
              : 'border-transparent text-[#6F6A60] hover:text-[#121110] dark:text-[#A8A196]'
          }`}
        >
          1. Hero Section &amp; Avatars
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('about')}
          className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'about'
              ? 'border-[#B99A5B] text-[#B99A5B]'
              : 'border-transparent text-[#6F6A60] hover:text-[#121110] dark:text-[#A8A196]'
          }`}
        >
          2. About Page &amp; Atelier Story
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('pathways')}
          className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'pathways'
              ? 'border-[#B99A5B] text-[#B99A5B]'
              : 'border-transparent text-[#6F6A60] hover:text-[#121110] dark:text-[#A8A196]'
          }`}
        >
          3. Explore Pathways (File Folders)
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('letstalk')}
          className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'letstalk'
              ? 'border-[#B99A5B] text-[#B99A5B]'
              : 'border-transparent text-[#6F6A60] hover:text-[#121110] dark:text-[#A8A196]'
          }`}
        >
          4. &quot;Let&apos;s Talk&quot; Section
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('artstyles')}
          className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
            activeSubTab === 'artstyles'
              ? 'border-[#B99A5B] text-[#B99A5B]'
              : 'border-transparent text-[#6F6A60] hover:text-[#121110] dark:text-[#A8A196]'
          }`}
        >
          5. Art Styles Cards ({Array.isArray(content?.artStyles) ? content.artStyles.length : 6})
        </button>
      </div>

      {/* =========================================================================
          TAB 1: HERO SECTION & FLOATING AVATARS
          ========================================================================= */}
      {activeSubTab === 'hero' && (
        <div className="space-y-6">
          
          {/* Section 1A: Floating Artist Avatars Dynamic Management */}
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#B99A5B]" />
                  <span>Floating Hero Artist Avatars</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#FAF8F5] dark:bg-[#20201D] border border-[#E8E1D4] dark:border-[#2D2B26] text-[#6F6A60] dark:text-[#A8A196]">
                    {floatingList.length} Active
                  </span>
                </h3>
                <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] mt-0.5">
                  Link avatars to published artists or upload custom photos. Use the &ldquo;+ Add Floating Avatar&rdquo; button to place more floating artist portraits anywhere across the hero!
                </p>
              </div>

              <button
                type="button"
                onClick={addFloatingAvatar}
                className="px-4 py-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] text-xs font-mono font-bold uppercase rounded-lg shadow-xs inline-flex items-center gap-2 transition-all cursor-pointer hover:scale-[1.02] active:scale-95 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Floating Avatar</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {floatingList.map((avatar: any, index: number) => {
                const match = artists.find(
                  (a) => a.slug === avatar.artistSlug || a.id === avatar.artistSlug
                );
                const effectivePreview =
                  avatar.customImageUrl?.trim() ||
                  match?.avatar ||
                  match?.cover_image ||
                  (index % 2 === 0
                    ? "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80"
                    : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80");
                const currentRing = avatar.ringColor || "#F97316";

                return (
                  <div
                    key={avatar.id || index}
                    className="p-4 border border-[#E8E1D4] dark:border-[#2D2B26] rounded-lg bg-[#FAF8F5] dark:bg-[#1F1E1B] space-y-4 relative group"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between pb-2 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold uppercase text-[#121110] dark:text-[#FAF8F5]">
                          Avatar #{index + 1}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] text-[#6F6A60] dark:text-[#A8A196]">
                          {avatar.position || "left-center"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Live Avatar Preview Circle */}
                        <div
                          className="w-10 h-10 rounded-full overflow-hidden bg-white shadow-xs transition-transform group-hover:scale-105"
                          style={{
                            border: `3px solid ${currentRing}`,
                            boxShadow: `0 4px 12px -2px ${currentRing}50`
                          }}
                        >
                          <img
                            src={effectivePreview}
                            alt={`Avatar #${index + 1} Preview`}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Remove / Delete Button */}
                        <button
                          type="button"
                          onClick={() => removeFloatingAvatar(index)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 rounded transition-colors cursor-pointer"
                          title="Remove this avatar"
                          aria-label={`Remove avatar ${index + 1}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Position and Ring Color Selector */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                          Screen Position:
                        </label>
                        <select
                          value={avatar.position || "left-center"}
                          onChange={(e) => updateFloatingAvatar(index, 'position', e.target.value)}
                          className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                        >
                          <option value="left-center">Left Margin (Center)</option>
                          <option value="right-center">Right Margin (Center)</option>
                          <option value="top-left">Top-Left Corner</option>
                          <option value="top-right">Top-Right Corner</option>
                          <option value="bottom-left">Bottom-Left Corner</option>
                          <option value="bottom-right">Bottom-Right Corner</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                          Ring Accent Color:
                        </label>
                        <div className="flex items-center gap-1.5 pt-1">
                          {[
                            { label: "Orange", hex: "#F97316" },
                            { label: "Gold", hex: "#EAB308" },
                            { label: "Emerald", hex: "#10B981" },
                            { label: "Rose", hex: "#F43F5E" },
                            { label: "Purple", hex: "#8B5CF6" },
                            { label: "Sky", hex: "#0EA5E9" },
                          ].map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              onClick={() => updateFloatingAvatar(index, 'ringColor', c.hex)}
                              title={c.label}
                              className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                                currentRing === c.hex
                                  ? "scale-110 ring-2 ring-offset-1 ring-[#121110] dark:ring-[#FAF8F5]"
                                  : "border-white dark:border-[#141412] hover:scale-105"
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bind to Artist Profile */}
                    <div>
                      <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                        Bind to Artist Profile:
                      </label>
                      <select
                        value={avatar.artistSlug || ""}
                        onChange={(e) => updateFloatingAvatar(index, 'artistSlug', e.target.value)}
                        className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                      >
                        <option value="">-- Custom (No Artist Binding) --</option>
                        {artists.map((a) => (
                          <option key={a.id} value={a.slug}>
                            {a.name} ({a.city || 'Artist'}) {a.status !== 'published' ? `[${a.status}]` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Custom Photo URL + Upload */}
                    <div>
                      <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                        Custom Photo URL (Overrides Artist Avatar if filled):
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="https://..."
                          value={avatar.customImageUrl || ""}
                          onChange={(e) => updateFloatingAvatar(index, 'customImageUrl', e.target.value)}
                          className="flex-1 text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                        />
                        <label className="px-3 py-1.5 bg-[#121110] text-[#FAF8F5] text-xs font-mono font-bold rounded cursor-pointer hover:bg-black transition-colors flex items-center gap-1 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingField === `hero.floatingAvatars.${index}.customImageUrl` ? '...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFloatingAvatarUpload(e, index)}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Display Tag & Role */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-mono text-[#6F6A60] dark:text-[#A8A196] mb-1">
                          Display Tag Label:
                        </label>
                        <input
                          type="text"
                          value={avatar.customName || ""}
                          placeholder={match?.name ? `${match.name.split(' ')[0]} ↗` : "Artist ↗"}
                          onChange={(e) => updateFloatingAvatar(index, 'customName', e.target.value)}
                          className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono text-[#6F6A60] dark:text-[#A8A196] mb-1">
                          Role / Subtitle:
                        </label>
                        <input
                          type="text"
                          value={avatar.customRole || ""}
                          placeholder="Master Artisan"
                          onChange={(e) => updateFloatingAvatar(index, 'customRole', e.target.value)}
                          className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Empty state if all avatars deleted */}
            {floatingList.length === 0 && (
              <div className="p-8 text-center border-2 border-dashed border-[#E8E1D4] dark:border-[#2D2B26] rounded-lg">
                <Palette className="w-8 h-8 text-[#B99A5B] mx-auto mb-2 opacity-50" />
                <p className="text-sm font-bold text-[#121110] dark:text-[#FAF8F5]">No Floating Avatars Configured</p>
                <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] mt-1 mb-4">Click below to add your first floating hero avatar.</p>
                <button
                  type="button"
                  onClick={addFloatingAvatar}
                  className="px-4 py-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] text-xs font-mono font-bold uppercase rounded-lg shadow-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Floating Avatar</span>
                </button>
              </div>
            )}
          </div>

          {/* Section 1B: Hero Typography & Text Elements */}
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
              <Type className="w-4 h-4 text-[#B99A5B]" />
              <span>Hero Headings, Brand Box &amp; Statement</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Top Cursive Script ("curated atelier"):
                </label>
                <input
                  type="text"
                  value={content.hero?.badgeScript || ""}
                  onChange={(e) => updateNestedField('hero.badgeScript', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Framed Center Box ("ARTISTE VIVA"):
                </label>
                <input
                  type="text"
                  value={content.hero?.mainBrandTitle || ""}
                  onChange={(e) => updateNestedField('hero.mainBrandTitle', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Main Headline Statement (Large headline under box):
                </label>
                <input
                  type="text"
                  value={content.hero?.headline || ""}
                  onChange={(e) => updateNestedField('hero.headline', e.target.value)}
                  className="w-full text-sm p-2.5 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Status Line (Monospace bar below box):
                </label>
                <input
                  type="text"
                  value={content.hero?.statusLine || ""}
                  onChange={(e) => updateNestedField('hero.statusLine', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 1B: Hero Featured Artwork Card Management */}
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E1D4] dark:border-[#2D2B26]">
              <div>
                <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#B99A5B]" />
                  <span>Featured Hero Artwork Card</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FEF08A] text-[#713F12] font-bold">
                    HERO CENTREPIECE
                  </span>
                </h3>
                <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] mt-0.5">
                  Manage the prominent artwork card displayed directly below the Artiste Viva centre box. Supports sharp rectangular framing, interactive zoom, and provenance companion notes.
                </p>
              </div>

              {/* Artwork Preview Thumbnail */}
              {content.hero?.heroCard?.image && (
                <div className="w-16 h-12 rounded border border-[#121110] overflow-hidden shrink-0 shadow-xs">
                  <img
                    src={content.hero?.heroCard?.image}
                    alt={content.hero?.heroCard?.title || "Hero artwork"}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Multi-Card Carousel Manager (Auto-Advancing Slides) */}
            <div className="p-4 bg-[#FAF8F5] dark:bg-[#1C1A17] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-md space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#121110] dark:text-[#FAF8F5] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>Auto-Advancing Hero Artwork Cards</span>
                  </h4>
                  <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A196]">
                    Add multiple artwork images. The hero carousel automatically cycles through these cards every 4 seconds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addHeroCard}
                  className="px-2.5 py-1.5 bg-[#FACC15] hover:bg-[#EAB308] text-[#121110] border border-[#121110] text-xs font-mono font-bold uppercase rounded cursor-pointer transition-colors"
                >
                  + Add Card
                </button>
              </div>

              <div className="space-y-3 pt-2">
                {(Array.isArray(content.hero?.heroCards) && content.hero.heroCards.length > 0
                  ? content.hero.heroCards
                  : [
                      { id: "1", image: content.hero?.heroCard?.image || "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1400&q=85", title: "Artwork 1" }
                    ]
                ).map((card: any, idx: number) => (
                  <div key={card.id || idx} className="flex items-center gap-3 p-3 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded shadow-2xs">
                    <div className="w-12 h-16 rounded border border-[#121110] overflow-hidden shrink-0 bg-neutral-100">
                      {card.image && (
                        <img src={card.image} alt={card.title || "Hero artwork"} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={card.title || ""}
                        onChange={(e) => updateHeroCardField(idx, 'title', e.target.value)}
                        placeholder="Artwork title / note"
                        className="text-xs p-1.5 bg-[#FAF8F5] dark:bg-[#1A1816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-medium"
                      />
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={card.image || ""}
                          onChange={(e) => updateHeroCardField(idx, 'image', e.target.value)}
                          placeholder="Image URL https://..."
                          className="flex-1 text-xs p-1.5 bg-[#FAF8F5] dark:bg-[#1A1816] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                        />
                        <label className="px-2 py-1 bg-[#121110] text-[#FAF8F5] text-[10px] font-mono font-bold uppercase rounded cursor-pointer hover:bg-black transition-colors flex items-center shrink-0">
                          <Upload className="w-3 h-3" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const formData = new FormData();
                              formData.append('file', file);
                              try {
                                const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
                                const data = await res.json();
                                if (data.success && data.url) {
                                  updateHeroCardField(idx, 'image', data.url);
                                }
                              } catch {}
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                    {content.hero?.heroCards?.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeHeroCard(idx)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 cursor-pointer"
                        title="Remove Card"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Artwork Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Artwork Title:
                </label>
                <input
                  type="text"
                  value={content.hero?.heroCard?.title || ""}
                  onChange={(e) => updateNestedField('hero.heroCard.title', e.target.value)}
                  placeholder="e.g. Grandfather Legacy Study"
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Badge Label (Top-Left Pill):
                </label>
                <input
                  type="text"
                  value={content.hero?.heroCard?.badge || ""}
                  onChange={(e) => updateNestedField('hero.heroCard.badge', e.target.value)}
                  placeholder="e.g. Bespoke Heirloom"
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Artist Name:
                </label>
                <input
                  type="text"
                  value={content.hero?.heroCard?.artist || ""}
                  onChange={(e) => updateNestedField('hero.heroCard.artist', e.target.value)}
                  placeholder="e.g. Ananya Sharma"
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Artist Slug / Profile Link:
                </label>
                <div className="flex gap-2">
                  <select
                    value={content.hero?.heroCard?.artistSlug || ""}
                    onChange={(e) => {
                      const selectedSlug = e.target.value;
                      updateNestedField('hero.heroCard.artistSlug', selectedSlug);
                      const matched = artists.find(a => a.slug === selectedSlug || a.id === selectedSlug);
                      if (matched) {
                        updateNestedField('hero.heroCard.artist', matched.name);
                        if (matched.city) updateNestedField('hero.heroCard.city', matched.city);
                      }
                    }}
                    className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded max-w-[180px]"
                  >
                    <option value="">Select Artist...</option>
                    {artists.map((a: any) => (
                      <option key={a.id || a.slug} value={a.slug || a.id}>
                        {a.name} ({a.city || 'India'})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={content.hero?.heroCard?.artistSlug || ""}
                    onChange={(e) => updateNestedField('hero.heroCard.artistSlug', e.target.value)}
                    placeholder="or type custom slug"
                    className="flex-1 text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  City / Location:
                </label>
                <input
                  type="text"
                  value={content.hero?.heroCard?.city || ""}
                  onChange={(e) => updateNestedField('hero.heroCard.city', e.target.value)}
                  placeholder="e.g. Delhi NCR"
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Medium & Technique:
                </label>
                <input
                  type="text"
                  value={content.hero?.heroCard?.medium || ""}
                  onChange={(e) => updateNestedField('hero.heroCard.medium', e.target.value)}
                  placeholder="e.g. Charcoal & Graphite on Archival Cotton"
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Price / Commission Rate:
                </label>
                <input
                  type="text"
                  value={content.hero?.heroCard?.price || ""}
                  onChange={(e) => updateNestedField('hero.heroCard.price', e.target.value)}
                  placeholder="e.g. From ₹1,800"
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Turnaround / Delivery Time:
                </label>
                <input
                  type="text"
                  value={content.hero?.heroCard?.turnaround || ""}
                  onChange={(e) => updateNestedField('hero.heroCard.turnaround', e.target.value)}
                  placeholder="e.g. 5–7 Days Delivery"
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>
            </div>

            {/* Artwork Image Upload & Direct URL */}
            <div className="pt-2">
              <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                Artwork Image URL or Upload:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={content.hero?.heroCard?.image || ""}
                  onChange={(e) => updateNestedField('hero.heroCard.image', e.target.value)}
                  placeholder="https://..."
                  className="flex-1 text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
                <label className="px-3 py-2 bg-[#121110] dark:bg-[#FAF8F5] text-[#FAF8F5] dark:text-[#121110] text-xs font-mono font-bold uppercase rounded cursor-pointer hover:bg-[#B99A5B] dark:hover:bg-[#B99A5B] transition-colors flex items-center gap-1.5 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingField === 'hero.heroCard.image' ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'hero.heroCard.image')}
                    className="hidden"
                    disabled={uploadingField !== null}
                  />
                </label>
              </div>
            </div>

            {/* Companion Notes (Polaroid & Provenance Badges) */}
            <div className="pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26] space-y-4">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#121110] dark:text-[#FAF8F5] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Companion Provenance Notes</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Note 1 */}
                <div className="p-3 bg-[#FAF8F5] dark:bg-[#1F1E1B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#F59E0B] block">
                    Companion Note 1 (Top-Right Note)
                  </span>
                  <div>
                    <label className="block text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196]">Pill Label:</label>
                    <input
                      type="text"
                      value={content.hero?.heroCard?.companion1?.pill || ""}
                      onChange={(e) => updateNestedField('hero.heroCard.companion1.pill', e.target.value)}
                      placeholder="e.g. 100% Free Revisions"
                      className="w-full text-xs p-1.5 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196]">Title:</label>
                    <input
                      type="text"
                      value={content.hero?.heroCard?.companion1?.title || ""}
                      onChange={(e) => updateNestedField('hero.heroCard.companion1.title', e.target.value)}
                      placeholder="e.g. Hand-Drawn Charcoal"
                      className="w-full text-xs p-1.5 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196]">Subtitle:</label>
                    <input
                      type="text"
                      value={content.hero?.heroCard?.companion1?.subtitle || ""}
                      onChange={(e) => updateNestedField('hero.heroCard.companion1.subtitle', e.target.value)}
                      placeholder="e.g. Vintage photo to heirloom"
                      className="w-full text-xs p-1.5 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                    />
                  </div>
                </div>

                {/* Note 2 */}
                <div className="p-3 bg-[#FAF8F5] dark:bg-[#1F1E1B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#2563EB] block">
                    Companion Note 2 (Bottom-Left Note)
                  </span>
                  <div>
                    <label className="block text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196]">Pill Label:</label>
                    <input
                      type="text"
                      value={content.hero?.heroCard?.companion2?.pill || ""}
                      onChange={(e) => updateNestedField('hero.heroCard.companion2.pill', e.target.value)}
                      placeholder="e.g. AV Certified"
                      className="w-full text-xs p-1.5 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196]">Title:</label>
                    <input
                      type="text"
                      value={content.hero?.heroCard?.companion2?.title || ""}
                      onChange={(e) => updateNestedField('hero.heroCard.companion2.title', e.target.value)}
                      placeholder="e.g. 300gsm Cotton Rag"
                      className="w-full text-xs p-1.5 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[#6F6A60] dark:text-[#A8A196]">Subtitle:</label>
                    <input
                      type="text"
                      value={content.hero?.heroCard?.companion2?.subtitle || ""}
                      onChange={(e) => updateNestedField('hero.heroCard.companion2.subtitle', e.target.value)}
                      placeholder="e.g. Museum archival framing"
                      className="w-full text-xs p-1.5 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Section 1C: Hero Stickers & CTA Button */}
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#B99A5B]" />
              <span>Surrounding Stickers &amp; Action Button</span>
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Sticker 1 (Top-Left Mint):
                </label>
                <input
                  type="text"
                  value={content.hero?.stickers?.tl || ""}
                  onChange={(e) => updateNestedField('hero.stickers.tl', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Sticker 2 (Top-Right Butter):
                </label>
                <input
                  type="text"
                  value={content.hero?.stickers?.tr || ""}
                  onChange={(e) => updateNestedField('hero.stickers.tr', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Sticker 3 (Bottom-Left Gold):
                </label>
                <input
                  type="text"
                  value={content.hero?.stickers?.bl || ""}
                  onChange={(e) => updateNestedField('hero.stickers.bl', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Sticker 4 (Bottom-Right Cyan):
                </label>
                <input
                  type="text"
                  value={content.hero?.stickers?.br || ""}
                  onChange={(e) => updateNestedField('hero.stickers.br', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Main Button Label:
                </label>
                <input
                  type="text"
                  value={content.hero?.ctaText || ""}
                  onChange={(e) => updateNestedField('hero.ctaText', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Main Button Link (URL):
                </label>
                <input
                  type="text"
                  value={content.hero?.ctaLink || ""}
                  onChange={(e) => updateNestedField('hero.ctaLink', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>
            </div>
          </div>

        </div>
      )}

      {/* =========================================================================
          TAB 2: ABOUT & "WHAT'S UP" SECTION
          ========================================================================= */}
      {activeSubTab === 'about' && (
        <div className="space-y-6">
          {/* 1. MAIN BIO SETTINGS */}
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#FACC15] border border-black inline-block" />
              <span>Tab 1: MAIN BIO (Yellow Box &amp; Polaroid)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Curator / Arrow Pill Label ("ARTISTE VIVA"):
                </label>
                <input
                  type="text"
                  value={content.about?.curatorName || ""}
                  onChange={(e) => updateNestedField('about.curatorName', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono font-bold"
                  placeholder="ARTISTE VIVA"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Polaroid Year ("EST. 2024"):
                </label>
                <input
                  type="text"
                  value={content.about?.polaroidYear || ""}
                  onChange={(e) => updateNestedField('about.polaroidYear', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                  placeholder="2026"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Polaroid Image URL / Upload:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://..."
                    value={content.about?.polaroidImage || content.about?.leftPolaroid?.customImageUrl || ""}
                    onChange={(e) => {
                      updateNestedField('about.polaroidImage', e.target.value);
                      updateNestedField('about.leftPolaroid.customImageUrl', e.target.value);
                    }}
                    className="flex-1 text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                  />
                  <label className="px-3 py-1.5 bg-[#121110] text-[#FAF8F5] text-xs font-mono font-bold rounded cursor-pointer hover:bg-black transition-colors flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingField === 'about.polaroidImage' ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'about.polaroidImage')}
                    />
                  </label>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Cursive Lead Intro ("I'm a product designer..."):
                </label>
                <textarea
                  rows={3}
                  value={content.about?.bioCursive || content.about?.storyText || ""}
                  onChange={(e) => {
                    updateNestedField('about.bioCursive', e.target.value);
                    updateNestedField('about.storyText', e.target.value);
                  }}
                  className="w-full text-xs p-2.5 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-handwritten text-lg leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Body Paragraph 1:
                </label>
                <textarea
                  rows={3}
                  value={content.about?.bioBody1 || ""}
                  onChange={(e) => updateNestedField('about.bioBody1', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                  placeholder="I spend most days on transit and money apps..."
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Body Paragraph 2:
                </label>
                <textarea
                  rows={3}
                  value={content.about?.bioBody2 || ""}
                  onChange={(e) => updateNestedField('about.bioBody2', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                  placeholder="The tools change but the way I work doesn't..."
                />
              </div>
            </div>
          </div>

          {/* 2. STORY STICKY NOTES */}
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-[#FB7185] border border-black inline-block" />
              <span>Tab 2: STORY (3 Taped Sticky Notes)</span>
            </h3>

            {/* Note 1 (Blue) */}
            <div className="p-4 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] dark:bg-[#1E1B4B]/30 space-y-3">
              <span className="font-mono text-xs font-bold uppercase text-[#4338CA]">Sticky Note 1 (Periwinkle)</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Title (e.g. Start with the why)"
                  value={content.about?.storyNote1?.title || ""}
                  onChange={(e) => updateNestedField('about.storyNote1.title', e.target.value)}
                  className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#C7D2FE] rounded font-bold"
                />
                <input
                  type="text"
                  placeholder="Handwritten Arrow Annotation (e.g. questions before pixels.)"
                  value={content.about?.storyNote1?.annotation || ""}
                  onChange={(e) => updateNestedField('about.storyNote1.annotation', e.target.value)}
                  className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#C7D2FE] rounded font-handwritten text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Note text..."
                  value={content.about?.storyNote1?.text || ""}
                  onChange={(e) => updateNestedField('about.storyNote1.text', e.target.value)}
                  className="md:col-span-2 text-xs p-2 bg-white dark:bg-[#141412] border border-[#C7D2FE] rounded"
                />
              </div>
            </div>

            {/* Note 2 (Yellow) */}
            <div className="p-4 rounded-lg border border-[#FEF08A] bg-[#FEFCE8] dark:bg-[#713F12]/30 space-y-3">
              <span className="font-mono text-xs font-bold uppercase text-[#854D0E]">Sticky Note 2 (Butter Yellow)</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Title (e.g. Design for a bad day)"
                  value={content.about?.storyNote2?.title || ""}
                  onChange={(e) => updateNestedField('about.storyNote2.title', e.target.value)}
                  className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#FEF08A] rounded font-bold"
                />
                <input
                  type="text"
                  placeholder="Handwritten Arrow Annotation (e.g. no perfect users here!)"
                  value={content.about?.storyNote2?.annotation || ""}
                  onChange={(e) => updateNestedField('about.storyNote2.annotation', e.target.value)}
                  className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#FEF08A] rounded font-handwritten text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Note text..."
                  value={content.about?.storyNote2?.text || ""}
                  onChange={(e) => updateNestedField('about.storyNote2.text', e.target.value)}
                  className="md:col-span-2 text-xs p-2 bg-white dark:bg-[#141412] border border-[#FEF08A] rounded"
                />
              </div>
            </div>

            {/* Note 3 (Mint) */}
            <div className="p-4 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] dark:bg-[#064E3B]/30 space-y-3">
              <span className="font-mono text-xs font-bold uppercase text-[#166534]">Sticky Note 3 (Mint Green)</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Title (e.g. Make it with the team)"
                  value={content.about?.storyNote3?.title || ""}
                  onChange={(e) => updateNestedField('about.storyNote3.title', e.target.value)}
                  className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#BBF7D0] rounded font-bold"
                />
                <input
                  type="text"
                  placeholder="Handwritten Arrow Annotation (e.g. us, not me.)"
                  value={content.about?.storyNote3?.annotation || ""}
                  onChange={(e) => updateNestedField('about.storyNote3.annotation', e.target.value)}
                  className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#BBF7D0] rounded font-handwritten text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Note text..."
                  value={content.about?.storyNote3?.text || ""}
                  onChange={(e) => updateNestedField('about.storyNote3.text', e.target.value)}
                  className="md:col-span-2 text-xs p-2 bg-white dark:bg-[#141412] border border-[#BBF7D0] rounded"
                />
              </div>
            </div>
          </div>

          {/* 3. WORK TIMELINE ROSTER */}
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
              <span className="w-3 h-3 bg-[#3B82F6] inline-block" />
              <span>Tab 3: WORK (Timeline &amp; Experience Roster)</span>
            </h3>

            <div className="space-y-3">
              {(content.about?.workItems || [
                { role: "Lead Product Designer", company: "Wayline", period: "2024 TO NOW" },
                { role: "Product Designer", company: "Formwork", period: "2021 TO 2024" },
                { role: "Product Designer", company: "Halcyon Labs", period: "2019 TO 2021" }
              ]).map((item: any, idx: number) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 border border-[#BFDBFE] rounded bg-[#EFF6FF] dark:bg-[#1E293B]/40">
                  <input
                    type="text"
                    placeholder="Role (e.g. Lead Product Designer)"
                    value={item.role || ""}
                    onChange={(e) => {
                      const updated = [...(content.about?.workItems || [
                        { role: "Lead Product Designer", company: "Wayline", period: "2024 TO NOW" },
                        { role: "Product Designer", company: "Formwork", period: "2021 TO 2024" },
                        { role: "Product Designer", company: "Halcyon Labs", period: "2019 TO 2021" }
                      ])];
                      updated[idx] = { ...updated[idx], role: e.target.value };
                      updateNestedField('about.workItems', updated);
                    }}
                    className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#BFDBFE] rounded font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Company / Studio (e.g. Wayline)"
                    value={item.company || ""}
                    onChange={(e) => {
                      const updated = [...(content.about?.workItems || [
                        { role: "Lead Product Designer", company: "Wayline", period: "2024 TO NOW" },
                        { role: "Product Designer", company: "Formwork", period: "2021 TO 2024" },
                        { role: "Product Designer", company: "Halcyon Labs", period: "2019 TO 2021" }
                      ])];
                      updated[idx] = { ...updated[idx], company: e.target.value };
                      updateNestedField('about.workItems', updated);
                    }}
                    className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#BFDBFE] rounded font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Period (e.g. 2024 TO NOW)"
                    value={item.period || ""}
                    onChange={(e) => {
                      const updated = [...(content.about?.workItems || [
                        { role: "Lead Product Designer", company: "Wayline", period: "2024 TO NOW" },
                        { role: "Product Designer", company: "Formwork", period: "2021 TO 2024" },
                        { role: "Product Designer", company: "Halcyon Labs", period: "2019 TO 2021" }
                      ])];
                      updated[idx] = { ...updated[idx], period: e.target.value };
                      updateNestedField('about.workItems', updated);
                    }}
                    className="text-xs p-2 bg-white dark:bg-[#141412] border border-[#BFDBFE] rounded font-mono font-bold"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: EXPLORE PATHWAYS (FILE FOLDERS)
          ========================================================================= */}
      {activeSubTab === 'pathways' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#B99A5B]" />
                <span>Pathway 01: Bespoke Custom Commissions (Mustard Yellow Folder)</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Folder Headline:
                </label>
                <input
                  type="text"
                  value={content.pathways?.p1Title || ""}
                  onChange={(e) => updateNestedField('pathways.p1Title', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Date Stamp Line:
                </label>
                <input
                  type="text"
                  value={content.pathways?.p1DateStamp || ""}
                  onChange={(e) => updateNestedField('pathways.p1DateStamp', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Subtitle Description:
                </label>
                <textarea
                  rows={2}
                  value={content.pathways?.p1Subtitle || ""}
                  onChange={(e) => updateNestedField('pathways.p1Subtitle', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                />
              </div>

              <div className="md:col-span-2 space-y-3 pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196]">
                      Pathway 01 Slideshow Reel Photos:
                    </label>
                    <p className="text-[11px] text-[#8C857B]">
                      Upload showcase photos displayed in the running slideshow on the homepage.
                    </p>
                  </div>
                  <label className="px-3 py-1.5 bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] text-xs font-mono font-bold rounded cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-2xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingField === 'pathways.p1Images' ? 'Uploading...' : 'Add Pathway Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleAddPathwayImage(e, 'p1Images')}
                    />
                  </label>
                </div>

                {/* Thumbnail gallery */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 pt-1">
                  {(Array.isArray(content.pathways?.p1Images) ? content.pathways.p1Images : []).map((imgUrl: string, idx: number) => (
                    <div key={idx} className="relative aspect-[3/4] rounded border border-[#E8E1D4] dark:border-[#2D2B26] overflow-hidden group bg-[#FAF8F5]">
                      <img src={imgUrl} alt={`P1 Reel ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemovePathwayImage('p1Images', idx)}
                        className="absolute top-1 right-1 p-1 bg-black/70 hover:bg-red-600 text-white rounded transition-colors cursor-pointer"
                        title="Remove photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {(!content.pathways?.p1Images || content.pathways.p1Images.length === 0) && (
                    <div className="col-span-full py-4 text-center text-xs text-[#8C857B] border border-dashed border-[#E8E1D4] dark:border-[#2D2B26] rounded">
                      No custom pathway photos uploaded yet. The homepage will automatically showcase recent master portraits.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#FB7185]" />
                <span>Pathway 02: Shop Original Artwork (Vibrant Coral/Pink Folder)</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Folder Headline:
                </label>
                <input
                  type="text"
                  value={content.pathways?.p2Title || ""}
                  onChange={(e) => updateNestedField('pathways.p2Title', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Date Stamp Line:
                </label>
                <input
                  type="text"
                  value={content.pathways?.p2DateStamp || ""}
                  onChange={(e) => updateNestedField('pathways.p2DateStamp', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Subtitle Description:
                </label>
                <textarea
                  rows={2}
                  value={content.pathways?.p2Subtitle || ""}
                  onChange={(e) => updateNestedField('pathways.p2Subtitle', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                />
              </div>

              <div className="md:col-span-2 space-y-3 pt-2 border-t border-[#E8E1D4] dark:border-[#2D2B26]">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196]">
                      Pathway 02 Slideshow Reel Photos:
                    </label>
                    <p className="text-[11px] text-[#8C857B]">
                      Upload showcase photos displayed in the Curated Gallery Originals slideshow on the homepage.
                    </p>
                  </div>
                  <label className="px-3 py-1.5 bg-[#B99A5B] hover:bg-[#A38548] text-[#121110] text-xs font-mono font-bold rounded cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-2xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingField === 'pathways.p2Images' ? 'Uploading...' : 'Add Pathway Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleAddPathwayImage(e, 'p2Images')}
                    />
                  </label>
                </div>

                {/* Thumbnail gallery */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 pt-1">
                  {(Array.isArray(content.pathways?.p2Images) ? content.pathways.p2Images : []).map((imgUrl: string, idx: number) => (
                    <div key={idx} className="relative aspect-[3/4] rounded border border-[#E8E1D4] dark:border-[#2D2B26] overflow-hidden group bg-[#FAF8F5]">
                      <img src={imgUrl} alt={`P2 Reel ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemovePathwayImage('p2Images', idx)}
                        className="absolute top-1 right-1 p-1 bg-black/70 hover:bg-red-600 text-white rounded transition-colors cursor-pointer"
                        title="Remove photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {(!content.pathways?.p2Images || content.pathways.p2Images.length === 0) && (
                    <div className="col-span-full py-4 text-center text-xs text-[#8C857B] border border-dashed border-[#E8E1D4] dark:border-[#2D2B26] rounded">
                      No custom pathway photos uploaded yet. The homepage will automatically showcase curated gallery originals.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 4: "LET'S TALK" / CONTACT SECTION
          ========================================================================= */}
      {activeSubTab === 'letstalk' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
              <Type className="w-4 h-4 text-[#B99A5B]" />
              <span>Headlines &amp; Main Mustard Card</span>
            </h3>

            {/* Full Smiley Badge & Preview */}
            <div className="flex items-center gap-4 p-3 bg-[#FAF8F5] dark:bg-[#1F1E1B] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-lg">
              <div className="w-14 h-14 shrink-0 drop-shadow-xs">
                <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
                  <circle cx="50" cy="50" r="46" fill="#F2C744" stroke="#121110" strokeWidth="4" />
                  <rect x="34.5" y="30" width="7" height="19" rx="3.5" fill="#121110" />
                  <rect x="58.5" y="30" width="7" height="19" rx="3.5" fill="#121110" />
                  <circle cx="26" cy="54" r="7.5" fill="#EB8B73" />
                  <circle cx="74" cy="54" r="7.5" fill="#EB8B73" />
                  <path d="M 32 57 Q 50 72 68 57" stroke="#121110" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <span className="font-mono text-xs font-bold uppercase text-[#121110] dark:text-[#FAF8F5] block">
                  Top Signature Element: Full Smiley
                </span>
                <p className="text-[11px] text-[#6F6A60] dark:text-[#A8A196]">
                  A complete circular yellow smiley face with blush cheeks and pill eyes sits prominently centered right above the &ldquo;LET&apos;S TALK&rdquo; headline on every public page.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Main Headline ("LET'S TALK"):
                </label>
                <input
                  type="text"
                  value={content.letsTalk?.headline || ""}
                  onChange={(e) => updateNestedField('letsTalk.headline', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Handwritten Card Prompt:
                </label>
                <input
                  type="text"
                  value={content.letsTalk?.cardPrompt || ""}
                  onChange={(e) => updateNestedField('letsTalk.cardPrompt', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-handwritten text-lg"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Subheading Handwritten Note:
                </label>
                <textarea
                  rows={2}
                  value={content.letsTalk?.subheading || ""}
                  onChange={(e) => updateNestedField('letsTalk.subheading', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-handwritten text-base leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Giant Card Title (e.g. "CONTACT US"):
                </label>
                <input
                  type="text"
                  value={content.letsTalk?.cardTitle || ""}
                  onChange={(e) => updateNestedField('letsTalk.cardTitle', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Action Link Text (e.g. "SEND A MESSAGE"):
                </label>
                <input
                  type="text"
                  value={content.letsTalk?.ctaText || ""}
                  onChange={(e) => updateNestedField('letsTalk.ctaText', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>
            </div>
          </div>

          {/* Sticky Note Box */}
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#3B82F6]" />
              <span>Overlapping Periwinkle Sticky Note</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Contact Name / Title (e.g. "Customer Support"):
                </label>
                <input
                  type="text"
                  value={content.letsTalk?.stickyNote?.author || ""}
                  onChange={(e) => updateNestedField('letsTalk.stickyNote.author', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Mini Pill Badge ("⚡ 1"):
                </label>
                <input
                  type="text"
                  value={content.letsTalk?.stickyNote?.pill || ""}
                  onChange={(e) => updateNestedField('letsTalk.stickyNote.pill', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Sticky Note Copy:
                </label>
                <textarea
                  rows={2}
                  value={content.letsTalk?.stickyNote?.text || ""}
                  onChange={(e) => updateNestedField('letsTalk.stickyNote.text', e.target.value)}
                  className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                  Avatar Photo URL / Direct Upload:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={content.letsTalk?.stickyNote?.avatar || ""}
                    onChange={(e) => updateNestedField('letsTalk.stickyNote.avatar', e.target.value)}
                    className="flex-1 text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                  />
                  <label className="px-3 py-1.5 bg-[#121110] text-[#FAF8F5] text-xs font-mono font-bold rounded cursor-pointer hover:bg-black transition-colors flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingField === 'letsTalk.stickyNote.avatar' ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'letsTalk.stickyNote.avatar')}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 5: CURATED ART STYLES ("SELECT AN ART STYLE" CARDS)
          ========================================================================= */}
      {activeSubTab === 'artstyles' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#181816] border border-[#E8E1D4] dark:border-[#2D2B26] p-6 rounded-lg shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E1D4] dark:border-[#2D2B26] pb-4">
              <div>
                <h3 className="text-base font-bold text-[#121110] dark:text-[#FAF8F5] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#B99A5B]" />
                  <span>Select an Art Style — Curated Medium Cards</span>
                </h3>
                <p className="text-xs text-[#6F6A60] dark:text-[#A8A196] mt-1">
                  Change cover photos, edit titles/descriptions, or add new medium cards shown on the Custom Portrait Artists page.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddArtStyle}
                className="px-4 py-2 bg-[#121110] hover:bg-[#B99A5B] text-[#FAF8F5] hover:text-[#121110] text-xs font-mono font-bold uppercase tracking-wider rounded cursor-pointer transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Art Style</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(Array.isArray(content.artStyles) ? content.artStyles : []).map((style: any, idx: number) => {
                const keywordsText = Array.isArray(style.keywords) ? style.keywords.join(', ') : String(style.keywords || '');
                return (
                  <div
                    key={`${style.id || 'style'}-${idx}`}
                    className="p-4 bg-[#FAF8F5] dark:bg-[#20201D] border border-[#E8E1D4] dark:border-[#2D2B26] rounded-lg space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C6D2B] dark:text-[#D8B772]">
                        Style Card #{idx + 1} ({style.id || 'custom'})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveArtStyle(idx)}
                        className="text-xs text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer font-mono"
                        title="Remove Art Style"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    {/* Preview Thumbnail */}
                    <div className="relative aspect-[16/9] w-full rounded overflow-hidden border border-[#E8E1D4] dark:border-[#2D2B26] bg-black">
                      {style.image && (
                        <img
                          src={style.image}
                          alt={style.name || 'Art style preview'}
                          className="w-full h-full object-cover opacity-85"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/40 flex flex-col items-center justify-center p-3 text-center">
                        <span className="font-serif text-lg text-white font-bold uppercase tracking-wider">
                          {style.name || 'Untitled Style'}
                        </span>
                        <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#121110] text-[10px] font-mono font-bold">
                          Explore {style.name || 'Style'} Masters →
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                          Style Name:
                        </label>
                        <input
                          type="text"
                          value={style.name || ''}
                          onChange={(e) => handleUpdateArtStyle(idx, 'name', e.target.value)}
                          placeholder="e.g. Watercolour"
                          className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                          URL Slug / ID:
                        </label>
                        <input
                          type="text"
                          value={style.id || ''}
                          onChange={(e) =>
                            handleUpdateArtStyle(
                              idx,
                              'id',
                              e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-')
                            )
                          }
                          placeholder="e.g. watercolour"
                          className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                        Tagline / Description:
                      </label>
                      <input
                        type="text"
                        value={style.tagline || ''}
                        onChange={(e) => handleUpdateArtStyle(idx, 'tagline', e.target.value)}
                        placeholder="Short description shown on style page"
                        className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                        Artist Match Keywords (comma-separated):
                      </label>
                      <input
                        type="text"
                        value={keywordsText}
                        onChange={(e) =>
                          handleUpdateArtStyle(
                            idx,
                            'keywords',
                            e.target.value
                              .split(',')
                              .map((k: string) => k.trim().toLowerCase())
                          )
                        }
                        placeholder="e.g. pencil, graphite, sketch"
                        className="w-full text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono font-bold text-[#6F6A60] dark:text-[#A8A196] mb-1">
                        Card Photo URL or Direct Upload:
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={style.image || ''}
                          onChange={(e) => handleUpdateArtStyle(idx, 'image', e.target.value)}
                          placeholder="https://... or /uploads/..."
                          className="flex-1 text-xs p-2 bg-white dark:bg-[#141412] border border-[#E8E1D4] dark:border-[#2D2B26] rounded font-mono"
                        />
                        <label className="px-3 py-1.5 bg-[#121110] text-[#FAF8F5] text-xs font-mono font-bold rounded cursor-pointer hover:bg-black transition-colors flex items-center gap-1 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingField === `artStyles.${idx}.image` ? '...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleArtStylePhotoUpload(e, idx)}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Floating Save Bar on bottom if scrolled */}
      <div className="sticky bottom-4 z-30 bg-[#121110]/95 text-white p-3 sm:p-4 rounded-lg shadow-xl backdrop-blur-sm border border-white/10 flex items-center justify-between">
        <div className="text-xs font-mono">
          <span className="text-[#FACC15] font-bold">● EDITING HOMEPAGE ELEMENTS</span> — Changes apply immediately across the entire site.
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2 bg-[#B99A5B] hover:bg-[#A38344] text-[#121110] text-xs font-mono font-bold uppercase rounded shadow-sm inline-flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
        >
          {saving ? <Sparkles className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>{saving ? 'Saving...' : 'Save Elements'}</span>
        </button>
      </div>

    </div>
  );
}
