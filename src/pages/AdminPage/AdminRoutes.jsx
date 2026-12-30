import { Navigate, Route, Routes } from "react-router-dom";

import { AdminAuthProvider } from "../../context/AdminAuthContext";
import AdminProtectedRoute from "../../components/admin/AdminProtectedRoute";
import AdminLayout from "../../components/admin/AdminLayout";
import AdminLoginPage from "./AdminLoginPage";
import AdminDashboardPage from "./AdminDashboardPage";
import AdminJobsPage from "./AdminJobsPage";
import AdminJobEditorPage from "./AdminJobEditorPage";
import AdminApplicationsPage from "./AdminApplicationsPage";
import AdminApplicationDetailPage from "./AdminApplicationDetailPage";
import AdminQueriesPage from "./AdminQueriesPage";

/* Mounted lazily at `/admin/*` in App.jsx so zero admin code, CSS, or auth
   requests run when visitors browse public pages. */
const AdminRoutes = () => (
  <AdminAuthProvider>
    <Routes>
      <Route path="login" element={<AdminLoginPage />} />

      <Route element={<AdminProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="jobs" element={<AdminJobsPage />} />
          <Route path="jobs/create" element={<AdminJobEditorPage />} />
          <Route path="jobs/:id/edit" element={<AdminJobEditorPage />} />
          <Route path="applications" element={<AdminApplicationsPage />} />
          <Route
            path="applications/:id"
            element={<AdminApplicationDetailPage />}
          />
          <Route path="queries" element={<AdminQueriesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  </AdminAuthProvider>
);

export default AdminRoutes;
