import type { ReactNode } from "react";
import { VendorDashboardLayout } from "@/components/vendor-dashboard-layout";

export default function VendorLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <VendorDashboardLayout>{children}</VendorDashboardLayout>;
}
