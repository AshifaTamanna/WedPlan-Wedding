"use client";

import { ServiceCard } from "@/components/service-card";
import type { WeddingService } from "@/lib/services";
import { useCustomerFavorites } from "@/lib/use-customer-favorites";

export function FeaturedServices({
  services,
}: {
  services: WeddingService[];
}) {
  const {
    error,
    favoriteIds,
    isLoading,
    pendingIds,
    toggleFavorite,
  } = useCustomerFavorites();

  return (
    <>
      {error && (
        <p className="favorite-action-error" role="alert">
          {error}
        </p>
      )}
      <div className="featured-grid">
        {services.map((service) => (
          <ServiceCard
            isDisabled={isLoading || pendingIds.has(service.id)}
            isFavorite={favoriteIds.has(service.id)}
            key={service.id}
            onToggleFavorite={() => void toggleFavorite(service)}
            service={service}
          />
        ))}
      </div>
    </>
  );
}
