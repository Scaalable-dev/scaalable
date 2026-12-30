/* ==========================================================================
   SHARED FORMATTING UTILITIES
   Centralizes date, time, date-filter key, and experience formatting across
   both public Careers pages and the Admin Dashboard.
   ========================================================================== */

export const formatDate = (value, fallback = "—") => {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const formatDateTime = (value, fallback = "—") => {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatTime = (value) => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const toDateKey = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const formatExperience = (value, { short = false } = {}) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return "—";
  }
  const num = Number(value);
  if (!Number.isNaN(num)) {
    if (short) return `${num} ${num === 1 ? "yr" : "yrs"}`;
    return `${num} ${num === 1 ? "year" : "years"}`;
  }
  return String(value);
};
