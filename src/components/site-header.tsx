"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isServices = pathname.startsWith("/services");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="site-header">
      <Link aria-label="WedPlan home" className="site-brand" href="/">
        <svg
          aria-hidden="true"
          className="site-brand-icon"
          fill="none"
          viewBox="0 0 24 24"
        >
          <ellipse
            cx="9"
            cy="12"
            rx="4.3"
            ry="6.4"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(-28 9 12)"
          />
          <ellipse
            cx="15"
            cy="12"
            rx="4.3"
            ry="6.4"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(28 15 12)"
          />
        </svg>
        <span>WedPlan</span>
      </Link>

      <nav
        aria-label="Main navigation"
        className={`site-nav${isMenuOpen ? " is-open" : ""}`}
        id="site-navigation"
      >
        <Link
          aria-current={isHome ? "page" : undefined}
          className={`site-nav-link${isHome ? " is-active" : ""}`}
          href="/"
          onClick={closeMenu}
        >
          Home
        </Link>
        <Link
          aria-current={isServices ? "page" : undefined}
          className={`site-nav-link${isServices ? " is-active" : ""}`}
          href="/services"
          onClick={closeMenu}
        >
          Browse Services
        </Link>
        <Link
          className="site-nav-link"
          href="/#how-it-works"
          onClick={closeMenu}
        >
          How It Works
        </Link>
        <Link className="site-nav-link" href="/services" onClick={closeMenu}>
          Vendors
        </Link>
        <div className="header-actions">
          <Link className="header-sign-in" href="/signin" onClick={closeMenu}>
            Sign In
          </Link>
          <Link className="header-sign-up" href="/signup" onClick={closeMenu}>
            Sign Up
          </Link>
        </div>
      </nav>

      <button
        aria-controls="site-navigation"
        aria-expanded={isMenuOpen}
        aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
        className="mobile-menu-toggle"
        onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        type="button"
      >
        {isMenuOpen ? (
          <X aria-hidden="true" size={19} />
        ) : (
          <Menu aria-hidden="true" size={19} />
        )}
      </button>
    </header>
  );
}
