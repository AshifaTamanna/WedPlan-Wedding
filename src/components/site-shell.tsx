"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

type SiteShellProps = {
  children: ReactNode;
  footer: ReactNode;
  header: ReactNode;
};

export function SiteShell({ children, footer, header }: SiteShellProps) {
  const pathname = usePathname();
  const isAuthenticationPage =
    pathname === "/signin" ||
    pathname === "/signup" ||
    pathname === "/admin/signin" ||
    pathname === "/vendor/signin";
  const isCustomerDashboard = pathname.startsWith("/customer");
  const isVendorArea = pathname.startsWith("/vendor");
  const isAdminArea = pathname.startsWith("/admin");

  return (
    <>
      {!isAuthenticationPage &&
        !isCustomerDashboard &&
        !isVendorArea &&
        !isAdminArea &&
        header}
      {children}
      {!isAuthenticationPage &&
        !isVendorArea &&
        !isAdminArea &&
        footer}
    </>
  );
}
