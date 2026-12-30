/* ==========================================================================
   ADMIN AUTHENTICATION SERVICE
   Uses backend HttpOnly cookie authentication exclusively (`credentials: "include"`).
   Never stores JWTs, secrets, or session tokens in localStorage or sessionStorage.
   ========================================================================== */

import { apiRequest } from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";

const normalizeAdminProfile = (payload) => {
  if (!payload || typeof payload !== "object") return null;

  const candidate =
    payload.admin ||
    payload.user ||
    payload.data?.admin ||
    payload.data?.user ||
    payload.data ||
    payload;

  if (!candidate || typeof candidate !== "object") return null;

  const email = candidate.email ?? "";
  const name =
    candidate.name ??
    candidate.full_name ??
    candidate.fullName ??
    candidate.username ??
    (email ? email.split("@")[0] : "");

  // Require at least an id, email, or name so an empty `{ success: true }` without
  // user data isn't mistaken for an authenticated profile on `/me`.
  if (!candidate.id && !candidate.admin_id && !email && !name) {
    return null;
  }

  return {
    id: candidate.id ?? candidate.admin_id ?? null,
    name: name || "Administrator",
    email,
    role: candidate.role ?? "Admin",
  };
};

/**
 * Authenticates the admin via POST /api/admin/login.
 * The backend sets the HttpOnly authentication cookie in the response.
 */
export const loginAdmin = async ({ email, password }) => {
  const payload = await apiRequest(API_ENDPOINTS.adminLogin, {
    method: "POST",
    body: {
      email: email.trim(),
      password,
    },
    withCredentials: true,
    skipUnauthorizedHandler: true,
  });

  // If the login response includes the admin object, use it; otherwise verify via /me.
  const profile = normalizeAdminProfile(payload);
  if (profile) {
    return profile;
  }

  const verifiedProfile = await fetchCurrentAdmin();
  return (
    verifiedProfile || {
      id: null,
      name: email.trim().split("@")[0] || "Administrator",
      email: email.trim(),
      role: "Admin",
    }
  );
};

/**
 * Checks the active HttpOnly cookie session via GET /api/admin/me.
 */
export const fetchCurrentAdmin = async (signal) => {
  const payload = await apiRequest(API_ENDPOINTS.adminMe, {
    method: "GET",
    signal,
    withCredentials: true,
    skipUnauthorizedHandler: true,
  });

  return normalizeAdminProfile(payload);
};

/**
 * Clears the backend HttpOnly authentication cookie via POST /api/admin/logout.
 */
export const logoutAdmin = async () => {
  await apiRequest(API_ENDPOINTS.adminLogout, {
    method: "POST",
    withCredentials: true,
    skipUnauthorizedHandler: true,
  });
};
