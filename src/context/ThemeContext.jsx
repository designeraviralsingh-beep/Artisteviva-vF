"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  theme: "default",
  resolvedTheme: "light",
  isDark: false,
  setTheme: () => {},
  mounted: false,
});

export const useTheme = () => useContext(ThemeContext);

const THEME_STORAGE_KEY = "artisteviva_theme";

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("default");
  const [resolvedTheme, setResolvedTheme] = useState("light");
  const [mounted, setMounted] = useState(false);

  // Helper to determine system dark preference
  const getSystemTheme = () => {
    if (typeof window === "undefined" || !window.matchMedia) return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };

  // Apply theme to DOM
  const applyThemeToDOM = (resolved) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (resolved === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
      root.setAttribute("data-theme", "dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      root.setAttribute("data-theme", "light");
      root.style.colorScheme = "light";
    }
  };

  // Initialize from localStorage or default
  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      const initialMode = (saved === "light" || saved === "dark" || saved === "default") ? saved : "default";
      setThemeState(initialMode);
      
      const resolved = initialMode === "default" ? getSystemTheme() : initialMode;
      setResolvedTheme(resolved);
      applyThemeToDOM(resolved);
    } catch (e) {
      // Fallback if localStorage is inaccessible
      const fallbackResolved = getSystemTheme();
      setResolvedTheme(fallbackResolved);
      applyThemeToDOM(fallbackResolved);
    }
    setMounted(true);
  }, []);

  // Set theme handler
  const setTheme = (mode) => {
    setThemeState(mode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (e) {
      // Ignore localStorage errors
    }

    const resolved = mode === "default" ? getSystemTheme() : mode;
    setResolvedTheme(resolved);
    applyThemeToDOM(resolved);
  };

  // Listen to system preference changes when in "default" mode
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (e) => {
      if (theme === "default") {
        const newResolved = e.matches ? "dark" : "light";
        setResolvedTheme(newResolved);
        applyThemeToDOM(newResolved);
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  const value = {
    theme,
    resolvedTheme,
    isDark: resolvedTheme === "dark",
    setTheme,
    mounted,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;
