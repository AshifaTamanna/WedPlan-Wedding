"use client";

import Link from "next/link";
import {
  Building2,
  Camera,
  ChevronRight,
  Flower2,
  LayoutGrid,
  Search,
  Shirt,
  Sparkles,
  Utensils,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { BrowseServiceCard } from "@/components/browse-service-card";
import {
  featuredServices,
  serviceCategoryFilters,
  type WeddingService,
} from "@/lib/services";

type ServicesBrowserProps = {
  errorMessage?: string | null;
  isLoading?: boolean;
  services?: WeddingService[];
};

const categoryIcons: Record<string, LucideIcon> = {
  Photography: Camera,
  Venues: Building2,
  Decoration: Flower2,
  Catering: Utensils,
  Makeup: Sparkles,
  "Wedding Fashion": Shirt,
};

const categoryNavigation = [
  { value: "", label: "All Services", Icon: LayoutGrid },
  ...serviceCategoryFilters.map(({ value }) => ({
    value,
    label: value,
    Icon: categoryIcons[value] ?? LayoutGrid,
  })),
];

export function ServicesBrowser({
  errorMessage = null,
  isLoading = false,
  services = featuredServices,
}: ServicesBrowserProps) {
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [sortOrder, setSortOrder] = useState("recommended");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());

  const locations = useMemo(
    () => [...new Set(services.map((service) => service.location))].sort(),
    [services],
  );

  const visibleServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filteredServices = services.filter((service) => {
      const matchesName = service.name.toLowerCase().includes(normalizedQuery);
      const matchesCategory = !category || service.category === category;
      const matchesLocation = !location || service.location === location;

      return matchesName && matchesCategory && matchesLocation;
    });

    if (sortOrder === "price-low-high") {
      filteredServices.sort(
        (a, b) =>
          Number(a.price.replace(/[^\d]/g, "")) -
          Number(b.price.replace(/[^\d]/g, "")),
      );
    } else if (sortOrder === "price-high-low") {
      filteredServices.sort(
        (a, b) =>
          Number(b.price.replace(/[^\d]/g, "")) -
          Number(a.price.replace(/[^\d]/g, "")),
      );
    }

    return filteredServices;
  }, [category, location, query, services, sortOrder]);

  function clearFilters() {
    setSearchText("");
    setQuery("");
    setCategory("");
    setLocation("");
    setSortOrder("recommended");
  }

  function toggleFavorite(serviceId: string) {
    setFavoriteIds((currentFavorites) => {
      const nextFavorites = new Set(currentFavorites);

      if (nextFavorites.has(serviceId)) {
        nextFavorites.delete(serviceId);
      } else {
        nextFavorites.add(serviceId);
      }

      return nextFavorites;
    });
  }

  return (
    <div className="services-browser">
      <section
        aria-labelledby="services-page-title"
        className="services-hero"
      >
        <div aria-hidden="true" className="services-hero-background" />
        <div aria-hidden="true" className="services-hero-overlay" />
        <div className="services-hero-inner">
          <nav aria-label="Breadcrumb" className="services-breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight aria-hidden="true" size={15} />
            <span aria-current="page">Browse Services</span>
          </nav>

          <div className="services-hero-copy">
            <span className="services-hero-eyebrow">
              <Sparkles aria-hidden="true" size={15} />
              Discover your wedding team
            </span>
            <h1 id="services-page-title">
              Find the Perfect Wedding Services
            </h1>
            <p>
              Meet trusted wedding professionals and find the perfect people
              and places to bring your celebration to life.
            </p>
          </div>

        </div>
      </section>

      <div className="services-page-inner">
        <form
          aria-label="Search and filter wedding services"
          className="service-filter-panel"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery(searchText);
          }}
        >
          <div className="service-filter-grid">
            <label className="service-filter-field service-search-field">
              <span>Search by service name</span>
              <span className="service-filter-control service-search-control">
                <Search aria-hidden="true" size={18} />
                <input
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Try photography, florals, or a venue"
                  type="search"
                  value={searchText}
                />
              </span>
            </label>

            <label className="service-filter-field">
              <span>Category</span>
              <select
                className="service-filter-control"
                onChange={(event) => setCategory(event.target.value)}
                value={category}
              >
                <option value="">All Categories</option>
                {serviceCategoryFilters.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="service-filter-field">
              <span>Location</span>
              <select
                className="service-filter-control"
                onChange={(event) => setLocation(event.target.value)}
                value={location}
              >
                <option value="">All Locations</option>
                {locations.map((serviceLocation) => (
                  <option key={serviceLocation} value={serviceLocation}>
                    {serviceLocation}
                  </option>
                ))}
              </select>
            </label>

            <label className="service-filter-field">
              <span>Sort by Price</span>
              <select
                className="service-filter-control"
                onChange={(event) => setSortOrder(event.target.value)}
                value={sortOrder}
              >
                <option value="recommended">Recommended</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
              </select>
            </label>

            <button className="service-search-button" type="submit">
              <Search aria-hidden="true" size={17} />
              Search
            </button>
          </div>

          <div aria-live="polite" className="service-filter-status">
            <span>
              Showing {visibleServices.length} of {services.length} services
            </span>
            {(query || category || location || sortOrder !== "recommended") && (
              <button
                className="service-clear-filters"
                onClick={clearFilters}
                type="button"
              >
                Clear filters
              </button>
            )}
          </div>
        </form>

        <nav aria-label="Filter by service category" className="browse-category-nav">
          {categoryNavigation.map(({ value, label, Icon }) => (
            <button
              aria-pressed={category === value}
              className={`browse-category-button${category === value ? " is-active" : ""}`}
              key={value || "all"}
              onClick={() => setCategory(value)}
              type="button"
            >
              <Icon aria-hidden="true" size={17} strokeWidth={1.7} />
              {label}
            </button>
          ))}
        </nav>

        <section
          aria-label="Available wedding services"
          className="browse-service-grid"
          id="services-grid"
        >
          {isLoading ? (
            <div
              aria-busy="true"
              aria-live="polite"
              className="services-state-panel"
            >
              <span aria-hidden="true" className="services-loading-spinner" />
              <p>Finding the right wedding professionals...</p>
            </div>
          ) : errorMessage ? (
            <div className="services-state-panel services-error-state" role="alert">
              <h2>We couldn&apos;t load these services</h2>
              <p>{errorMessage}</p>
            </div>
          ) : visibleServices.length > 0 ? (
            visibleServices.map((service) => (
              <BrowseServiceCard
                isFavorite={favoriteIds.has(service.id)}
                key={service.id}
                onToggleFavorite={() => toggleFavorite(service.id)}
                service={service}
              />
            ))
          ) : (
            <div className="services-empty-state">
              <h2>
                {services.length === 0
                  ? "No services are available yet"
                  : "No services match your search"}
              </h2>
              <p>
                {services.length === 0
                  ? "Please check back soon for new wedding professionals."
                  : "Try a different name, category, or location."}
              </p>
              {services.length > 0 && (
                <button onClick={clearFilters} type="button">
                  Clear filters
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
