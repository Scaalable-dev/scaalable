import { absoluteUrl } from "../../lib/site";
import { breadcrumbs, webPage } from "../../lib/structuredData";
import { testimonials } from "../../components/sections/Testimonials/testimonialsData";

export const TESTIMONIALS_PATH = "/testimonials";

export const testimonialsMeta = {
  title: "Client Testimonials | Scaalable",
  description:
    "Read verified client feedback on working with Scaalable across web development, custom software engineering, UI/UX design, and AI automation.",
  canonical: absoluteUrl(TESTIMONIALS_PATH),
};

/* Complete SEO payload consumed by applyPageSeo on navigation and by
   scripts/prerender.mjs at build time. */
export const testimonialsSeo = () => ({
  meta: testimonialsMeta,
  jsonLd: [
    webPage({
      path: TESTIMONIALS_PATH,
      title: testimonialsMeta.title,
      description: testimonialsMeta.description,
      type: "CollectionPage",
    }),
    breadcrumbs([{ name: "Testimonials", path: TESTIMONIALS_PATH }]),
  ],
});

/* ==========================================================================
   1 — HERO & TRUST STATS
   ========================================================================== */

export const testimonialsHero = {
  badge: "Client Testimonials",
  title: "Trusted by teams building software that scales.",
  description:
    "Real feedback from founders, product leaders, and operations teams who partnered with Scaalable to design, engineer, and grow their digital platforms.",
  primaryCta: {
    text: "Start a Conversation",
    to: "/contact#contact-form",
  },
  secondaryCta: {
    text: "Explore Our Services",
    to: "/services",
  },
};

export const trustStats = [
  {
    id: "rating",
    value: 5.0,
    decimals: 1,
    suffix: "/5",
    label: "Average Client Rating",
  },
  {
    id: "reviews",
    value: testimonials.length,
    decimals: 0,
    suffix: "+",
    label: "Featured Client Stories",
  },
  {
    id: "satisfaction",
    value: 98,
    decimals: 0,
    suffix: "%",
    label: "Client Satisfaction Rate",
  },
  {
    id: "delivery",
    value: 100,
    decimals: 0,
    suffix: "%",
    label: "On-Time Milestone Delivery",
  },
];

/* ==========================================================================
   2 — FEATURED TESTIMONIAL
   References the existing dataset from src/components/sections/Testimonials
   without duplicating review copy.
   ========================================================================== */

export const featuredTestimonial = {
  badge: "Featured Story",
  heading: "Partnership built on clarity and execution.",
  description:
    "Every engagement is measured by how reliably it ships and how well it performs once it is live.",
  quote: testimonials[0],
  highlights: [
    "Delivered on schedule",
    "Transparent weekly updates",
    "Exceeded product expectations",
  ],
};

/* ==========================================================================
   3 — SPOTLIGHT GRID METADATA
   Presentation labels keyed by testimonial id so we reuse testimonialsData.js
   as the single source of truth for all client reviews.
   ========================================================================== */

export const spotlightSection = {
  badge: "Client Spotlights",
  title: "How teams describe working with us",
  description:
    "Consistent engineering quality, clear communication, and measurable outcomes across every stage of delivery.",
};

export const testimonialTagsById = {
  1: { category: "End-to-End Delivery", metric: "On-time launch" },
  2: { category: "Scalable Architecture", metric: "Repeat partner" },
  3: { category: "Product Engineering", metric: "High team adoption" },
  4: { category: "Ongoing Support", metric: "Smooth execution" },
  5: { category: "Design to Deployment", metric: "Full ownership" },
  6: { category: "Growth & Performance", metric: "Measurable impact" },
};
