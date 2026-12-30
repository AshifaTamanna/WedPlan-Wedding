"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { BrowseServiceCard } from "@/components/browse-service-card";
import { authClient } from "@/lib/auth";
import { useCustomerFavorites } from "@/lib/use-customer-favorites";

export function CustomerFavoritesPage() {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const {
    customerFavorites,
    error,
    isLoading,
    pendingIds,
    reload,
    toggleFavorite,
  } = useCustomerFavorites();
  const isCustomer = session?.user.role === "customer";

  useEffect(() => {
    if (isSessionPending) return;
    if (!session?.user) {
      router.replace(
        `/signin?callbackURL=${encodeURIComponent("/favorites")}`,
      );
    } else if (!isCustomer) {
      router.replace("/");
    }
  }, [isCustomer, isSessionPending, router, session?.user]);

  if (isSessionPending || !isCustomer) {
    return (
      <section aria-busy="true" className="favorites-content">
        <div className="customer-dashboard-skeleton customer-skeleton-heading" />
        <div className="customer-dashboard-skeleton customer-skeleton-content" />
      </section>
    );
  }

  return (
    <section aria-labelledby="favorites-title" className="favorites-content">
      <header className="favorites-heading">
        <span className="customer-section-kicker">SAVED FOR YOUR DAY</span>
        <h1 id="favorites-title">My Favorites</h1>
        <p>Your saved wedding services, all in one place.</p>
      </header>

      {isLoading ? (
        <div aria-busy="true" className="favorites-loading">
          <div className="customer-dashboard-skeleton customer-skeleton-cards" />
        </div>
      ) : error ? (
        <div className="favorites-state-panel" role="alert">
          <p>{error}</p>
          <button className="customer-secondary-button" onClick={reload} type="button">
            Try Again
          </button>
        </div>
      ) : customerFavorites.length > 0 ? (
        <div className="browse-service-grid favorites-service-grid">
          {customerFavorites.map((service) => (
            <BrowseServiceCard
              isDisabled={pendingIds.has(service.id)}
              isFavorite
              key={service.id}
              onToggleFavorite={() => void toggleFavorite(service)}
              service={service}
            />
          ))}
        </div>
      ) : (
        <div className="favorites-state-panel">
          <Heart aria-hidden="true" size={25} />
          <h2>No favorites saved yet</h2>
          <p>Save services you love and find them here when you need them.</p>
          <Link className="customer-primary-button" href="/services">
            Browse Services
          </Link>
        </div>
      )}
    </section>
  );
}
