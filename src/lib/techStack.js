import { FaAws } from "react-icons/fa";
import { RiOpenaiFill } from "react-icons/ri";
import {
  SiDocker,
  SiFigma,
  SiKubernetes,
  SiLangchain,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiPytorch,
  SiReact,
  SiRedis,
  SiSupabase,
  SiTailwindcss,
  SiTensorflow,
  SiTypescript,
} from "react-icons/si";

/**
 * @typedef {Object} TechStackItem
 * @property {string} name
 * @property {import("react").ComponentType<{ className?: string, style?: import("react").CSSProperties }>} icon
 * @property {string} color
 * @property {string} [glow]
 */

/** @type {TechStackItem[]} */
export const TECH_STACK = [
  { name: "Kubernetes", icon: SiKubernetes, color: "#326CE5", glow: "#2563EB" },
  { name: "TensorFlow", icon: SiTensorflow, color: "#FF6F00", glow: "#F97316" },
  { name: "LangChain", icon: SiLangchain, color: "#1C3C3C", glow: "#6366F1" },
  { name: "Next.js", icon: SiNextdotjs, color: "#000000", glow: "#7C3AED" },
  { name: "React", icon: SiReact, color: "#087EA4", glow: "#06B6D4" },
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6", glow: "#2563EB" },
  { name: "Node.js", icon: SiNodedotjs, color: "#339933", glow: "#16A34A" },
  { name: "Python", icon: SiPython, color: "#3776AB", glow: "#6366F1" },
  { name: "AWS", icon: FaAws, color: "#FF9900", glow: "#F97316" },
  { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1", glow: "#2563EB" },
  { name: "Docker", icon: SiDocker, color: "#2496ED", glow: "#2563EB" },
  { name: "Figma", icon: SiFigma, color: "#F24E1E", glow: "#F97316" },
  { name: "OpenAI", icon: RiOpenaiFill, color: "#10A37F", glow: "#10B981" },
  { name: "PyTorch", icon: SiPytorch, color: "#EE4C2C", glow: "#EF4444" },
  { name: "MongoDB", icon: SiMongodb, color: "#47A248", glow: "#16A34A" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4", glow: "#06B6D4" },
  { name: "Supabase", icon: SiSupabase, color: "#3ECF8E", glow: "#10B981" },
  { name: "Redis", icon: SiRedis, color: "#DC382D", glow: "#EF4444" },
];

export default TECH_STACK;
