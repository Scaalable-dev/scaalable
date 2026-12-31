import { Suspense, lazy, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LogIn, Menu } from "lucide-react";

import Container from "../../ui/Container";
import Button from "../../ui/Button";

import NavLinks from "./NavLinks.jsx";

import logo1x from "../../../assets/images/logo-42x50.webp";
import logo2x from "../../../assets/images/logo-84x100.webp";

import "./Navbar.css";

const MobileMenu = lazy(() => import("./MobileMenu"));

/* Matches the breakpoint in Navbar.css where the drawer is replaced by the
   desktop link row. */
const DESKTOP_BREAKPOINT = 992;

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleResize = () => {
      if (window.innerWidth > DESKTOP_BREAKPOINT) setIsMenuOpen(false);
    };

    /* Without this the drawer stays mounted but hidden behind the desktop
       layout, leaving the body scroll-locked with no way to close it. */
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const openMenu = () => setIsMenuOpen(true);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <Container>
      <nav className="navbar" aria-label="Primary">
        {/* Logo */}

        {/* No aria-label: the visible wordmark IS the accessible name. A
            label that says something different from the visible text fails
            label-in-name — speech-input users say what they can see. */}
        <Link to="/" className="navbar__logo">
          <img
            src={logo1x}
            srcSet={`${logo1x} 1x, ${logo2x} 2x`}
            alt="Scaalable"
            width="40"
            height="48"
            className="navbar__logo-image"
          />

          <span className="navbar__logo-text">SCAALABLE</span>
        </Link>

        {/* Desktop navigation */}

        <NavLinks variant="desktop" />

        {/* Desktop CTA */}

        <div className="navbar__actions">
          <Button
            href="https://portal.scaalable.com/login"
            variant="outline"
            size="sm"
            startIcon={<LogIn size={15} strokeWidth={2.1} aria-hidden="true" />}
            className="navbar__login-pill"
          >
            Client Login
          </Button>

          <Button
            as={Link}
            to="/contact#contact-form"
            size="sm"
            className="navbar__cta-pill"
          >
            Book an Appointment
          </Button>
        </div>

        {/* Mobile toggle */}

        <button
          className="navbar__toggle"
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={openMenu}
        >
          <Menu size={24} />
        </button>

        {/* Mobile drawer — lazy-loaded on demand when toggled open. */}

        <Suspense fallback={null}>
          {isMenuOpen && <MobileMenu onClose={closeMenu} />}
        </Suspense>
      </nav>
    </Container>
  );
};

export default Navbar;
