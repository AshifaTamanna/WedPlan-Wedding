import { ServicesBrowser } from "@/components/services-browser";
import { serviceCategoryFilters } from "@/lib/services";

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category: requestedCategory } = await searchParams;
  const category = Array.isArray(requestedCategory)
    ? requestedCategory[0]
    : requestedCategory;
  const initialCategory =
    serviceCategoryFilters.find((option) => option.value === category)?.value ??
    "";

  return (
    <main className="services-page">
      <ServicesBrowser initialCategory={initialCategory} />
    </main>
  );
}
