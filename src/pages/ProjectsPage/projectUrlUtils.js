/**
 * Page-scoped URL sanitizer. Allows only https:// URLs and rejects
 * javascript:, data:, vbscript:, http:, or malformed values.
 */
export const sanitizeHttpsUrl = (rawUrl) => {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    return parsed.href;
  } catch {
    return null;
  }
};
