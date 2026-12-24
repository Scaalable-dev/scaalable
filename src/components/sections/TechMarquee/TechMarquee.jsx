import { useEffect, useMemo, useRef, useState } from "react";
import {
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from "framer-motion";
import { Pause, Play } from "lucide-react";

import { TECH_STACK } from "../../../lib/techStack";

import "./TechMarquee.css";

// ============================================================================
// TUNABLE MARQUEE SPEED, GAP & GLOW TIMING CONSTANTS
// ============================================================================
const MARQUEE_GAP_PX = 12; // Horizontal gap between pills (px) — synced with trailing paddingRight
const DESKTOP_DURATION_SEC = 45; // Continuous marquee loop on desktop >= 768px (~60px/s pace)
const MOBILE_DURATION_SEC = 30; // Slightly faster loop on mobile < 768px
const REDUCED_MOTION_DURATION_SEC = 90; // Calmer continuous loop when prefers-reduced-motion is enabled
const MIN_PILLS_PER_HALF = 32; // Repeats list enough times per half to cover ultra-wide / 4K screens

const FLOAT_DURATION_SEC = 3.2; // Gentle wave bobbing period (+/-3px)
const FLOAT_STAGGER_SEC = 0.18; // Delay step between pills for the vertical wave

const GLOW_WAVE_CYCLE_SEC = 8; // Time between sequential brand-glow sweeps across pills
const GLOW_WAVE_STAGGER_SEC = 0.25; // Delay step between consecutive pills lighting up

const MAX_SCROLL_BOOST_RATE = 2.5; // Optional scroll-velocity multiplier upper bound (1x -> 2.5x)
const SCROLL_VELOCITY_CAP_PX = 2400; // Scroll px/s needed to hit MAX_SCROLL_BOOST_RATE

/** Resolve pure black (#000000) icon color to slate-900 (#0F172A) in light mode */
function resolveLightModeColor(hex) {
  const normalized = hex.trim().toLowerCase();
  if (normalized === "#000" || normalized === "#000000") {
    return "#0F172A";
  }
  return hex;
}

/** Convert 6-digit hex color to `rgba(r, g, b, alpha)` for brand borders, tints & glow layers */
function hexToRgba(hex, alpha) {
  const resolved = resolveLightModeColor(hex).replace("#", "");
  const fullHex =
    resolved.length === 3
      ? resolved
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : resolved;

  const parsed = Number.parseInt(fullHex, 16);
  if (Number.isNaN(parsed)) {
    return `rgba(99, 102, 241, ${alpha})`;
  }
  const r = (parsed >> 16) & 255;
  const g = (parsed >> 8) & 255;
  const b = parsed & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Repeat base items cleanly so each track half is wide enough for ultra-wide / 4K viewports */
function buildRepeatedHalf(items) {
  if (items.length === 0) return [];
  const copies = Math.max(2, Math.ceil(MIN_PILLS_PER_HALF / items.length));
  const half = [];
  for (let copy = 0; copy < copies; copy++) {
    half.push(...items);
  }
  return half;
}

export function TechMarquee({
  items = TECH_STACK,
  durationSec = DESKTOP_DURATION_SEC,
  mobileDurationSec = MOBILE_DURATION_SEC,
  scrollBoost = true,
  className = "",
}) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef(null);
  const isStripHoveredRef = useRef(false);
  const [isUserPaused, setIsUserPaused] = useState(false);

  const half = useMemo(() => buildRepeatedHalf(items), [items]);
  const fullTrack = useMemo(() => [...half, ...half], [half]);

  // Optional scroll-speed boost: map scroll velocity to CSSAnimation.playbackRate (1x -> 2.5x)
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 180,
    damping: 32,
    mass: 0.4,
  });

  const applyPlaybackRate = (rate) => {
    const track = trackRef.current;
    if (!track || typeof track.getAnimations !== "function") return;
    for (const anim of track.getAnimations()) {
      if (anim.playbackRate !== rate) {
        anim.playbackRate = rate;
      }
    }
  };

  useEffect(() => {
    if (!scrollBoost || prefersReducedMotion || isUserPaused) {
      applyPlaybackRate(1);
      return;
    }

    const unsubscribe = smoothVelocity.on("change", (latestVelocity) => {
      if (isStripHoveredRef.current) return;
      const ratio = Math.min(
        1,
        Math.abs(latestVelocity) / SCROLL_VELOCITY_CAP_PX,
      );
      const nextRate = 1 + ratio * (MAX_SCROLL_BOOST_RATE - 1);
      applyPlaybackRate(Number(nextRate.toFixed(3)));
    });

    return () => {
      unsubscribe();
      applyPlaybackRate(1);
    };
  }, [scrollBoost, prefersReducedMotion, isUserPaused, smoothVelocity]);

  const trackStyle = {
    "--marquee-duration-mobile": `${mobileDurationSec}s`,
    "--marquee-duration-desktop": `${durationSec}s`,
    "--marquee-duration-reduced": `${REDUCED_MOTION_DURATION_SEC}s`,
    gap: `${MARQUEE_GAP_PX}px`,
    // Match trailing padding to gap so translate3d(-50%, 0, 0) wraps pixel-seamlessly
    paddingRight: `${MARQUEE_GAP_PX}px`,
  };

  return (
    <section
      aria-label="Technologies we work with"
      data-paused={isUserPaused ? "true" : "false"}
      className={`tech-marquee tech-marquee-band ${className}`.trim()}
    >
      <div
        className="tech-marquee-viewport"
        onMouseEnter={() => {
          isStripHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isStripHoveredRef.current = false;
          applyPlaybackRate(1);
        }}
      >
        <div
          ref={trackRef}
          style={trackStyle}
          className="tech-marquee-track"
        >
          {fullTrack.map((tech, idx) => {
            const isDuplicate = idx >= items.length;
            const seamAlignedIdx = half.length > 0 ? idx % half.length : idx;
            const iconColor = resolveLightModeColor(tech.color);
            const glowColor = tech.glow ?? iconColor;
            const Icon = tech.icon;

            const slotStyle = {
              "--i": seamAlignedIdx,
              "--pill-float-duration": `${FLOAT_DURATION_SEC}s`,
              "--pill-float-stagger": `${FLOAT_STAGGER_SEC}s`,
              "--pill-glow-cycle": `${GLOW_WAVE_CYCLE_SEC}s`,
              "--pill-glow-stagger": `${GLOW_WAVE_STAGGER_SEC}s`,
              "--pill-glow-color": glowColor,
              "--pill-glow-75": hexToRgba(glowColor, 0.75),
              "--pill-glow-60": hexToRgba(glowColor, 0.6),
              "--pill-glow-50": hexToRgba(glowColor, 0.5),
              "--pill-glow-45": hexToRgba(glowColor, 0.45),
              "--pill-glow-35": hexToRgba(glowColor, 0.35),
              "--pill-bg-10": hexToRgba(glowColor, 0.1),
              "--pill-hover-shadow": `0 0 0 1px ${hexToRgba(glowColor, 0.5)}, 0 0 24px ${hexToRgba(glowColor, 0.45)}`,
            };

            return (
              <div
                key={`${tech.name}-${idx}`}
                tabIndex={isDuplicate ? undefined : 0}
                aria-hidden={isDuplicate ? true : undefined}
                data-marquee-duplicate={isDuplicate ? "true" : undefined}
                style={slotStyle}
                className="tech-pill-slot"
              >
                <div className="tech-pill">
                  <Icon
                    aria-hidden="true"
                    className="tech-pill-icon"
                    style={{ color: iconColor }}
                  />
                  <span>{tech.name}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Accessible Pause / Play toggle anchored cleanly at the right edge of the strip */}
      <button
        type="button"
        onClick={() => setIsUserPaused((prev) => !prev)}
        aria-pressed={isUserPaused}
        aria-label={isUserPaused ? "Play animation" : "Pause animation"}
        className="tech-marquee-toggle"
      >
        {isUserPaused ? (
          <Play
            aria-hidden="true"
            className="tech-marquee-toggle__icon tech-marquee-toggle__icon--play"
          />
        ) : (
          <Pause aria-hidden="true" className="tech-marquee-toggle__icon" />
        )}
      </button>
    </section>
  );
}

export default TechMarquee;
