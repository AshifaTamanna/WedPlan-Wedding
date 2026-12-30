"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  CalendarDays,
  LayoutDashboard,
  Menu,
  Settings2,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth";
import { getRoleDestination } from "@/lib/auth-redirect";
import { SiteHeader } from "@/components/site-header";

const customerNavigation = [
  { href: "/customer/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/customer/bookings", label: "My Bookings", Icon: CalendarDays },
  { href: "/customer/profile", label: "Profile Settings", Icon: Settings2 },
];

type CustomerDashboardLayoutProps = {
  children: ReactNode;
};

export function CustomerDashboardLayout({
  children,
}: CustomerDashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending, error } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const customer = session?.user;
  const customerId = customer?.id;
  const customerRole = customer?.role;

  useEffect(() => {
    if (isPending || error) return;
    if (!customerId) {
      router.replace(
        `/signin?callbackURL=${encodeURIComponent(pathname || "/customer/dashboard")}`,
      );
    } else if (customerRole !== "customer") {
      router.replace(getRoleDestination(customerRole));
    }
  }, [customerId, customerRole, error, isPending, pathname, router]);

  if (isPending || (!customer && !error)) {
    return (
      <>
        <SiteHeader />
        <main aria-busy="true" className="customer-dashboard-loading">
          <div className="customer-dashboard-skeleton customer-skeleton-heading" />
          <div className="customer-dashboard-skeleton customer-skeleton-cards" />
          <div className="customer-dashboard-skeleton customer-skeleton-content" />
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <SiteHeader />
        <main className="customer-dashboard-access-error">
          <h1>We couldn&apos;t verify your account</h1>
          <p>{error.message}</p>
          <Link href="/signin">Sign in again</Link>
        </main>
      </>
    );
  }

  if (!customer || customer.role !== "customer") {
    return (
      <>
        <SiteHeader />
        <main aria-busy="true" className="customer-dashboard-loading">
          <div className="customer-dashboard-skeleton customer-skeleton-heading" />
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <div className={`customer-dashboard${menuOpen ? " is-sidebar-open" : ""}`}>
        <aside
          className={`customer-dashboard-sidebar${menuOpen ? " is-open" : ""}`}
        >
          <div className="customer-sidebar-top">
            <span className="customer-sidebar-label">MY ACCOUNT</span>
            <button
              aria-controls="customer-sidebar-navigation"
              aria-expanded={menuOpen}
              aria-label={
                menuOpen
                  ? "Collapse account navigation"
                  : "Expand account navigation"
              }
              className="customer-sidebar-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>

          <nav
            aria-label="Customer dashboard"
            className="customer-sidebar-navigation"
            id="customer-sidebar-navigation"
          >
            {customerNavigation.map(({ href, label, Icon }) => {
              const isActive =
                href === "/customer/dashboard"
                  ? pathname === href
                  : pathname === href || pathname.startsWith(`${href}/`);

              return (
                <Link
                  aria-label={label}
                  aria-current={isActive ? "page" : undefined}
                  className={`customer-sidebar-link${isActive ? " is-active" : ""}`}
                  href={href}
                  key={href}
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="customer-dashboard-main">{children}</main>
        {menuOpen && (
          <button
            aria-label="Close account navigation"
            className="customer-sidebar-backdrop"
            onClick={() => setMenuOpen(false)}
            type="button"
          />
        )}
      </div>
    </>
  );
}
