"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * ScrollRevealManager
 * High-performance, flicker-free bidirectional scroll reveal manager.
 * Reveals artwork cards and page sections with smooth slide and fade
 * both while scrolling down and while scrolling back up.
 * Resets the reveal when elements leave the viewport so they animate
 * again when visitors return to them.
 * Respects prefers-reduced-motion.
 */
export default function ScrollRevealManager() {
  const pathname = usePathname();

  useEffect(() => {
    // If not in browser environment or IntersectionObserver unsupported, exit gracefully
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }

    // Check prefers-reduced-motion accessibility preference
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      // Immediately reveal all elements without transitions
      const allElements = document.querySelectorAll(
        ".scroll-reveal, .scroll-reveal-card, .scroll-reveal-section, [data-scroll-reveal='true']"
      );
      allElements.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    // Mark HTML as JS-scroll-reveal ready
    document.documentElement.classList.add("js-scroll-reveal");

    const TARGET_SELECTOR =
      ".scroll-reveal, .scroll-reveal-card, .scroll-reveal-section, [data-scroll-reveal='true']";

    // Track registered elements to avoid re-observing
    const observedElements = new WeakSet<Element>();

    // Anti-flicker debounce cooldown map for scroll-out reset: element -> timestamp
    const toggleCooldown = new WeakMap<Element, number>();

    const isElementInViewport = (el: Element) => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      return rect.height > 0 && rect.top < vh + 40 && rect.bottom > -20;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const now = Date.now();

        entries.forEach((entry) => {
          const target = entry.target as HTMLElement;
          const lastToggle = toggleCooldown.get(target) || 0;

          if (entry.isIntersecting) {
            // Element entered viewport (never suppress reveal due to cooldown)
            if (!target.classList.contains("is-revealed")) {
              target.classList.add("is-revealed");
              target.setAttribute("data-revealed", "true");
              toggleCooldown.set(target, now);
            }
          } else {
            // Prevent micro-jitter / rapid oscillation when resetting on exit
            if (now - lastToggle < 150) {
              return;
            }
            // Element left the viewport completely -> Reset reveal so it can animate again when returning!
            if (entry.intersectionRatio === 0 && target.classList.contains("is-revealed")) {
              const rect = target.getBoundingClientRect();
              const vh = window.innerHeight || document.documentElement.clientHeight || 800;
              if (rect.bottom < -40 || rect.top > vh + 40) {
                target.classList.remove("is-revealed");
                target.setAttribute("data-revealed", "false");
                toggleCooldown.set(target, now);
              }
            }
          }
        });
      },
      {
        root: null, // Viewport
        rootMargin: "40px 0px 40px 0px",
        threshold: [0, 0.05],
      }
    );

    // Register elements and synchronously reveal any already inside the viewport
    // so dynamically fetched/filtered cards never remain invisible at opacity: 0.
    const observeTargets = () => {
      const elements = document.querySelectorAll(TARGET_SELECTOR);
      elements.forEach((el) => {
        if (!observedElements.has(el)) {
          observedElements.add(el);
          observer.observe(el);
        }
        if (!el.classList.contains("is-revealed") && isElementInViewport(el)) {
          el.classList.add("is-revealed");
          el.setAttribute("data-revealed", "true");
        }
      });
    };

    // Defer initial pass until after React completes hydration paint
    const rafId = requestAnimationFrame(() => {
      observeTargets();
    });

    // Passive scroll safeguard so fast scrolls always reveal visible elements immediately
    let scrollRaf: number | null = null;
    const handleScroll = () => {
      if (scrollRaf !== null) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        observeTargets();
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Observe dynamic DOM additions (async API fetches, filters, live sync) quickly
    let mutationTimer: any = null;
    const mutationObserver = new MutationObserver(() => {
      if (mutationTimer) return;
      mutationTimer = setTimeout(() => {
        mutationTimer = null;
        observeTargets();
      }, 50);
    });

    if (document.body) {
      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (scrollRaf !== null) cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", handleScroll);
      if (mutationTimer) clearTimeout(mutationTimer);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);

  return null;
}
