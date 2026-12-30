import type { ReactNode } from "react";
import { CustomerDashboardLayout } from "@/components/customer-dashboard-layout";

export default function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <CustomerDashboardLayout>{children}</CustomerDashboardLayout>;
}
