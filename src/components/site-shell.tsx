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
    pathname === "/signin" || pathname === "/signup";
  const isCustomerDashboard = pathname.startsWith("/customer");
  const isVendorArea = pathname.startsWith("/vendor");

  return (
    <>
      {!isAuthenticationPage &&
        !isCustomerDashboard &&
        !isVendorArea &&
        header}
      {children}
      {!isAuthenticationPage && !isVendorArea && footer}
    </>
  );
}
