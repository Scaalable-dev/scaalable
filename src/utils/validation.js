/* ==========================================================================
   SHARED FORM VALIDATION UTILITIES
   Reusable validators shared across ApplicationForm, AdminLoginPage, JobForm.
   ========================================================================== */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_PATTERN = /^[+]?[\d\s().-]{7,20}$/;
export const HTTP_URL_PATTERN = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export const CURRENT_YEAR = new Date().getFullYear();
export const MIN_GRADUATION_YEAR = 1960;
export const MAX_GRADUATION_YEAR = CURRENT_YEAR + 6;

export const isValidEmail = (value) =>
  EMAIL_PATTERN.test(String(value || "").trim());

export const isValidPhone = (value) => {
  const trimmed = String(value || "").trim();
  const digits = trimmed.replace(/\D/g, "");
  return (
    PHONE_PATTERN.test(trimmed) && digits.length >= 10 && digits.length <= 15
  );
};

export const isValidHttpUrl = (value) =>
  HTTP_URL_PATTERN.test(String(value || "").trim());

const DRIVE_ID_PATTERN = /^[a-zA-Z0-9_-]{10,}$/;

/**
 * Validates and canonicalizes a public Google Drive (or Google Docs) HTTPS URL.
 * Matches backend validation in applicationValidator.js.
 */
export const normalizeGoogleDriveUrl = (value, { allowFolders = false } = {}) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return null;

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;

  const host = parsed.hostname.toLowerCase();

  if (host === "drive.google.com") {
    const fileMatch = parsed.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)(?:\/|$)/);
    if (fileMatch && DRIVE_ID_PATTERN.test(fileMatch[1])) {
      return `https://drive.google.com/file/d/${fileMatch[1]}/view`;
    }

    if (parsed.pathname === "/open" || parsed.pathname === "/uc") {
      const id = parsed.searchParams.get("id");
      if (id && DRIVE_ID_PATTERN.test(id)) {
        return `https://drive.google.com/file/d/${id}/view`;
      }
    }

    if (allowFolders) {
      const folderMatch = parsed.pathname.match(
        /^\/drive\/(?:u\/\d+\/)?folders\/([a-zA-Z0-9_-]+)(?:\/|$)/,
      );
      if (folderMatch && DRIVE_ID_PATTERN.test(folderMatch[1])) {
        return `https://drive.google.com/drive/folders/${folderMatch[1]}`;
      }
    }

    return null;
  }

  if (host === "docs.google.com") {
    const docMatch = parsed.pathname.match(/^\/document\/d\/([a-zA-Z0-9_-]+)(?:\/|$)/);
    if (docMatch && DRIVE_ID_PATTERN.test(docMatch[1])) {
      return `https://docs.google.com/document/d/${docMatch[1]}/view`;
    }
  }

  return null;
};

export const isValidGoogleDriveUrl = (value, options) =>
  normalizeGoogleDriveUrl(value, options) !== null;

/**
 * Derives a direct download URL for a Google Drive file URL (returns null for Docs/folders).
 */
export const getGoogleDriveDownloadUrl = (value) => {
  const canonical = normalizeGoogleDriveUrl(value, { allowFolders: false });
  if (!canonical) return null;
  const match = canonical.match(/^https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)\/view$/);
  return match
    ? `https://drive.google.com/uc?export=download&id=${match[1]}`
    : null;
};

export const isValidGraduationYear = (value) => {
  const raw = String(value || "").trim();
  if (!/^\d{4}$/.test(raw)) return false;
  const num = Number(raw);
  return num >= MIN_GRADUATION_YEAR && num <= MAX_GRADUATION_YEAR;
};

export const isNonNegativeNumber = (value) => {
  const raw = String(value ?? "").trim();
  if (raw === "") return false;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0;
};
