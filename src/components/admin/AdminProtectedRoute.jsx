import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAdminAuth } from "../../context/AdminAuthContext";

/* UX-level route guard. Every protected backend API endpoint must still
   independently validate the HttpOnly session cookie on the server. */
const AdminProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAdminAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="admin-auth-gate" role="status" aria-live="polite">
        <div className="admin-auth-gate__card">
          <Loader2 size={28} className="admin-spin" aria-hidden="true" />
          <p>Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return children || <Outlet />;
};

export default AdminProtectedRoute;
