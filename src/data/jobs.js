/* ==========================================================================
   CAREERS STATIC COPY & SEO DESCRIPTORS — Scaalable Careers
   Live job listings are fetched dynamically from GET /api/jobs and
   GET /api/jobs/:id via src/services/jobsService.js (no hardcoded jobs).
   ========================================================================== */

import { absoluteUrl } from "../lib/site";

export const CAREERS_PATH = "/careers";

export const careersHero = {
  eyebrow: "CAREERS AT SCAALABLE",
  headline: "Build What's Next. Grow With Scaalable.",
  description:
    "Discover opportunities to learn, collaborate and contribute to meaningful technology and creative projects with Scaalable.",
  primaryCta: "Explore Open Positions",
  secondaryCta: "Why Scaalable?",
  badge: "We're Hiring",
};

export const whyJoinFeatures = [
  {
    id: "learn-by-doing",
    title: "Learn by Doing",
    description:
      "Explore practical tasks and develop your skills through hands-on work.",
    icon: "Laptop",
  },
  {
    id: "creative-problem-solving",
    title: "Creative Problem-Solving",
    description:
      "Contribute ideas and explore thoughtful solutions to real challenges.",
    icon: "Lightbulb",
  },
  {
    id: "collaboration-ownership",
    title: "Collaboration & Ownership",
    description:
      "Communicate ideas, coordinate with teammates and take responsibility for assigned work.",
    icon: "Users",
  },
  {
    id: "continuous-learning",
    title: "Continuous Learning",
    description:
      "Build your knowledge through research, experimentation and feedback.",
    icon: "BookOpen",
  },
];

export const lifeAtScaalable = {
  title: "Bring Your Ideas. Build Your Future.",
  subtitle:
    "We believe in curiosity, craftsmanship, and hands-on initiative. Whether you are crafting code, designing intuitive interfaces, or optimizing conversational discovery, Scaalable offers an open space to explore modern technology and create work you are proud of.",
  pillars: [
    {
      title: "Hands-on Exploration",
      description:
        "Tackle realistic project challenges with support from experienced mentors and engineers.",
    },
    {
      title: "Open Knowledge Sharing",
      description:
        "Exchange insights across AI, engineering, design, and search optimization in a collaborative setting.",
    },
    {
      title: "Impact-Driven Initiatives",
      description:
        "Contribute directly to production-grade software prototypes and client-facing digital strategies.",
    },
  ],
};

/* ==========================================================================
   SEO DESCRIPTORS
   ========================================================================== */

const mapSchemaEmploymentType = (type = "") => {
  const lower = String(type).toLowerCase();
  if (lower.includes("full")) return "FULL_TIME";
  if (lower.includes("part")) return "PART_TIME";
  if (lower.includes("intern")) return "INTERN";
  if (lower.includes("contract") || lower.includes("freelance")) return "CONTRACTOR";
  return "OTHER";
};

const toIsoDate = (value) => {
  if (!value) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().split("T")[0];
};

export const careersSeo = () => ({
  meta: {
    title: "Careers at Scaalable | Open Positions",
    description:
      "Explore published career and internship opportunities at Scaalable across Engineering, AI, Digital Marketing, Creative, and Recruitment.",
    canonical: absoluteUrl("/careers"),
  },
  jsonLd: [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Careers at Scaalable",
      url: absoluteUrl("/careers"),
      description:
        "Explore open career opportunities and roles at Scaalable.",
    },
  ],
});

export const jobDetailSeo = (job) => {
  if (!job) {
    return {
      meta: {
        title: "Role Not Found | Scaalable Careers",
        description: "The requested career opening could not be found.",
        canonical: null,
        robots: "noindex, follow",
      },
      jsonLd: [],
    };
  }

  const identifier = job.routeId || job.id || job.slug;
  const locationLabel = job.location || job.workMode || "Remote";
  const employmentType = job.employmentType || "Role";
  const isRemote = `${job.location || ""} ${job.workMode || ""}`
    .toLowerCase()
    .includes("remote");
  const datePosted = toIsoDate(job.publishedAt);
  const validThrough = toIsoDate(job.applicationDeadline);

  return {
    meta: {
      title: `${job.title} (${employmentType}, ${locationLabel}) | Scaalable Careers`,
      description: `${job.shortDescription || job.description} ${locationLabel} opportunity at Scaalable.`,
      canonical: absoluteUrl(`/careers/${identifier}`),
    },
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "JobPosting",
        title: job.title,
        description: job.description || job.shortDescription,
        ...(datePosted ? { datePosted } : {}),
        ...(validThrough ? { validThrough } : {}),
        employmentType: mapSchemaEmploymentType(employmentType),
        hiringOrganization: {
          "@type": "Organization",
          name: "Scaalable",
          sameAs: absoluteUrl("/"),
        },
        ...(isRemote ? { jobLocationType: "TELECOMMUTE" } : {}),
      },
    ],
  };
};
