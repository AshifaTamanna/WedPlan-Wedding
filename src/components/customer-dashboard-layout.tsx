"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { authClient } from "@/lib/auth";

type CustomerDashboardLayoutProps = {
  children: ReactNode;
};

export function CustomerDashboardLayout({
  children,
}: CustomerDashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending, error } = authClient.useSession();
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
      router.replace("/");
    }
  }, [customerId, customerRole, error, isPending, pathname, router]);

  if (isPending || (!customer && !error)) {
    return (
      <main aria-busy="true" className="customer-dashboard-loading">
        <div className="customer-dashboard-skeleton customer-skeleton-heading" />
        <div className="customer-dashboard-skeleton customer-skeleton-cards" />
        <div className="customer-dashboard-skeleton customer-skeleton-content" />
      </main>
    );
  }

  if (error) {
    return (
      <main className="customer-dashboard-access-error">
        <h1>We couldn&apos;t verify your account</h1>
        <p>{error.message}</p>
        <Link href="/signin">Sign in again</Link>
      </main>
    );
  }

  if (!customer || customer.role !== "customer") {
    return (
      <main aria-busy="true" className="customer-dashboard-loading">
        <div className="customer-dashboard-skeleton customer-skeleton-heading" />
      </main>
    );
  }

  return (
    <div className="customer-dashboard">
      <main className="customer-dashboard-main">{children}</main>
    </div>
  );
}
