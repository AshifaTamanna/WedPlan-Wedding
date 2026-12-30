"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeDollarSign,
  BriefcaseBusiness,
  CalendarDays,
  CircleUserRound,
  LayoutDashboard,
  Menu,
  Plus,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { authClient } from "@/lib/auth";
import { getVendorProfile, type VendorProfile } from "@/lib/vendor-api";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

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


  if (isPending || (!user && !error)) {
    return (
      <>
        <SiteHeader />
        <main aria-busy="true" className="vendor-dashboard-loading">
          <div />
          <div />
          <div />
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <SiteHeader />
        <main className="vendor-dashboard-access-error">
          <h1>We couldn&apos;t verify your account</h1>
          <p>{error.message}</p>
          <Link href="/vendor/signin">Sign in as a vendor</Link>
        </main>
      </>
    );
  }

  if (!user || user.role !== "vendor") {
    return (
      <>
        <SiteHeader />
        <main aria-busy="true" className="vendor-dashboard-loading">
          <div />
        </main>
      </>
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
    <>
      <SiteHeader />
      <div className={`vendor-dashboard${menuOpen ? " is-sidebar-open" : ""}`}>
        <aside
          aria-label="Business management"
          className={`vendor-sidebar${menuOpen ? " is-open" : ""}`}
        >
          <div className="vendor-sidebar-top">
            <span className="vendor-sidebar-label">BUSINESS MANAGEMENT</span>
            <button
              aria-controls="vendor-sidebar-navigation"
              aria-expanded={menuOpen}
              aria-label={
                menuOpen
                  ? "Collapse business navigation"
                  : "Expand business navigation"
              }
              className="vendor-sidebar-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
          <nav
            aria-label="Vendor dashboard"
            className="vendor-sidebar-navigation"
            id="vendor-sidebar-navigation"
          >
          {vendorNavigation.map(({ href, label, Icon }) => (
            <Link
              aria-current={
                isVendorNavigationActive(href, pathname) ? "page" : undefined
              }
              className={`vendor-sidebar-link${isVendorNavigationActive(href, pathname) ? " is-active" : ""}`}
              href={href}
              key={href}
              onClick={() => setMenuOpen(false)}
            >
              <Icon aria-hidden="true" size={18} />
              <span>{label}</span>
            </Link>
          ))}
          </nav>
          <div className="vendor-sidebar-account">
            <span
              aria-hidden="true"
              className="vendor-sidebar-avatar"
              style={
                avatarUrl ? { backgroundImage: `url("${avatarUrl}")` } : undefined
              }
            >
              {!avatarUrl && initials}
            </span>
            <span>
              <strong>{displayName}</strong>
              <small>Vendor Account</small>
            </span>
          </div>
        </aside>
        <div className="vendor-dashboard-content-column">
          {profileError && (
            <p aria-live="polite" className="vendor-notice is-error" role="alert">
              {profileError}
            </p>
          )}
          <main className="vendor-dashboard-main">{children}</main>
          <SiteFooter />
        </div>
        {menuOpen && (
          <button
            aria-label="Close business navigation"
            className="vendor-sidebar-backdrop"
            onClick={() => setMenuOpen(false)}
            type="button"
          />
        )}
      </div>
    </>
  );
}
