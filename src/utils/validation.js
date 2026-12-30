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
