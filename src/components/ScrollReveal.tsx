"use client";

import React from "react";

interface ScrollRevealProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  as?: React.ElementType;
  variant?: "default" | "card" | "section";
  stagger?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/**
 * ScrollReveal
 * Reusable wrapper component for bidirectional scroll-up & scroll-down reveals.
 */
export default function ScrollReveal({
  children,
  as: Component = "div",
  variant = "default",
  stagger,
  className = "",
  ...props
}: ScrollRevealProps) {
  const variantClass =
    variant === "card"
      ? "scroll-reveal-card"
      : variant === "section"
      ? "scroll-reveal-section"
      : "scroll-reveal";

  const staggerClass = stagger ? `scroll-stagger-${stagger}` : "";

  return (
    <Component
      className={`${variantClass} ${staggerClass} ${className}`.trim()}
      data-scroll-reveal="true"
      {...props}
    >
      {children}
    </Component>
  );
}
