"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeDollarSign,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleUserRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { authClient } from "@/lib/auth";
import { getVendorProfile, type VendorProfile } from "@/lib/vendor-api";

const vendorNavigation = [
  { href: "/vendor/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/vendor/services", label: "My Services", Icon: BriefcaseBusiness },
  { href: "/vendor/services/new", label: "Add Service", Icon: Plus },
  { href: "/vendor/bookings", label: "Booking Requests", Icon: CalendarDays },
  { href: "/vendor/subscription", label: "Subscription", Icon: BadgeDollarSign },
  { href: "/vendor/profile", label: "Profile Settings", Icon: CircleUserRound },
];

function isVendorNavigationActive(href: string, pathname: string) {
  if (href === "/vendor/services") {
    return (
      pathname === href ||
      (pathname.startsWith(`${href}/`) &&
        !pathname.startsWith("/vendor/services/new"))
    );
  }
  if (href === "/vendor/services/new") return pathname === href;
  if (href === "/vendor/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function VendorDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending, error } = authClient.useSession();
  const [profile, setProfile] = useState<VendorProfile | null>(null);
  const [profileError, setProfileError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);
  const user = session?.user;

  useEffect(() => {
    if (isPending || error) return;
    if (!user) {
      router.replace(
        `/vendor/signin?callbackURL=${encodeURIComponent(pathname || "/vendor/dashboard")}`,
      );
    } else if (user.role !== "vendor") {
      router.replace("/");
    }
  }, [error, isPending, pathname, router, user]);

  useEffect(() => {
    if (user?.role !== "vendor") return;
    let active = true;
    const loadProfile = () => {
      getVendorProfile()
        .then((nextProfile) => {
          if (active) {
            setProfile(nextProfile);
            setProfileError("");
          }
        })
        .catch((profileLoadError: unknown) => {
          if (active) {
            setProfileError(
              profileLoadError instanceof Error
                ? profileLoadError.message
                : "Vendor profile could not be loaded.",
            );
          }
        });
    };
    loadProfile();
    window.addEventListener("vendor-profile-updated", loadProfile);
    return () => {
      active = false;
      window.removeEventListener("vendor-profile-updated", loadProfile);
    };
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (!accountMenuOpen) return;

    function closeFromOutside(event: PointerEvent) {
      const target = event.target;
      if (
        target instanceof Node &&
        !accountMenuRef.current?.contains(target)
      ) {
        setAccountMenuOpen(false);
      }
    }

    function closeWithEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setAccountMenuOpen(false);
      accountTriggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", closeFromOutside);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeFromOutside);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [accountMenuOpen]);

  async function handleSignOut() {
    setSignOutError("");
    try {
      const { error: signOutFailure } = await authClient.signOut();
      if (signOutFailure) {
        setSignOutError(signOutFailure.message ?? "Could not sign out.");
        return;
      }
      window.location.replace("/");
    } catch (signOutFailure) {
      setSignOutError(
        signOutFailure instanceof Error
          ? signOutFailure.message
          : "Could not sign out.",
      );
    }
  }

  if (isPending || (!user && !error)) {
    return (
      <main aria-busy="true" className="vendor-dashboard-loading">
        <div />
        <div />
        <div />
      </main>
    );
  }

  if (error) {
    return (
      <main className="vendor-dashboard-access-error">
        <h1>We couldn&apos;t verify your account</h1>
        <p>{error.message}</p>
        <Link href="/vendor/signin">Sign in as a vendor</Link>
      </main>
    );
  }

  if (!user || user.role !== "vendor") {
    return (
      <main aria-busy="true" className="vendor-dashboard-loading">
        <div />
      </main>
    );
  }

  const displayName = profile?.businessName || user.name;
  const avatarUrl = profile?.profileImageUrl ?? user.image;
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="vendor-dashboard">
      <header
        className={`vendor-topbar${menuOpen ? " is-menu-open" : ""}`}
      >
        <Link aria-label="WedPlan Professionals home" className="vendor-brand" href="/">
          <svg
            aria-hidden="true"
            className="vendor-brand-icon"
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
          <span className="vendor-brand-wordmark">WedPlan</span>
          <span className="vendor-brand-label">Professionals</span>
        </Link>
        <nav aria-label="Vendor dashboard" className="vendor-navigation">
          {vendorNavigation.map(({ href, label, Icon }) => {
            const isActive = isVendorNavigationActive(href, pathname);
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`vendor-nav-link${isActive ? " is-active" : ""}`}
                href={href}
                key={href}
                onClick={() => setMenuOpen(false)}
              >
                <Icon aria-hidden="true" size={16} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="vendor-topbar-actions">
          <div className="vendor-account-menu" ref={accountMenuRef}>
            <button
              aria-controls="vendor-account-dropdown"
              aria-expanded={accountMenuOpen}
              className="vendor-account-trigger"
              onClick={() => setAccountMenuOpen((open) => !open)}
              ref={accountTriggerRef}
              type="button"
            >
              <span
                aria-hidden="true"
                className="vendor-avatar"
                style={
                  avatarUrl ? { backgroundImage: `url("${avatarUrl}")` } : undefined
                }
              >
                {!avatarUrl && initials}
              </span>
              <span className="vendor-account-name">{displayName}</span>
              <ChevronDown aria-hidden="true" size={15} />
            </button>
            <div
              className="vendor-account-dropdown"
              hidden={!accountMenuOpen}
              id="vendor-account-dropdown"
            >
              <span>{user.email}</span>
              <Link
                href="/vendor/profile"
                onClick={() => setAccountMenuOpen(false)}
              >
                Business profile
                <ChevronRight aria-hidden="true" size={15} />
              </Link>
              <button onClick={handleSignOut} type="button">
                <LogOut aria-hidden="true" size={15} />
                Sign Out
              </button>
              {signOutError && (
                <p aria-live="polite" role="alert">
                  {signOutError}
                </p>
              )}
            </div>
          </div>
          <button
            aria-controls="vendor-dashboard-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            className="vendor-mobile-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>
      <div className="vendor-dashboard-frame">
        {profileError && (
          <p aria-live="polite" className="vendor-notice is-error" role="alert">
            {profileError}
          </p>
        )}
        <nav
          aria-label="Vendor dashboard mobile"
          className="vendor-mobile-navigation"
          id="vendor-dashboard-navigation"
        >
          {vendorNavigation.map(({ href, label, Icon }) => (
            <Link
              aria-current={
                isVendorNavigationActive(href, pathname) ? "page" : undefined
              }
              className={`vendor-nav-link${isVendorNavigationActive(href, pathname) ? " is-active" : ""}`}
              href={href}
              key={href}
              onClick={() => setMenuOpen(false)}
            >
              <Icon aria-hidden="true" size={17} />
              {label}
            </Link>
          ))}
        </nav>
        <main className="vendor-dashboard-main">{children}</main>
      </div>
    </div>
  );
}
