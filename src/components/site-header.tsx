"use client";

import Link from "next/link";
import {
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isServices = pathname.startsWith("/services");
  const isCustomerDashboard = pathname.startsWith("/customer");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isVendorMenuOpen, setIsVendorMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);
  const customerAccountMenuRef = useRef<HTMLDivElement>(null);
  const customerAccountTriggerRef = useRef<HTMLButtonElement>(null);
  const vendorAccountMenuRef = useRef<HTMLDivElement>(null);
  const vendorAccountTriggerRef = useRef<HTMLButtonElement>(null);
  const { data: session, isPending } = authClient.useSession();
  const isCustomer = session?.user.role === "customer";
  const isVendor = session?.user.role === "vendor";
  const isAdmin = session?.user.role === "admin";
  const navigationLinks: {
    href: string;
    label: string;
    isActive: boolean;
    Icon?: LucideIcon;
  }[] = [
    { href: "/", label: "Home", isActive: isHome },
    { href: "/services", label: "Browse Services", isActive: isServices },
    ...(isAdmin
      ? [
          {
            href: "/admin/dashboard",
            label: "Admin Dashboard",
            isActive: pathname.startsWith("/admin"),
            Icon: LayoutDashboard,
          },
        ]
      : isCustomer
      ? [
          {
            href: "/favorites",
            label: "My Favorites",
            isActive: pathname.startsWith("/favorites"),
            Icon: Heart,
          },
        ]
      : isVendor
        ? [
            {
              href: "/vendor/dashboard",
              label: "Business Management",
              isActive: pathname.startsWith("/vendor"),
              Icon: LayoutDashboard,
            },
          ]
      : !session?.user && !isCustomerDashboard
        ? []
        : []),
  ];
  const closeMenu = () => setIsMenuOpen(false);
  const closeCustomerMenus = () => {
    setIsAccountMenuOpen(false);
    setIsVendorMenuOpen(false);
    closeMenu();
  };

  useEffect(() => {
    if (!isCustomer || !isAccountMenuOpen) return;

    function handleOutsidePointer(event: PointerEvent) {
      const target = event.target;
      if (
        target instanceof Node &&
        !customerAccountMenuRef.current?.contains(target)
      ) {
        setIsAccountMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsAccountMenuOpen(false);
      customerAccountTriggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", handleOutsidePointer);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isAccountMenuOpen, isCustomer]);

  useEffect(() => {
    if (!isVendor || !isVendorMenuOpen) return;

    function handleOutsidePointer(event: PointerEvent) {
      const target = event.target;
      if (
        target instanceof Node &&
        !vendorAccountMenuRef.current?.contains(target)
      ) {
        setIsVendorMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsVendorMenuOpen(false);
      vendorAccountTriggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", handleOutsidePointer);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isVendor, isVendorMenuOpen]);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setSignOutError("");
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setSignOutError(error.message ?? "Could not sign out. Please try again.");
        setIsSigningOut(false);
        return;
      }
      window.localStorage.removeItem("evervow-auth-token");
      closeCustomerMenus();
      window.location.replace("/");
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Could not sign out.",
      );
      setIsSigningOut(false);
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
            isAdmin ? (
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
                  <Link href="/admin/dashboard" onClick={closeCustomerMenus}>Admin Dashboard</Link>
                  <Link href="/admin/profile" onClick={closeCustomerMenus}>Admin Profile</Link>
                  <button disabled={isSigningOut} onClick={handleSignOut} type="button">
                    {isSigningOut ? "Signing Out..." : "Logout"}
                  </button>
                  {signOutError && <p aria-live="polite" role="status">{signOutError}</p>}
                </div>
              </details>
            ) : isCustomer ? (
              <div
                className="site-account-menu customer-account-menu"
                ref={customerAccountMenuRef}
              >
                <button
                  aria-controls="customer-account-dropdown"
                  aria-expanded={isAccountMenuOpen}
                  className="site-account-trigger"
                  onClick={() =>
                    setIsAccountMenuOpen((isOpen) => !isOpen)
                  }
                  ref={customerAccountTriggerRef}
                  type="button"
                >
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
                </button>
                <div
                  className="site-account-dropdown is-customer-account-dropdown"
                  hidden={!isAccountMenuOpen}
                  id="customer-account-dropdown"
                >
                  <div className="customer-account-profile">
                    <span
                      aria-hidden="true"
                      className="customer-account-menu-avatar"
                      style={
                        session.user.image
                          ? {
                              backgroundImage: `url("${session.user.image}")`,
                            }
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
                      <span className="customer-account-active-indicator" />
                    </span>
                    <span className="customer-account-profile-copy">
                      <strong>{session.user.name}</strong>
                      <span>Customer Account</span>
                    </span>
                  </div>
                  <nav
                    aria-label="Customer account"
                    className="customer-account-links"
                  >
                    <Link
                      href="/customer/dashboard"
                      onClick={closeCustomerMenus}
                    >
                      <LayoutDashboard aria-hidden="true" size={18} />
                      <span>My Dashboard</span>
                      <ChevronRight aria-hidden="true" size={16} />
                    </Link>
                    <Link
                      href="/customer/bookings"
                      onClick={closeCustomerMenus}
                    >
                      <CalendarDays aria-hidden="true" size={18} />
                      <span>My Bookings</span>
                      <ChevronRight aria-hidden="true" size={16} />
                    </Link>
                    <Link
                      href="/customer/profile"
                      onClick={closeCustomerMenus}
                    >
                      <UserRound aria-hidden="true" size={18} />
                      <span>Profile Settings</span>
                      <ChevronRight aria-hidden="true" size={16} />
                    </Link>
                  </nav>
                  <div className="customer-account-signout">
                    <button disabled={isSigningOut} onClick={handleSignOut} type="button">
                      <LogOut aria-hidden="true" size={17} />
                      {isSigningOut ? "Signing Out..." : "Sign Out"}
                    </button>
                    {signOutError && (
                      <p aria-live="polite" role="status">
                        {signOutError}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : isVendor ? (
              <div
                className="site-account-menu vendor-public-account-menu"
                ref={vendorAccountMenuRef}
              >
                <button
                  aria-controls="vendor-public-account-dropdown"
                  aria-expanded={isVendorMenuOpen}
                  className="site-account-trigger"
                  onClick={() =>
                    setIsVendorMenuOpen((isOpen) => !isOpen)
                  }
                  ref={vendorAccountTriggerRef}
                  type="button"
                >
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
                </button>
                <div
                  className="site-account-dropdown is-vendor-account-dropdown"
                  hidden={!isVendorMenuOpen}
                  id="vendor-public-account-dropdown"
                >
                  <nav aria-label="Vendor account">
                    <Link
                      href="/vendor/dashboard"
                      onClick={closeCustomerMenus}
                    >
                      <Building2 aria-hidden="true" size={17} />
                      <span>Business Management</span>
                      <ChevronRight aria-hidden="true" size={16} />
                    </Link>
                    <Link
                      href="/vendor/profile"
                      onClick={closeCustomerMenus}
                    >
                      <UserRound aria-hidden="true" size={17} />
                      <span>My Profile</span>
                      <ChevronRight aria-hidden="true" size={16} />
                    </Link>
                  </nav>
                  <div className="vendor-public-signout">
                    <button disabled={isSigningOut} onClick={handleSignOut} type="button">
                      <LogOut aria-hidden="true" size={17} />
                      {isSigningOut ? "Signing Out..." : "Logout"}
                    </button>
                    {signOutError && (
                      <p aria-live="polite" role="status">
                        {signOutError}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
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
                  <button disabled={isSigningOut} onClick={handleSignOut} type="button">
                    {isSigningOut ? "Signing Out..." : "Logout"}
                  </button>
                  {signOutError && (
                    <p aria-live="polite" role="status">
                      {signOutError}
                    </p>
                  )}
                </div>
              </details>
            )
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
