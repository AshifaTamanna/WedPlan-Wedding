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

  return (
    <>
      {!isAuthenticationPage && !isCustomerDashboard && header}
      {children}
      {!isAuthenticationPage && footer}
    </>
  );
}
