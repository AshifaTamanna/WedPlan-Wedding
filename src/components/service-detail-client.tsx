"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  MapPin,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { ServiceDetailGallery } from "@/components/service-detail-gallery";
import { apiRequest, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth";
import {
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

type ServiceDetailClientProps = {
  serviceId: string;
};

export function ServiceDetailClient({
  serviceId,
}: ServiceDetailClientProps) {
  const router = useRouter();
  const { data: session, isPending, error: sessionError } = authClient.useSession();
  const userId = session?.user?.id;
  const userRole = session?.user?.role;
  const [service, setService] = useState<WeddingService | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadedServiceId, setLoadedServiceId] = useState("");

  useEffect(() => {
    if (isPending || sessionError) return;
    if (!userId) {
      router.replace(
        `/signin?callbackURL=${encodeURIComponent(`/services/${serviceId}`)}`,
      );
      return;
    }
    if (userRole !== "customer") return;

    let active = true;
    apiRequest<WeddingService>(
      `/api/services/${encodeURIComponent(serviceId)}`,
    )
      .then((data) => {
        if (active) {
          setError("");
          setService(data);
          setLoadedServiceId(serviceId);
          setEventLocation(data.location);
        }
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError instanceof ApiError && requestError.status === 401) {
          router.replace(
            `/signin?callbackURL=${encodeURIComponent(`/services/${serviceId}`)}`,
          );
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "This service could not be loaded.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    isPending,
    reload,
    router,
    sessionError,
    serviceId,
    userId,
    userRole,
  ]);

  async function handleBookingRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!service) return;
    setIsSubmitting(true);
    setBookingError("");
    try {
      await apiRequest("/api/customer/bookings", {
        method: "POST",
        body: JSON.stringify({
          serviceId: service.id,
          eventDate: bookingDate,
          eventLocation,
          notes,
        }),
      });
      setBookingSuccess(true);
    } catch (requestError) {
      setBookingError(
        requestError instanceof Error
          ? requestError.message
          : "Your booking request could not be sent.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (
    isPending ||
    (!session?.user && !sessionError) ||
    (session?.user?.role === "customer" &&
      (isLoading || (loadedServiceId !== serviceId && !error)))
  ) {
    return (
      <main className="service-detail-page">
        <div aria-busy="true" className="service-detail-inner">
          <div className="service-detail-skeleton service-detail-skeleton-breadcrumb" />
          <div className="service-detail-skeleton service-detail-skeleton-gallery" />
          <div className="service-detail-skeleton service-detail-skeleton-layout">
            <div className="service-detail-skeleton-copy" />
            <div className="service-detail-skeleton-aside" />
          </div>
          <p className="service-detail-loading-label">
            Loading service details...
          </p>
        </div>
      </main>
    );
  }

  if (sessionError || error || !service) {
    const roleError =
      session?.user && session.user.role !== "customer"
        ? "Service details and booking requests are available to customers."
        : "";
    return (
      <main className="service-detail-page">
        <section className="service-detail-error" role="alert">
          <h1>{sessionError ? "Sign-in status unavailable" : "Service unavailable"}</h1>
          <p>
            {sessionError?.message ||
              roleError ||
              error ||
              "This service could not be found."}
          </p>
          <button
            onClick={() => {
              setIsLoading(true);
              setError("");
              setReload((count) => count + 1);
            }}
            type="button"
          >
            Try Again
          </button>
        </section>
      </main>
    );
  }

  const details = getServiceDetails(service);
  const categoryLabel =
    serviceCategoryFilters.find((item) => item.value === service.category)
      ?.label ?? service.category;
  const gallery = Array.from(
    new Set([service.image, ...(service.gallery ?? [])]),
  ).slice(0, 6);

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

        <ServiceDetailGallery images={gallery} serviceName={service.name} />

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
              {typeof service.rating === "number" && (
                <span aria-label={`${service.rating.toFixed(1)} out of 5`}>
                  <Star aria-hidden="true" fill="currentColor" size={14} />
                  <strong>{service.rating.toFixed(1)}</strong>
                  {service.reviewCount
                    ? `${service.reviewCount} reviews`
                    : "No reviews yet"}
                </span>
              )}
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
                <span className="availability-badge">Request availability</span>
              </div>
              <button
                className="booking-request-button"
                onClick={() => {
                  setBookingError("");
                  setBookingSuccess(false);
                  setBookingOpen(true);
                }}
                type="button"
              >
                <CalendarDays aria-hidden="true" size={14} />
                Request Booking
              </button>
              <p className="booking-card-note">
                Send an inquiry directly to {service.vendor}.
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
                  <p>{service.location}</p>
                </div>
              </div>
              <p className="service-vendor-since">{details.vendorSince}</p>
              <p className="service-vendor-bio">{details.vendorDescription}</p>
              <div className="service-vendor-stats">
                <span>
                  <Sparkles aria-hidden="true" size={13} />
                  Premium Vendor
                </span>
                <span>
                  <BadgeCheck aria-hidden="true" size={13} />
                  Verified Wedding Professional
                </span>
              </div>
              {details.vendorStats !== "Verified Wedding Professional" && (
                <p className="service-vendor-completions">
                  {details.vendorStats}
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>

      {bookingOpen && (
        <div
          className="customer-modal-backdrop"
          onClick={() => !isSubmitting && setBookingOpen(false)}
          role="presentation"
        >
          <section
            aria-labelledby="service-booking-title"
            aria-modal="true"
            className="customer-modal customer-service-booking-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <button
              aria-label="Close booking request"
              className="customer-modal-close"
              disabled={isSubmitting}
              onClick={() => setBookingOpen(false)}
              type="button"
            >
              <X aria-hidden="true" size={18} />
            </button>
            {bookingSuccess ? (
              <div className="customer-booking-success">
                <span className="customer-modal-icon is-success">
                  <CheckCircle2 aria-hidden="true" size={24} />
                </span>
                <span className="customer-section-kicker">REQUEST SENT</span>
                <h2 id="service-booking-title">Your inquiry is on its way</h2>
                <p>
                  {service.vendor} will review your event details. You can track
                  this request from My Bookings.
                </p>
                <Link
                  className="customer-primary-button"
                  href="/customer/bookings"
                >
                  View My Bookings
                </Link>
              </div>
            ) : (
              <>
                <span className="customer-section-kicker">START PLANNING</span>
                <h2 id="service-booking-title">Request a booking</h2>
                <p className="customer-modal-description">
                  Share a few details with {service.vendor} to get started.
                </p>
                <form
                  className="customer-booking-request-form"
                  onSubmit={handleBookingRequest}
                >
                  <label>
                    Event Date
                    <input
                      min={new Date().toISOString().slice(0, 10)}
                      onChange={(event) => setBookingDate(event.target.value)}
                      required
                      type="date"
                      value={bookingDate}
                    />
                  </label>
                  <label>
                    Event Location
                    <input
                      maxLength={300}
                      onChange={(event) => setEventLocation(event.target.value)}
                      required
                      value={eventLocation}
                    />
                  </label>
                  <label>
                    Notes for the vendor
                    <textarea
                      maxLength={2000}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Tell the vendor a little about your celebration..."
                      rows={4}
                      value={notes}
                    />
                  </label>
                  {bookingError && (
                    <p className="customer-notice is-error" role="alert">
                      {bookingError}
                    </p>
                  )}
                  <button
                    className="customer-primary-button"
                    disabled={isSubmitting}
                    type="submit"
                  >
                    {isSubmitting ? "Sending Request..." : "Send Booking Request"}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
