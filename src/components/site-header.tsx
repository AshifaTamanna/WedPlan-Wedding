"use client";

import Link from "next/link";
import { ChevronDown, Heart, Menu, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth";

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isServices = pathname.startsWith("/services");
  const isCustomerDashboard = pathname.startsWith("/customer");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const { data: session, isPending } = authClient.useSession();
  const isCustomer = session?.user.role === "customer";
  const navigationLinks: {
    href: string;
    label: string;
    isActive: boolean;
    Icon?: LucideIcon;
  }[] = [
    { href: "/", label: "Home", isActive: isHome },
    { href: "/services", label: "Browse Services", isActive: isServices },
    ...(isCustomer
      ? [
          {
            href: "/favorites",
            label: "My Favorites",
            isActive: pathname.startsWith("/favorites"),
            Icon: Heart,
          },
        ]
      : !session?.user && !isCustomerDashboard
        ? [
            {
              href: pathname === "/" ? "#how-it-works" : "/#how-it-works",
              label: "How It Works",
              isActive: false,
            },
          ]
        : []),
  ];
  const closeMenu = () => setIsMenuOpen(false);

  async function handleSignOut() {
    setSignOutError("");
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setSignOutError(error.message ?? "Could not sign out. Please try again.");
        return;
      }
      closeMenu();
      router.replace("/");
      router.refresh();
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Could not sign out.",
      );
    }
  }

  return (
    <header
      className={`site-header${isCustomerDashboard ? " is-customer-dashboard-header" : ""}`}
    >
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
        {navigationLinks.map(({ href, label, isActive, Icon }) => (
          <Link
            aria-current={isActive ? "page" : undefined}
            className={`site-nav-link${isActive ? " is-active" : ""}`}
            href={href}
            key={href}
            onClick={closeMenu}
          >
            {Icon && <Icon aria-hidden="true" size={17} />}
            {label}
          </Link>
        ))}
        <div className="header-actions">
          {session?.user ? (
            <details className="site-account-menu">
              <summary className="site-account-trigger">
                <span
                  aria-hidden="true"
                  className="site-account-avatar"
                  style={
                    session.user.image
                      ? { backgroundImage: `url("${session.user.image}")` }
                      : undefined
                  }
                >
                  {!session.user.image &&
                    session.user.name
                      .split(/\s+/)
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                </span>
                <span className="site-account-name">{session.user.name}</span>
                <ChevronDown aria-hidden="true" size={14} />
              </summary>
              <div className="site-account-dropdown">
                {isCustomer && (
                  <>
                    <Link href="/customer/dashboard" onClick={closeMenu}>
                      Dashboard
                    </Link>
                    <Link href="/customer/bookings" onClick={closeMenu}>
                      My Bookings
                    </Link>
                    <Link href="/customer/profile" onClick={closeMenu}>
                      Profile Settings
                    </Link>
                  </>
                )}
                <button onClick={handleSignOut} type="button">
                  Logout
                </button>
                {signOutError && (
                  <p aria-live="polite" role="status">
                    {signOutError}
                  </p>
                )}
              </div>
            </details>
          ) : isCustomerDashboard && isPending ? null : (
            <>
              <Link className="header-sign-in" href="/signin" onClick={closeMenu}>
                Sign In
              </Link>
              <Link className="header-sign-up" href="/signup" onClick={closeMenu}>
                Sign Up
              </Link>
            </>
          )}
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
