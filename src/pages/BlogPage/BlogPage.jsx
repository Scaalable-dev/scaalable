import { useEffect, useRef } from "react";
import { m } from "framer-motion";
import { ArrowRight } from "lucide-react";

import Button from "../../components/ui/Button";
import Container from "../../components/ui/Container";
import { applyPageSeo } from "../../lib/pageMeta";

import {
  insightsSeo,
  scheduleAfterPaint,
  subscribeSharedScroll,
} from "./insightsHeroData";
import InsightsBelowFold from "./InsightsBelowFold";
import { InsightsErrorBoundary } from "./InsightsErrorBoundary";

import "./BlogPage.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const InsightsPageContent = () => {
  const cinemaRef = useRef(null);

  useEffect(() => {
    applyPageSeo(insightsSeo());
  }, []);

  useEffect(() => {
    let unsubscribeScroll = () => {};

    const cancelIdle = scheduleAfterPaint(() => {
      const reduceMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches;

      if (!reduceMotion && cinemaRef.current) {
        unsubscribeScroll = subscribeSharedScroll((y) => {
          if (cinemaRef.current) {
            const shift = Math.min(y * 0.12, 42);
            cinemaRef.current.style.setProperty(
              "--ins-hero-y",
              `${shift.toFixed(1)}px`,
            );
          }
        });
      }
    });

    return () => {
      cancelIdle();
      unsubscribeScroll();
    };
  }, []);

  return (
    <div className="blog-page">
      {/* ================= 1. INSIGHTS HERO (IMMEDIATELY VISIBLE, ZERO OPACITY-0) ================= */}
      <section className="blog-hero" aria-label="Insights Hero">
        <m.div ref={cinemaRef} className="ins-cinema" aria-hidden="true">
          <span className="ins-orb ins-orb--blue" />
          <span className="ins-orb ins-orb--purple" />
          <span className="ins-beam" />
          <span className="ins-grain" />
        </m.div>

        <Container>
          <div className="blog-hero__grid">
            <div className="blog-hero__content">
              <div className="blog-hero__pill">
                <span className="blog-hero__pill-icon-box" aria-hidden="true">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="currentColor"
                  >
                    <path
                      d="M8 1L1 4.5V11.5L8 15L15 11.5V4.5L8 1Z"
                      fillOpacity="0.2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path d="M8 5L3 7.5L8 10L13 7.5L8 5Z" fill="currentColor" />
                  </svg>
                </span>
                <span>Scaalable Insights</span>
              </div>

              <h1 className="blog-hero__title">
                Insights, Ideas &amp;
                <br />
                Real-World Tech
              </h1>

              <p className="blog-hero__paragraph">
                Explore Scaalable&apos;s insights on technology, fresh ideas, and
                the business decisions that turn digital products into
                real-world impact.
              </p>

              <div className="blog-hero__actions">
                <div className="ins-btn-wrap">
                  <Button
                    href="#featured-articles"
                    size="md"
                    className="ins-btn-shimmer"
                    endIcon={
                      <ArrowRight
                        size={16}
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                    }
                  >
                    Browse Guides
                  </Button>
                </div>
              </div>
            </div>

            <div className="blog-hero__visual-wrap" aria-hidden="true">
              <svg
                viewBox="0 0 460 360"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="blog-hero__illustration"
              >
                <defs>
                  <linearGradient
                    id="cloud-grad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#eaf0fe" />
                    <stop offset="100%" stopColor="#dce6fc" />
                  </linearGradient>
                  <linearGradient
                    id="screen-art-grad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#c084fc" />
                  </linearGradient>
                </defs>

                <path
                  d="M130 110 C 130 65, 170 45, 215 50 C 245 35, 290 35, 325 55 C 365 45, 410 75, 415 125 C 435 155, 435 200, 400 230 C 405 265, 375 295, 330 295 C 295 305, 240 300, 205 285 C 165 295, 125 275, 115 235 C 85 205, 85 150, 130 110 Z"
                  fill="url(#cloud-grad)"
                />

                <g transform="translate(195, 40)">
                  <line
                    x1="16"
                    y1="-8"
                    x2="16"
                    y2="-2"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="2"
                    y1="-4"
                    x2="6"
                    y2="0"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="30"
                    y1="-4"
                    x2="26"
                    y2="0"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="-4"
                    y1="12"
                    x2="2"
                    y2="12"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="36"
                    y1="12"
                    x2="30"
                    y2="12"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M16 2 C 8 2, 4 8, 4 14 C 4 19, 8 23, 10 27 L 22 27 C 24 23, 28 19, 28 14 C 28 8, 24 2, 16 2 Z"
                    fill="#fbbf24"
                  />
                  <path
                    d="M13 14 Q 16 9, 19 14"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    fill="none"
                  />
                  <rect
                    x="11"
                    y="27"
                    width="10"
                    height="3"
                    rx="1.5"
                    fill="#94a3b8"
                  />
                  <rect
                    x="13"
                    y="30"
                    width="6"
                    height="2"
                    rx="1"
                    fill="#64748b"
                  />
                </g>

                <ellipse
                  cx="265"
                  cy="248"
                  rx="140"
                  ry="14"
                  fill="#94a3b8"
                  fillOpacity="0.28"
                />

                <g transform="translate(145, 218)">
                  <polygon points="15,16 245,16 260,28 0,28" fill="#4f46e5" />
                  <polygon points="30,0 230,0 245,16 15,16" fill="#c7d2fe" />
                  <polygon
                    points="110,8 150,8 152,14 108,14"
                    fill="#a5b4fc"
                  />
                </g>

                <g transform="translate(170, 78)">
                  <rect
                    x="4"
                    y="6"
                    width="210"
                    height="142"
                    rx="10"
                    fill="#1e1b4b"
                    fillOpacity="0.08"
                  />
                  <rect
                    width="210"
                    height="142"
                    rx="10"
                    fill="#0f172a"
                    stroke="#334155"
                    strokeWidth="2"
                  />
                  <rect
                    x="8"
                    y="8"
                    width="194"
                    height="126"
                    rx="5"
                    fill="#ffffff"
                  />
                  <rect
                    x="8"
                    y="8"
                    width="194"
                    height="15"
                    rx="5"
                    fill="#f8fafc"
                  />
                  <circle cx="18" cy="15" r="2.5" fill="#f87171" />
                  <circle cx="26" cy="15" r="2.5" fill="#fbbf24" />
                  <circle cx="34" cy="15" r="2.5" fill="#34d399" />
                  <rect
                    x="50"
                    y="12"
                    width="65"
                    height="6"
                    rx="3"
                    fill="#e2e8f0"
                  />

                  <g transform="translate(18, 32)">
                    <rect width="80" height="60" rx="6" fill="#f1f5f9" />
                    <path
                      d="M12 48 L32 26 L52 48 Z"
                      fill="url(#screen-art-grad)"
                    />
                    <path
                      d="M42 48 L56 34 L70 48 Z"
                      fill="url(#screen-art-grad)"
                      fillOpacity="0.7"
                    />
                    <circle cx="26" cy="20" r="5" fill="#fbbf24" />

                    <g transform="translate(90, 4)">
                      <rect
                        width="76"
                        height="8"
                        rx="4"
                        fill="#cbd5e1"
                      />
                      <rect
                        y="14"
                        width="60"
                        height="5"
                        rx="2.5"
                        fill="#e2e8f0"
                      />
                      <rect
                        y="23"
                        width="70"
                        height="5"
                        rx="2.5"
                        fill="#e2e8f0"
                      />
                      <rect
                        y="32"
                        width="45"
                        height="5"
                        rx="2.5"
                        fill="#e2e8f0"
                      />
                      <rect
                        y="44"
                        width="38"
                        height="12"
                        rx="4"
                        fill="#4f46e5"
                      />
                    </g>

                    <g transform="translate(0, 68)">
                      <rect
                        width="52"
                        height="20"
                        rx="4"
                        fill="#f8fafc"
                        stroke="#e2e8f0"
                        strokeWidth="0.8"
                      />
                      <rect
                        x="5"
                        y="5"
                        width="24"
                        height="3"
                        rx="1.5"
                        fill="#cbd5e1"
                      />
                      <rect
                        x="5"
                        y="11"
                        width="36"
                        height="4"
                        rx="2"
                        fill="#e2e8f0"
                      />
                      <rect
                        x="58"
                        y="0"
                        width="52"
                        height="20"
                        rx="4"
                        fill="#f8fafc"
                        stroke="#e2e8f0"
                        strokeWidth="0.8"
                      />
                      <rect
                        x="63"
                        y="5"
                        width="24"
                        height="3"
                        rx="1.5"
                        fill="#cbd5e1"
                      />
                      <rect
                        x="63"
                        y="11"
                        width="36"
                        height="4"
                        rx="2"
                        fill="#e2e8f0"
                      />
                      <rect
                        x="116"
                        y="0"
                        width="54"
                        height="20"
                        rx="4"
                        fill="#f8fafc"
                        stroke="#e2e8f0"
                        strokeWidth="0.8"
                      />
                      <rect
                        x="121"
                        y="5"
                        width="24"
                        height="3"
                        rx="1.5"
                        fill="#cbd5e1"
                      />
                      <rect
                        x="121"
                        y="11"
                        width="36"
                        height="4"
                        rx="2"
                        fill="#e2e8f0"
                      />
                    </g>
                  </g>
                </g>

                <g transform="translate(138, 175)">
                  <rect width="42" height="42" rx="12" fill="#3b5bf5" />
                  <text
                    x="21"
                    y="27"
                    fill="#ffffff"
                    fontSize="15"
                    fontWeight="800"
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    &lt;/&gt;
                  </text>
                </g>

                <g transform="translate(372, 140)">
                  <rect width="42" height="42" rx="12" fill="#10b981" />
                  <g transform="translate(12, 12)">
                    <rect x="0" y="8" width="4" height="10" rx="1" fill="#ffffff" />
                    <rect x="6" y="4" width="4" height="14" rx="1" fill="#ffffff" />
                    <rect x="12" y="0" width="4" height="18" rx="1" fill="#ffffff" />
                    <path
                      d="M1 6 L7 2 L13 -2"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </Container>
      </section>

      <div className="ins-divider" aria-hidden="true" />

      {/* ================= STATICALLY RENDERED BELOW-THE-FOLD SECTIONS ================= */}
      <InsightsBelowFold />
    </div>
  );
};

const BlogPage = () => (
  <InsightsErrorBoundary>
    <InsightsPageContent />
  </InsightsErrorBoundary>
);

export default BlogPage;
