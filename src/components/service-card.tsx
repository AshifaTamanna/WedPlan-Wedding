import Link from "next/link";
import { MapPin } from "lucide-react";
import type { WeddingService } from "@/lib/services";

type ServiceCardProps = {
  service: WeddingService;
};

export function ServiceCard({ service }: ServiceCardProps) {
  return (
    <article
      className={`service-card${service.featured ? " is-featured" : ""}`}
    >
      <div
        aria-label={`${service.category} service`}
        className="service-card-image"
        role="img"
        style={{ backgroundImage: `url("${service.image}")` }}
      >
        <span className="service-category">{service.category}</span>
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
          <strong>{service.price}</strong>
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
