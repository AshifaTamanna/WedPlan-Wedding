import { ServiceDetailClient } from "@/components/service-detail-client";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ServiceDetailClient serviceId={id} />;
}
