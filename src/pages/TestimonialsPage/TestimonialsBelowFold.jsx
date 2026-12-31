import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { m, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Quote,
  Star,
} from "lucide-react";

import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Container from "../../components/ui/Container";
import SectionHeading from "../../components/ui/SectionHeading";
import Testimonials from "../../components/sections/Testimonials";
import { testimonials } from "../../components/sections/Testimonials/testimonialsData";
import CTA from "../../components/sections/CTA";
import logoIcon64 from "../../assets/images/logo-icon-64x64.webp";
import logoIcon from "../../assets/images/logo-icon.webp";

import {
  attachDelegatedSpotlight,
  clientOutcomes,
  clientOutcomesIntro,
  featuredTestimonialIntro,
  scheduleAfterPaint,
} from "./testimonialsPageData";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const TestimonialsBelowFold = () => {
  const carouselRef = useRef(null);
  const featuredWrapRef = useRef(null);
  const outcomesGridRef = useRef(null);
  const rootRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [featuredId, setFeaturedId] = useState(testimonials[0]?.id ?? 1);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Defer delegated spotlight listeners & lightweight CSS reveal observer until after paint
  useEffect(() => {
    const cleanups = [];

    const cancelIdle = scheduleAfterPaint(() => {
      const finePointer =
        typeof window.matchMedia === "function" &&
        window.matchMedia(FINE_POINTER_QUERY).matches;
      if (!finePointer || reduceMotion) return;

      [featuredWrapRef.current, carouselRef.current, outcomesGridRef.current]
        .filter(Boolean)
        .forEach((grid) => {
          cleanups.push(attachDelegatedSpotlight(grid, ".tp-spotlight-card"));
        });
    });

    const container = rootRef.current;
    if (!container) {
      return () => {
        cancelIdle();
        cleanups.forEach((fn) => fn());
      };
    }

    const revealNodes = container.querySelectorAll("[data-tp-reveal]");
    if (reduceMotion || typeof IntersectionObserver !== "function") {
      revealNodes.forEach((node) => node.classList.add("is-revealed"));
      return () => {
        cancelIdle();
        cleanups.forEach((fn) => fn());
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    revealNodes.forEach((node) => observer.observe(node));

    return () => {
      cancelIdle();
      cleanups.forEach((fn) => fn());
      observer.disconnect();
    };
  }, [reduceMotion]);

  const safeTestimonials = Array.isArray(testimonials) ? testimonials : [];
  const featured =
    safeTestimonials.find((item) => item.id === featuredId) ??
    safeTestimonials[0];

  const scrollToSlide = (index) => {
    const track = carouselRef.current;
    if (!track || safeTestimonials.length === 0) return;

    const clamped = Math.max(
      0,
      Math.min(index, safeTestimonials.length - 1),
    );
    const slides = track.querySelectorAll("[data-tp-slide]");
    const targetSlide = slides[clamped];

    if (targetSlide) {
      targetSlide.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "nearest",
        inline: "start",
      });
      setCarouselIndex(clamped);
    }
  };

  const handleCarouselScroll = () => {
    const track = carouselRef.current;
    if (!track) return;
    const slides = track.querySelectorAll("[data-tp-slide]");
    if (!slides.length) return;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let minDistance = Infinity;

    slides.forEach((slide, idx) => {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const dist = Math.abs(trackCenter - slideCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closest = idx;
      }
    });

    setCarouselIndex(closest);
  };

  return (
    <div ref={rootRef}>
      {/* ==================== 2. FEATURED TESTIMONIAL & CAROUSEL ==================== */}
      {featured && (
        <section
          className="testimonials-featured section-wash section-wash--out tp-below-fold"
          id="featured-testimonial"
          aria-labelledby="testimonials-featured-title"
        >
          <Container>
            <div data-tp-reveal className="tp-reveal">
              <SectionHeading
                badge={featuredTestimonialIntro.badge}
                title={featuredTestimonialIntro.title}
                description={featuredTestimonialIntro.description}
                align="center"
                className="testimonials-featured__heading"
              />
            </div>

            <div data-tp-reveal className="tp-reveal">
              <div
                className="testimonials-featured__selector"
                role="tablist"
                aria-label="Select a featured client review"
              >
                {safeTestimonials.map((item) => {
                  const isActive = item.id === featured.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`testimonials-featured__tab ${
                        isActive ? "is-active" : ""
                      }`.trim()}
                      onClick={() => setFeaturedId(item.id)}
                    >
                      {isActive && (
                        <m.span
                          layoutId="tp-featured-tab-pill"
                          className="testimonials-featured__tab-pill"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 360, damping: 32 }
                          }
                          aria-hidden="true"
                        />
                      )}
                      <span className="testimonials-featured__tab-label">
                        {item.company}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              ref={featuredWrapRef}
              data-tp-reveal
              className="tp-reveal"
            >
              <Card
                padding="lg"
                className="testimonials-featured__card tp-spotlight-card"
                aria-live="polite"
              >
                <div className="testimonials-featured__header">
                  <Badge variant="primary" size="sm">
                    {featuredTestimonialIntro.eyebrow}
                  </Badge>

                  <div
                    className="testimonials-featured__stars"
                    role="img"
                    aria-label={`${featured.rating} out of 5 stars`}
                  >
                    {Array.from({ length: featured.rating }).map((_, index) => (
                      <span
                        key={`${featured.id}-star-${index}`}
                        className="testimonials-featured__star-item"
                        style={{ "--star-idx": index }}
                      >
                        <Star
                          size={18}
                          fill="currentColor"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </span>
                    ))}
                  </div>
                </div>

                <div className="testimonials-featured__quote-wrap">
                  <span
                    className="testimonials-featured__quote-mark"
                    aria-hidden="true"
                  >
                    <Quote size={46} strokeWidth={1.5} />
                  </span>

                  <blockquote
                    className="testimonials-featured__quote"
                    id="testimonials-featured-title"
                  >
                    &ldquo;{featured.review}&rdquo;
                  </blockquote>
                </div>

                <div className="testimonials-featured__footer">
                  <div className="testimonials-featured__author">
                    <span
                      className={`testimonials-featured__avatar-ring ${
                        imageLoaded ? "is-loaded" : ""
                      }`.trim()}
                    >
                      <img
                        src={logoIcon64}
                        srcSet={`${logoIcon64} 1x, ${logoIcon} 2x`}
                        alt={`Scaalable verified partnership badge for ${featured.company}`}
                        width="52"
                        height="52"
                        className={`testimonials-featured__mark ${
                          imageLoaded ? "is-loaded" : ""
                        }`.trim()}
                        loading="lazy"
                        decoding="async"
                        onLoad={() => setImageLoaded(true)}
                      />
                    </span>

                    <div>
                      <p className="testimonials-featured__company">
                        {featured.company}
                      </p>
                      <p className="testimonials-featured__meta">
                        Verified Client Feedback · Scaalable Partner
                      </p>
                    </div>
                  </div>

                  <div className="tp-btn-wrap">
                    <Button
                      as={Link}
                      to={featuredTestimonialIntro.cta.to}
                      variant="outline"
                      size="sm"
                      endIcon={
                        <ArrowRight
                          size={16}
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      }
                    >
                      {featuredTestimonialIntro.cta.text}
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {safeTestimonials.length > 0 && (
              <div
                data-tp-reveal
                className="tp-carousel-wrap tp-reveal"
                aria-roledescription="carousel"
                aria-label="Client testimonial highlights carousel"
              >
                <div className="tp-carousel__controls">
                  <p className="tp-carousel__label">
                    Swipe or step through verified stories
                  </p>
                  <div className="tp-carousel__arrows">
                    <button
                      type="button"
                      className="tp-carousel__arrow"
                      aria-label="Previous testimonial"
                      onClick={() => scrollToSlide(carouselIndex - 1)}
                      disabled={carouselIndex === 0}
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="tp-carousel__arrow"
                      aria-label="Next testimonial"
                      onClick={() => scrollToSlide(carouselIndex + 1)}
                      disabled={carouselIndex >= safeTestimonials.length - 1}
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div
                  ref={carouselRef}
                  className="tp-carousel"
                  onScroll={handleCarouselScroll}
                  tabIndex={0}
                  aria-label="Scrollable testimonial cards"
                >
                  {safeTestimonials.map((item, idx) => (
                    <article
                      key={item.id}
                      data-tp-slide={idx}
                      className="tp-carousel__slide tp-spotlight-card"
                    >
                      <div className="tp-carousel__slide-head">
                        <Badge variant="outline" size="sm" icon={false}>
                          {item.company}
                        </Badge>
                        <span
                          className="tp-carousel__slide-stars"
                          role="img"
                          aria-label={`${item.rating} out of 5 stars`}
                        >
                          {Array.from({ length: item.rating }).map((_, s) => (
                            <Star
                              key={s}
                              size={14}
                              fill="currentColor"
                              aria-hidden="true"
                            />
                          ))}
                        </span>
                      </div>

                      <p className="tp-carousel__slide-quote">
                        &ldquo;{item.review}&rdquo;
                      </p>
                    </article>
                  ))}
                </div>

                <div
                  className="tp-carousel__dots"
                  role="tablist"
                  aria-label="Carousel slide progress"
                >
                  {safeTestimonials.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === carouselIndex}
                      aria-label={`Show testimonial from ${item.company}`}
                      className={`tp-carousel__dot ${
                        idx === carouselIndex ? "is-active" : ""
                      }`.trim()}
                      onClick={() => scrollToSlide(idx)}
                    />
                  ))}
                </div>
              </div>
            )}
          </Container>
        </section>
      )}

      <div className="tp-divider" aria-hidden="true" />

      {/* ==================== 3. EXISTING TESTIMONIALS SECTION ==================== */}
      <div className="tp-below-fold">
        <Testimonials />
      </div>

      <div className="tp-divider" aria-hidden="true" />

      {/* ==================== 4. CLIENT OUTCOMES STAGGERED GRID ==================== */}
      <section
        className="testimonials-outcomes section-wash tp-below-fold"
        id="client-outcomes"
        aria-labelledby="testimonials-outcomes-heading"
      >
        <Container>
          <div
            data-tp-reveal
            className="tp-reveal"
            id="testimonials-outcomes-heading"
          >
            <SectionHeading
              badge={clientOutcomesIntro.badge}
              title={clientOutcomesIntro.title}
              description={clientOutcomesIntro.description}
              align="center"
              className="testimonials-outcomes__heading"
            />
          </div>

          <div
            ref={outcomesGridRef}
            className="testimonials-outcomes__grid"
          >
            {clientOutcomes.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  data-tp-reveal
                  className="testimonials-outcomes__item tp-reveal"
                  style={{ "--reveal-delay": `${(index % 3) * 70}ms` }}
                >
                  <Card
                    hover
                    padding="lg"
                    className="testimonials-outcomes__card tp-spotlight-card"
                  >
                    <div className="testimonials-outcomes__card-top">
                      <span
                        className="testimonials-outcomes__icon"
                        aria-hidden="true"
                      >
                        <Icon size={20} strokeWidth={1.9} />
                      </span>

                      <Badge variant="outline" size="sm" icon={false}>
                        {item.badge}
                      </Badge>
                    </div>

                    <h3 className="testimonials-outcomes__card-title">
                      {item.title}
                    </h3>

                    <p className="testimonials-outcomes__card-desc">
                      {item.description}
                    </p>

                    <p className="testimonials-outcomes__metric">
                      {item.metric}
                    </p>
                  </Card>
                </div>
              );
            })}
          </div>

          <div data-tp-reveal className="testimonials-outcomes__cta tp-reveal">
            <div className="tp-btn-wrap">
              <Button
                as={Link}
                to={clientOutcomesIntro.cta.to}
                variant="outline"
                size="lg"
                endIcon={
                  <ArrowRight
                    size={18}
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                }
              >
                {clientOutcomesIntro.cta.text}
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <div className="tp-divider" aria-hidden="true" />

      {/* ==================== 5. CLOSING CTA ==================== */}
      <div className="tp-below-fold">
        <CTA />
      </div>
    </div>
  );
};

export default TestimonialsBelowFold;
