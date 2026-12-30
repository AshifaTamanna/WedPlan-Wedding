"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth";

export function GuestFooterHowItWorksLink() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending || session?.user.role === "customer") {
    return null;
  }

  return <Link href="/#how-it-works">How It Works</Link>;
}
