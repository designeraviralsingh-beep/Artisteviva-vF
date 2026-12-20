"use client";
import React, { useRef, useState, useCallback, useEffect } from "react";

/**
 * TiltCard3D
 * Provides tactile 3D perspective tilt and dynamic gallery light reflection gestures
 * on mouse move and touch swipe.
 */
export default function TiltCard3D({
  children,
  className = "",
  maxTilt = 7,
  perspective = 1000,
  scale = 1.015,
  glare = true,
  glareOpacity = 0.15,
  disabled = false,
  onClick = undefined,
}) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState({
    rotateX: 0,
    rotateY: 0,
    scale: 1,
  });
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const rafId = useRef(null);

  // Check for reduced motion
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      setPrefersReducedMotion(media.matches);
      const listener = (e) => setPrefersReducedMotion(e.matches);
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, []);

  const handlePointerMove = useCallback(
    (clientX, clientY) => {
      if (disabled || prefersReducedMotion || !cardRef.current) return;

      if (rafId.current) cancelAnimationFrame(rafId.current);

      rafId.current = requestAnimationFrame(() => {
        const rect = cardRef.current.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const percentX = (x / rect.width) * 100;
        const percentY = (y / rect.height) * 100;

        // Calculate rotation angles
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = -((y - centerY) / centerY) * maxTilt;
        const rotateY = ((x - centerX) / centerX) * maxTilt;

        setTransform({
          rotateX: Math.max(-maxTilt, Math.min(maxTilt, rotateX)),
          rotateY: Math.max(-maxTilt, Math.min(maxTilt, rotateY)),
          scale,
        });

        if (glare) {
          setGlarePos({
            x: percentX,
            y: percentY,
            opacity: glareOpacity,
          });
        }
      });
    },
    [disabled, maxTilt, scale, glare, glareOpacity, prefersReducedMotion]
  );

  const handleMouseMove = (e) => {
    handlePointerMove(e.clientX, e.clientY);
  };

  const handleMouseEnter = () => {
    if (disabled || prefersReducedMotion) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (disabled || prefersReducedMotion) return;
    if (rafId.current) cancelAnimationFrame(rafId.current);
    setIsHovered(false);
    setTransform({ rotateX: 0, rotateY: 0, scale: 1 });
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  // Touch gesture support
  const handleTouchMove = (e) => {
    if (e.touches && e.touches[0]) {
      handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchEnd = () => {
    handleMouseLeave();
  };

  return (
    <div
      style={{ perspective: `${perspective}px` }}
      className="w-full"
    >
      <div
        ref={cardRef}
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `rotateX(${transform.rotateX.toFixed(2)}deg) rotateY(${transform.rotateY.toFixed(2)}deg) scale3d(${transform.scale}, ${transform.scale}, 1)`,
          transformStyle: "preserve-3d",
          transition: isHovered
            ? "transform 0.1s ease-out, box-shadow 0.2s ease"
            : "transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.6s ease",
          willChange: "transform",
        }}
        className={`relative ${className}`}
      >
        {children}

        {/* Gallery Spot Glare Reflection Overlay */}
        {glare && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0) 65%)`,
              opacity: glarePos.opacity,
              transition: isHovered ? "opacity 0.2s ease" : "opacity 0.6s ease",
              pointerEvents: "none",
            }}
            className="absolute inset-0 rounded-inherit z-20 mix-blend-overlay"
          />
        )}
      </div>
    </div>
  );
}
