"use client";
import React, { useState, useRef, useEffect } from "react";
import { Sun, Moon, Monitor, Check, ChevronDown } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle({ variant = "menu", direction = "down", className = "" }) {
  const { theme, resolvedTheme, setTheme, mounted } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [dropdownOpen]);

  // Close dropdown on Escape key
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") setDropdownOpen(false);
    }
    if (dropdownOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [dropdownOpen]);

  // Options configuration
  const options = [
    {
      id: "light",
      label: "Light",
      description: "Classic Ivory & Gold",
      icon: Sun,
    },
    {
      id: "dark",
      label: "Dark",
      description: "Midnight Obsidian & Gold",
      icon: Moon,
    },
    {
      id: "default",
      label: "Default",
      description: "Sync with Device / System",
      icon: Monitor,
    },
  ];

  const currentOption = options.find((opt) => opt.id === theme) || options[2];
  const CurrentIcon = currentOption.icon;

  // Segmented Variant (Ideal for Mobile Drawer Menu & Footer)
  if (variant === "segmented") {
    return (
      <div className={`w-full ${className}`}>
        <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#E8E1D4]/70 mb-2 font-medium">
          <span>Appearance</span>
          <span className="text-[11px] text-[#B99A5B] font-semibold">
            {theme === "default" ? `Default (${resolvedTheme})` : theme.toUpperCase()}
          </span>
        </div>
        <div className="grid grid-cols-3 p-1 rounded border border-[#E8E1D4] dark:border-[#2D2B26] bg-[#FAF8F2] dark:bg-[#181816] transition-colors">
          {options.map((opt) => {
            const Icon = opt.icon;
            const isSelected = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded transition-all ${
                  isSelected
                    ? "bg-[#B99A5B] text-[#171717] font-semibold shadow-sm"
                    : "text-[#6F6A60] dark:text-[#A8A296] hover:text-[#171717] dark:hover:text-[#FAF8F2] hover:bg-black/5 dark:hover:bg-white/5"
                }`}
                aria-pressed={isSelected}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Compact Minimal Toggle (Icon Button with Quick Dropdown Menu)
  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#2A2A2A] hover:border-[#B99A5B] bg-[#171717] hover:bg-[#222222] text-[#E8E1D4]/80 hover:text-[#FAF8F2] text-xs font-medium tracking-wide transition-all shadow-sm focus:outline-none focus:ring-1 focus:ring-[#B99A5B]"
        aria-label={`Current theme: ${theme}. Click to change theme.`}
        aria-expanded={dropdownOpen}
        aria-haspopup="true"
      >
        <CurrentIcon className="w-3.5 h-3.5 text-[#B99A5B]" />
        <span className="hidden md:inline capitalize">{theme === "default" ? "Default" : theme}</span>
        <ChevronDown className={`w-3 h-3 text-[#E8E1D4]/60 transition-transform duration-200 ${
          direction === "up" ? (dropdownOpen ? "rotate-0" : "rotate-180") : (dropdownOpen ? "rotate-180" : "rotate-0")
        }`} />
      </button>

      {dropdownOpen && (
        <div
          className={`absolute right-0 ${
            direction === "up" ? "bottom-full mb-2 origin-bottom-right" : "top-full mt-2 origin-top-right"
          } w-56 rounded-md shadow-2xl bg-[#171717] dark:bg-[#181816] border border-[#2A2A2A] dark:border-[#2D2B26] py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 text-left`}
          role="menu"
          aria-orientation="vertical"
        >
          <div className="px-3 py-1.5 border-b border-[#2A2A2A] dark:border-[#2D2B26] mb-1">
            <p className="text-[10px] tracking-wider uppercase font-semibold text-[#B99A5B]">
              Select Theme
            </p>
            <p className="text-[11px] text-[#E8E1D4]/60">
              Active: <span className="text-[#FAF8F2] font-medium capitalize">{theme}</span>
              {theme === "default" && ` (${resolvedTheme})`}
            </p>
          </div>

          {options.map((opt) => {
            const Icon = opt.icon;
            const isSelected = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTheme(opt.id);
                  setDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                  isSelected
                    ? "bg-[#B99A5B]/15 text-[#B99A5B] font-semibold"
                    : "text-[#E8E1D4]/80 hover:text-[#FAF8F2] hover:bg-[#222222]"
                }`}
                role="menuitem"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isSelected ? "text-[#B99A5B]" : "text-[#E8E1D4]/70"}`} />
                  <div>
                    <div className="leading-tight">{opt.label}</div>
                    <div className="text-[10px] text-[#E8E1D4]/50 font-normal">{opt.description}</div>
                  </div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#B99A5B] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ThemeToggle;
