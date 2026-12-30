"use client";

import type { ReactNode } from "react";
import { authClient } from "@/lib/auth";

export function GuestHomepageSections({
  children,
}: {
  children: ReactNode;
}) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || session?.user.role === "customer") {
    return null;
  }

  return children;
}
