import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Briefcase,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  X,
} from "lucide-react";

import logo from "../../assets/images/logo.webp";
import logoIcon from "../../assets/images/logo-icon.webp";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { applyPageSeo } from "../../lib/pageMeta";
import { notifyError, notifySuccess } from "../../utils/notify";
import { AdminDialog } from "./AdminUI";
import Button from "../ui/Button";
import "./AdminLayout.css";

const SIDEBAR_ITEMS = [
  {
    to: "/admin/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/admin/jobs",
    label: "Manage Jobs",
    icon: Briefcase,
    end: false,
  },
  {
    to: "/admin/applications",
    label: "Applications",
    icon: FileText,
    end: false,
  },
  {
    to: "/admin/queries",
    label: "Contact Queries",
    icon: MessageSquare,
    end: false,
  },
];

const resolveSectionTitle = (pathname) => {
  if (pathname.startsWith("/admin/jobs/create")) return "Create Job Opening";
  if (pathname.includes("/admin/jobs/") && pathname.endsWith("/edit")) {
    return "Edit Job Opening";
  }
  if (pathname.startsWith("/admin/jobs")) return "Manage Jobs";
  if (pathname.startsWith("/admin/applications/")) return "Application Details";
  if (pathname.startsWith("/admin/applications")) return "Applications";
  if (pathname.startsWith("/admin/queries")) return "Contact Queries";
  return "Dashboard";
};

const AdminLayout = () => {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const sectionTitle = resolveSectionTitle(location.pathname);

  useEffect(() => {
    applyPageSeo({
      meta: {
        title: `${sectionTitle} | Scaalable Admin`,
        description: "Scaalable Career Portal administration.",
        canonical: null,
        robots: "noindex, nofollow",
      },
      jsonLd: [],
    });
  }, [sectionTitle]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [mobileMenuOpen]);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      notifySuccess("Signed Out", "You have been safely signed out.");
      navigate("/admin/login", { replace: true });
    } catch (err) {
      notifyError(
        "Sign Out Notice",
        err?.message || "Session cleared locally. Please sign in again.",
      );
      navigate("/admin/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
      setLogoutDialogOpen(false);
    }
  };

  const initials = (admin?.name || admin?.email || "A")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div
      className={`admin-shell ${sidebarCollapsed ? "admin-shell--collapsed" : ""}`}
    >
      {/* Mobile drawer backdrop */}
      {mobileMenuOpen && (
        <div
          className="admin-shell__backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ================= Sidebar ================= */}
      <aside
        className={`admin-sidebar ${mobileMenuOpen ? "admin-sidebar--open" : ""} ${
          sidebarCollapsed ? "admin-sidebar--collapsed" : ""
        }`}
        aria-label="Admin sidebar navigation"
      >
        <div className="admin-sidebar__brand">
          <Link
            to="/admin/dashboard"
            className="admin-sidebar__logo-link"
            title="Scaalable Admin Dashboard"
            onClick={() => setMobileMenuOpen(false)}
          >
            {sidebarCollapsed ? (
              <img
                src={logoIcon}
                alt="Scaalable"
                className="admin-sidebar__logo-icon"
              />
            ) : (
              <>
                <img
                  src={logo}
                  alt="Scaalable"
                  className="admin-sidebar__logo"
                />
                <span className="admin-sidebar__pill">
                  <ShieldCheck size={12} aria-hidden="true" />
                  <span>Admin</span>
                </span>
              </>
            )}
          </Link>

          <button
            type="button"
            className="admin-sidebar__mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="admin-sidebar__nav">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={sidebarCollapsed ? item.label : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `admin-sidebar__link ${isActive ? "admin-sidebar__link--active" : ""}`
                }
              >
                <Icon size={19} strokeWidth={2} aria-hidden="true" />
                <span className="admin-sidebar__link-text">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Utility & Logout */}
        <div className="admin-sidebar__footer">
          <Link
            to="/careers"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-sidebar__site-link"
            title={sidebarCollapsed ? "Open Public Careers Page" : undefined}
          >
            <ExternalLink size={15} aria-hidden="true" />
            <span className="admin-sidebar__link-text">Public Careers</span>
          </Link>

          <button
            type="button"
            className="admin-sidebar__logout"
            onClick={() => setLogoutDialogOpen(true)}
            title={sidebarCollapsed ? "Logout" : undefined}
          >
            <LogOut size={17} aria-hidden="true" />
            <span className="admin-sidebar__link-text">Logout</span>
          </button>
        </div>
      </aside>

      {/* ================= Main Workspace ================= */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-topbar__icon-btn admin-topbar__mobile-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            <button
              type="button"
              className="admin-topbar__icon-btn admin-topbar__collapse-btn"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label={
                sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen size={18} />
              ) : (
                <PanelLeftClose size={18} />
              )}
            </button>

            <div className="admin-topbar__heading">
              <span className="admin-topbar__breadcrumb">Career Portal</span>
              <span className="admin-topbar__sep" aria-hidden="true">
                /
              </span>
              <strong className="admin-topbar__current">{sectionTitle}</strong>
            </div>
          </div>

          {/* Admin Profile Section & Quick Logout */}
          <div className="admin-topbar__right">
            <div className="admin-profile">
              <span className="admin-profile__avatar" aria-hidden="true">
                {initials}
              </span>
              <div className="admin-profile__meta">
                <strong className="admin-profile__name">
                  {admin?.name || "Administrator"}
                </strong>
                <span className="admin-profile__email">
                  {admin?.email || admin?.role || "Admin"}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="admin-topbar__logout-btn"
              onClick={() => setLogoutDialogOpen(true)}
              aria-label="Logout"
              title="Logout"
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>

      {/* Confirm Logout Dialog */}
      <AdminDialog
        isOpen={logoutDialogOpen}
        onClose={() => !isLoggingOut && setLogoutDialogOpen(false)}
        title="Sign Out of Admin Portal"
        description="Your current administrator session will be ended."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLogoutDialogOpen(false)}
              disabled={isLoggingOut}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmLogout}
              disabled={isLoggingOut}
              startIcon={
                isLoggingOut ? (
                  <Loader2 size={15} className="admin-spin" />
                ) : (
                  <LogOut size={15} />
                )
              }
            >
              {isLoggingOut ? "Signing Out..." : "Logout"}
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          Are you sure you want to log out of{" "}
          <strong>{admin?.email || "your admin account"}</strong>?
        </p>
      </AdminDialog>
    </div>
  );
};

export default AdminLayout;
