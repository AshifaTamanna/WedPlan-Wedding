import Link from "next/link";
import { Heart, MapPin, Star } from "lucide-react";
import type { WeddingService } from "@/lib/services";

type BrowseServiceCardProps = {
  isDisabled?: boolean;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  service: WeddingService;
};

export function BrowseServiceCard({
  isDisabled = false,
  isFavorite,
  onToggleFavorite,
  service,
}: BrowseServiceCardProps) {
  const rating =
    typeof service.rating === "number" ? service.rating.toFixed(1) : "New";
  const reviewCount = service.reviewCount ?? 0;
  const reviewText =
    reviewCount === 1 ? "1 review" : `${reviewCount} reviews`;

  return (
    <article className="browse-service-card">
      <div
        className="browse-service-image"
        style={{ backgroundImage: `url("${service.image}")` }}
      >
        <span className="browse-service-category">{service.category}</span>
        <button
          aria-label={`${isFavorite ? "Remove" : "Add"} ${service.name} ${isFavorite ? "from" : "to"} wishlist`}
          aria-pressed={isFavorite}
          className={`browse-service-favorite${isFavorite ? " is-active" : ""}`}
          disabled={isDisabled}
          onClick={onToggleFavorite}
          type="button"
        >
          <Heart aria-hidden="true" fill={isFavorite ? "currentColor" : "none"} size={18} />
        </button>
      </div>

      <div className="browse-service-content">
        <h2>{service.name}</h2>
        <p className="browse-service-location">
          <MapPin aria-hidden="true" size={15} />
          {service.location}
        </p>

        <div className="browse-service-rating">
          <Star aria-hidden="true" fill="currentColor" size={15} />
          <strong>{rating}</strong>
          <span>
            {reviewCount > 0 ? `(${reviewText})` : "No reviews yet"}
          </span>
        </div>

        <div className="browse-service-vendor">
          <span aria-hidden="true" className="browse-service-vendor-avatar">
            {service.initials}
          </span>
          <span>{service.vendor}</span>
        </div>

        <div className="browse-service-footer">
          <div>
            <span>Starting at</span>
            <strong>{service.price}</strong>
          </div>
          <Link
            className="browse-service-details"
            href={`/services/${service.id}`}
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
