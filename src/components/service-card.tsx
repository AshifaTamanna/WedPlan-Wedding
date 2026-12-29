"use client";

import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { useState } from "react";
import type { WeddingService } from "@/lib/services";

type ServiceCardProps = {
  service: WeddingService;
};

export function ServiceCard({ service }: ServiceCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <article className="service-card">
      <div className="service-card-image">
        <div
          aria-hidden="true"
          className="service-card-photo"
          style={{ backgroundImage: `url("${service.image}")` }}
        />
        <span className="service-category">{service.category}</span>
        <button
          aria-label={`${isFavorite ? "Remove" : "Add"} ${service.name} ${isFavorite ? "from" : "to"} favorites`}
          aria-pressed={isFavorite}
          className={`service-card-favorite${isFavorite ? " is-active" : ""}`}
          onClick={() => setIsFavorite((favorite) => !favorite)}
          type="button"
        >
          <Heart
            aria-hidden="true"
            fill={isFavorite ? "currentColor" : "none"}
            size={18}
          />
        </button>
      </div>
      <div className="service-card-content">
        <h3>{service.name}</h3>
        <p className="service-location">
          <MapPin aria-hidden="true" size={12} />
          {service.location}
        </p>
        <div className="service-vendor">
          <span aria-hidden="true" className="service-vendor-avatar">
            {service.initials}
          </span>
          <span>{service.vendor}</span>
        </div>
        <div className="service-card-footer">
          <div className="service-card-price">
            <span>Starting at</span>
            <strong>{service.price}</strong>
          </div>
          <Link
            className="service-details-link"
            href={`/services/${service.id}`}
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
