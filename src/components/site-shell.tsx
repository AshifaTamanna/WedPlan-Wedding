"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

type SiteShellProps = {
  children: ReactNode;
  footer: ReactNode;
  header: ReactNode;
};

export function SiteShell({ children, footer, header }: SiteShellProps) {
  const isAuthenticationPage = usePathname() === "/signin";

  return (
    <>
      {!isAuthenticationPage && header}
      {children}
      {!isAuthenticationPage && footer}
    </>
  );
}
