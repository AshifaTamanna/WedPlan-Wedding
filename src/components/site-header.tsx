"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isServices = pathname.startsWith("/services");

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

      <nav aria-label="Main navigation" className="site-nav">
        <Link
          aria-current={isHome ? "page" : undefined}
          className={`site-nav-link${isHome ? " is-active" : ""}`}
          href="/"
        >
          Home
        </Link>
        <Link
          aria-current={isServices ? "page" : undefined}
          className={`site-nav-link${isServices ? " is-active" : ""}`}
          href="/services"
        >
          Browse Services
        </Link>
      </nav>

      <div className="header-actions">
        <Link className="header-sign-in" href="/signin">
          Sign In
        </Link>
        <Link className="header-sign-up" href="/signup">
          Sign Up
        </Link>
      </div>
    </header>
  );
}
