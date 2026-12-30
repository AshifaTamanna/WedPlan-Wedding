"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Menu,
  PackageCheck,
  Settings2,
  ReceiptText,
  UsersRound,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth";
import { getRoleDestination } from "@/lib/auth-redirect";
import { getAdminProfile, type AdminProfile } from "@/lib/admin-api";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const navigation = [
  { href: "/admin/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/users", label: "Manage Users", Icon: UsersRound },
  { href: "/admin/services", label: "Manage Services", Icon: PackageCheck },
  { href: "/admin/transactions", label: "Transactions", Icon: ReceiptText },
  { href: "/admin/profile", label: "Profile Settings", Icon: Settings2 },
];

export function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending, error } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const user = session?.user;

  useEffect(() => {
    if (isPending || error) return;
    if (!user) {
      router.replace("/signin");
    } else if (user.isBlocked) {
      router.replace("/signin");
    } else if (user.role !== "admin") {
      router.replace(getRoleDestination(user.role));
    }
  }, [error, isPending, pathname, router, user]);

  useEffect(() => {
    if (user?.role !== "admin") return;
    getAdminProfile().then(setProfile).catch(() => {});
  }, [user?.role]);

  if (isPending || (!user && !error)) {
    return <><SiteHeader /><main className="admin-dashboard-loading" aria-busy="true"><div /><div /></main></>;
  }
  if (error || !user || user.role !== "admin" || user.isBlocked) {
    return <><SiteHeader /><main className="admin-access-error"><h1>Administrator access required</h1><Link href="/signin">Sign in</Link></main></>;
  }

  const displayName = profile?.name || user.name;
  const initials = displayName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  return (
    <>
      <SiteHeader />
      <div className={`admin-dashboard${menuOpen ? " is-sidebar-open" : ""}`}>
        <aside className={`admin-sidebar${menuOpen ? " is-open" : ""}`}>
          <div className="admin-sidebar-top">
            <span className="admin-sidebar-label">PLATFORM MANAGEMENT</span>
            <button
              aria-controls="admin-sidebar-navigation"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Collapse admin navigation" : "Expand admin navigation"}
              className="admin-sidebar-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
          <nav aria-label="Admin dashboard" className="admin-sidebar-navigation" id="admin-sidebar-navigation">
            {navigation.map(({ href, label, Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`admin-sidebar-link${active ? " is-active" : ""}`}
                  href={href}
                  key={href}
                  onClick={() => setMenuOpen(false)}
                >
                  <Icon aria-hidden="true" size={18} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="admin-sidebar-account">
            <span
              aria-hidden="true"
              className="admin-sidebar-avatar"
              style={profile?.image ? { backgroundImage: `url("${profile.image}")` } : undefined}
            >
              {!profile?.image && initials}
            </span>
            <span><strong>{displayName}</strong><small>Platform Administrator</small></span>
          </div>
        </aside>
        <div className="admin-content-column">
          <main className="admin-dashboard-main">{children}</main>
          <SiteFooter />
        </div>
        {menuOpen && (
          <button
            aria-label="Close admin navigation"
            className="admin-sidebar-backdrop"
            onClick={() => setMenuOpen(false)}
            type="button"
          />
        )}
      </div>
    </>
  );
}
