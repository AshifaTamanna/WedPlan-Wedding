import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  MapPin,
} from "lucide-react";
import {
  featuredServices,
  serviceCategoryFilters,
  type WeddingService,
} from "@/lib/services";

type ServiceDetails = NonNullable<WeddingService["details"]>;

function getServiceDetails(service: WeddingService): ServiceDetails {
  return (
    service.details ?? {
      coverage: "Custom wedding-day packages",
      description: `${service.name} offers thoughtfully tailored ${service.category.toLowerCase()} for couples planning a memorable celebration.`,
      additionalDescription: `Connect with ${service.vendor} to discuss your date, venue, and vision. Each package is planned around the details that matter most to you.`,
      included: [
        "Personalized planning consultation",
        "Service plan tailored to your celebration",
        "Direct communication with your vendor",
        "Professional wedding-day service",
      ],
      vendorSince: `Verified WedPlan vendor · ${service.location}`,
      vendorDescription: `${service.vendor} works with couples to create thoughtful, personal wedding experiences.`,
      vendorStats: "Verified Wedding Professional",
    }
  );
}

export function generateStaticParams() {
  return featuredServices.map(({ id }) => ({ id }));
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = featuredServices.find((item) => item.id === id);

  if (!service) {
    notFound();
  }

  const details = getServiceDetails(service);
  const categoryLabel =
    serviceCategoryFilters.find((item) => item.value === service.category)
      ?.label ?? service.category;
  const gallery = [
    service.image,
    ...(service.gallery ?? [
      featuredServices[0].image,
      featuredServices[1].image,
    ]),
  ];

  return (
    <main className="service-detail-page">
      <div className="service-detail-inner">
        <nav aria-label="Breadcrumb" className="services-breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight aria-hidden="true" size={12} />
          <Link href="/services">Browse Services</Link>
          <ChevronRight aria-hidden="true" size={12} />
          <span aria-current="page">{service.name}</span>
        </nav>

        <section aria-label={`${service.name} photos`} className="service-gallery">
          <div
            aria-label={`${service.name} main photo`}
            className="service-gallery-main"
            role="img"
            style={{ backgroundImage: `url("${gallery[0]}")` }}
          />
          <div className="service-gallery-side">
            {gallery.slice(1).map((image, index) => (
              <div
                aria-label={`${service.name} gallery photo ${index + 2}`}
                className="service-gallery-side-image"
                key={image}
                role="img"
                style={{ backgroundImage: `url("${image}")` }}
              />
            ))}
          </div>
        </section>

        <div className="service-detail-grid">
          <article className="service-detail-content">
            <div className="service-detail-badges">
              <span className="service-detail-category">{categoryLabel}</span>
              <span className="service-approval-badge">
                <BadgeCheck aria-hidden="true" size={12} />
                Approved &amp; Active
              </span>
            </div>

            <h1>{service.name}</h1>
            <div className="service-detail-meta">
              <span>
                <MapPin aria-hidden="true" size={13} />
                {service.location}
              </span>
              <span>
                <Clock3 aria-hidden="true" size={13} />
                {details.coverage}
              </span>
            </div>

            <section className="service-about">
              <h2>About This Service</h2>
              <p>{details.description}</p>
              <p>{details.additionalDescription}</p>
            </section>

            <section className="service-included">
              <h2>What&apos;s Included</h2>
              <ul>
                {details.included.map((item) => (
                  <li key={item}>
                    <CheckCircle2 aria-hidden="true" size={13} />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </article>

          <aside className="service-detail-aside">
            <section aria-label="Booking information" className="booking-card">
              <div className="booking-card-price">
                <div>
                  <span>Packages Starting From</span>
                  <strong>{service.price}</strong>
                </div>
                <span className="availability-badge">Available 2026</span>
              </div>
              <button
                aria-describedby="booking-disabled-note"
                className="booking-request-button"
                disabled
                type="button"
              >
                <CalendarDays aria-hidden="true" size={14} />
                Request Booking
              </button>
              <p id="booking-disabled-note" className="booking-card-note">
                Booking requests will be enabled after authentication setup.
              </p>
            </section>

            <section
              aria-label="Vendor information"
              className="service-vendor-profile"
            >
              <div className="service-profile-heading">
                <span aria-hidden="true" className="service-profile-avatar">
                  {service.initials}
                </span>
                <div>
                  <h2>{service.vendor}</h2>
                  <p>{details.vendorSince}</p>
                </div>
              </div>
              <p className="service-vendor-bio">{details.vendorDescription}</p>
              <div className="service-vendor-stats">
                <span>
                  <BadgeCheck aria-hidden="true" size={12} />
                  Premium Vendor
                </span>
                <span>{details.vendorStats}</span>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
