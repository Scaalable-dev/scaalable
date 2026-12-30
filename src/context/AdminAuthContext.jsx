import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { setUnauthorizedHandler } from "../services/apiClient";
import {
  fetchCurrentAdmin,
  loginAdmin,
  logoutAdmin,
} from "../services/authService";
import { notifyError } from "../utils/notify";

const AdminAuthContext = createContext(null);

/* Admin session state lives strictly in React memory and is backed by the
   server's HttpOnly cookie. No JWT or token is ever written to localStorage
   or sessionStorage. */
export const AdminAuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationRef = useRef(location);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  const [reloadKey, setReloadKey] = useState(0);
  const [authState, setAuthState] = useState({
    checkedKey: -1,
    admin: null,
    sessionError: "",
  });

  // Global 401 handler for any protected admin API request
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAuthState((prev) => ({
        ...prev,
        admin: null,
      }));

      const currentPath =
        locationRef.current.pathname + locationRef.current.search;
      if (!locationRef.current.pathname.startsWith("/admin/login")) {
        notifyError("Session Expired", "Please sign in again to continue.");
        navigate("/admin/login", {
          replace: true,
          state: { from: currentPath },
        });
      }
    });

    return () => setUnauthorizedHandler(null);
  }, [navigate]);

  // Verify HttpOnly cookie session on admin app startup via GET /api/admin/me
  useEffect(() => {
    const controller = new AbortController();

    fetchCurrentAdmin(controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return;
        setAuthState({
          checkedKey: reloadKey,
          admin: profile,
          sessionError: "",
        });
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;

        // 401/403 simply means no active session (not an unexpected server error)
        const isUnauthenticated = err?.status === 401 || err?.status === 403;
        setAuthState({
          checkedKey: reloadKey,
          admin: null,
          sessionError: isUnauthenticated
            ? ""
            : err?.message || "Unable to verify admin session with the server.",
        });
      });

    return () => controller.abort();
  }, [reloadKey]);

  const isLoading = authState.checkedKey !== reloadKey;
  const { admin, sessionError } = authState;

  const login = useCallback(async ({ email, password }) => {
    const profile = await loginAdmin({ email, password });
    setAuthState((prev) => ({
      ...prev,
      admin: profile,
      sessionError: "",
    }));
    return profile;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAdmin();
    } finally {
      setAuthState((prev) => ({
        ...prev,
        admin: null,
        sessionError: "",
      }));
    }
  }, []);

  const refreshSession = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  const value = useMemo(
    () => ({
      admin,
      isAuthenticated: Boolean(admin),
      isLoading,
      sessionError,
      login,
      logout,
      refreshSession,
    }),
    [admin, isLoading, sessionError, login, logout, refreshSession],
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return context;
};
