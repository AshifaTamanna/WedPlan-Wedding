"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { ServiceCard } from "@/components/service-card";
import {
  featuredServices,
  serviceCategoryFilters,
} from "@/lib/services";

export function ServicesBrowser() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [sortOrder, setSortOrder] = useState("recommended");

  const locations = useMemo(
    () => [...new Set(featuredServices.map((service) => service.location))].sort(),
    [],
  );

  const visibleServices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const services = featuredServices.filter((service) => {
      const matchesName = service.name.toLowerCase().includes(normalizedQuery);
      const matchesCategory = !category || service.category === category;
      const matchesLocation = !location || service.location === location;

      return matchesName && matchesCategory && matchesLocation;
    });

    if (sortOrder === "price-low-high") {
      services.sort(
        (a, b) =>
          Number(a.price.replace(/[^\d]/g, "")) -
          Number(b.price.replace(/[^\d]/g, "")),
      );
    } else if (sortOrder === "price-high-low") {
      services.sort(
        (a, b) =>
          Number(b.price.replace(/[^\d]/g, "")) -
          Number(a.price.replace(/[^\d]/g, "")),
      );
    }

    return services;
  }, [category, location, query, sortOrder]);

  function clearFilters() {
    setQuery("");
    setCategory("");
    setLocation("");
    setSortOrder("recommended");
  }

  return (
    <div className="services-page-inner">
      <nav aria-label="Breadcrumb" className="services-breadcrumb">
        <Link href="/">Home</Link>
        <ChevronRight aria-hidden="true" size={12} />
        <span aria-current="page">Browse Services</span>
      </nav>

      <header className="services-heading">
        <h1>Find the Perfect Wedding Services</h1>
        <p>
          Search verified wedding photographers, venues, florists, caterers,
          and stylists tailored to your celebration.
        </p>
      </header>

      <section
        aria-label="Search and filter wedding services"
        className="service-filter-panel"
      >
        <div className="service-filter-grid">
          <label className="service-filter-field service-search-field">
            <span>Search by service name</span>
            <span className="service-filter-control service-search-control">
              <Search aria-hidden="true" size={14} />
              <input
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search photography, villa, florals..."
                type="search"
                value={query}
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
            <span>Sort By Price</span>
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
        </div>

        <div aria-live="polite" className="service-filter-status">
          <span>
            Showing {visibleServices.length} approved{" "}
            {visibleServices.length === 1 ? "service" : "services"}
          </span>
          <span className="service-preview-note">Preview loading state</span>
        </div>
      </section>

      {visibleServices.length > 0 ? (
        <section
          aria-label="Available wedding services"
          className="browse-service-grid"
          id="services-grid"
        >
          {visibleServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </section>
      ) : (
        <div className="services-empty-state">
          <h2>No services match your search</h2>
          <p>Try a different name, category, or location.</p>
          <button onClick={clearFilters} type="button">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
