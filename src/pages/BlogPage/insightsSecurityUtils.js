export const MAX_SEARCH_LENGTH = 100;

/**
 * Treats search input as untrusted: forces string and caps length
 * to MAX_SEARCH_LENGTH.
 */
export const sanitizeSearchQuery = (rawValue) => {
  if (typeof rawValue !== "string") return "";
  return rawValue.slice(0, MAX_SEARCH_LENGTH);
};

/**
 * Page-scoped URL sanitizer for share links. Allows only https: and mailto:
 * protocols, rejecting javascript:, data:, vbscript:, http:, or malformed URLs.
 */
export const sanitizeShareUrl = (rawUrl) => {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "mailto:") {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
};
