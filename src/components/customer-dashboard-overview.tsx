"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Compass,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth";
import { apiRequest, type CustomerBooking } from "@/lib/api";
import type { WeddingService } from "@/lib/services";

type DashboardData = {
  bookings: CustomerBooking[];
  services: WeddingService[];
};

function formatDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(date);
}

export function CustomerDashboardOverview() {
  const { data: session } = authClient.useSession();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([
      apiRequest<CustomerBooking[]>("/api/customer/bookings"),
      apiRequest<WeddingService[]>("/api/services"),
    ])
      .then(([bookings, services]) => {
        if (active) setDashboardData({ bookings, services });
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "We couldn’t load your dashboard.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reload]);

  const retry = () => {
    setIsLoading(true);
    setError("");
    setReload((count) => count + 1);
  };

  if (isLoading) {
    return (
      <div aria-busy="true" className="customer-dashboard-content">
        <div className="customer-dashboard-skeleton customer-skeleton-heading" />
        <div className="customer-dashboard-skeleton customer-skeleton-cards" />
        <div className="customer-dashboard-skeleton customer-skeleton-content" />
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <section className="customer-dashboard-error" role="alert">
        <h1>We couldn&apos;t load your dashboard</h1>
        <p>{error || "Please try again in a moment."}</p>
        <button onClick={retry} type="button">
          Try Again
        </button>
      </section>
    );
  }

  const { bookings, services } = dashboardData;
  const stats = [
    {
      label: "Total Booking Requests",
      value: bookings.length,
      note: "All your requests",
      Icon: CalendarDays,
      tone: "emerald",
    },
    {
      label: "Pending Bookings",
      value: bookings.filter((booking) => booking.status === "pending").length,
      note: "Awaiting a response",
      Icon: Clock3,
      tone: "gold",
    },
    {
      label: "Accepted Bookings",
      value: bookings.filter((booking) => booking.status === "accepted").length,
      note: "Ready for planning",
      Icon: CheckCircle2,
      tone: "green",
    },
    {
      label: "Rejected Bookings",
      value: bookings.filter((booking) => booking.status === "rejected").length,
      note: "Requests declined",
      Icon: XCircle,
      tone: "rose",
    },
  ];
  const recentBookings = [...bookings]
    .sort(
      (first, second) =>
        new Date(second.requestedAt).getTime() -
        new Date(first.requestedAt).getTime(),
    )
    .slice(0, 3);
  const recommendedServices = services.slice(0, 3);

  return (
    <div className="customer-dashboard-content">
      <section className="customer-welcome-panel">
        <div className="customer-welcome-copy">
          <span className="customer-eyebrow">
            <span aria-hidden="true" />
            YOUR WEDPLAN JOURNEY
          </span>
          <h1>Welcome back, {session?.user.name || "there"}</h1>
          <p>
            Your dream wedding is coming together. Track your vendor inquiries
            and discover new inspirations below.
          </p>
        </div>
        <Link className="customer-primary-button" href="/services">
          <Compass aria-hidden="true" size={17} />
          Browse Services
        </Link>
        <span aria-hidden="true" className="customer-welcome-flower">
          ✳
        </span>
      </section>

      <section aria-label="Booking statistics" className="customer-stat-grid">
        {stats.map(({ label, value, note, Icon, tone }) => (
          <article className="customer-stat-card" key={label}>
            <span className={`customer-stat-icon is-${tone}`}>
              <Icon aria-hidden="true" size={19} />
            </span>
            <span className="customer-stat-number">{value}</span>
            <span className="customer-stat-label">{label}</span>
            <span className="customer-stat-note">{note}</span>
          </article>
        ))}
      </section>

      <section
        aria-labelledby="customer-promo-heading"
        className="customer-promo-card"
      >
        <div className="customer-promo-copy">
          <span className="customer-section-kicker">A LITTLE INSPIRATION</span>
          <h2 id="customer-promo-heading">
            Find the place where your forever begins.
          </h2>
          <p>
            Discover charming venues and thoughtful details for a celebration
            that feels unmistakably yours.
          </p>
          <Link className="customer-primary-button" href="/services">
            Explore wedding services <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
        <div
          aria-label="Romantic wedding venue surrounded by garden flowers"
          className="customer-promo-image"
          role="img"
        />
        <span aria-hidden="true" className="customer-promo-flower">
          ✳
        </span>
      </section>

      <section
        aria-labelledby="recent-bookings-heading"
        className="customer-section-card"
      >
        <div className="customer-section-heading">
          <div>
            <span className="customer-section-kicker">YOUR CELEBRATION</span>
            <h2 id="recent-bookings-heading">Recent Bookings</h2>
          </div>
          <Link className="customer-text-link" href="/customer/bookings">
            View All <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>

        {recentBookings.length ? (
          <div className="customer-recent-bookings">
            {recentBookings.map((booking) => (
              <article className="customer-recent-booking" key={booking.id}>
                <span
                  aria-hidden="true"
                  className="customer-booking-image"
                  style={{
                    backgroundImage: `url("${booking.service.image}")`,
                  }}
                />
                <div className="customer-booking-main">
                  <h3>{booking.service.name}</h3>
                  <p>{booking.service.vendor}</p>
                </div>
                <div className="customer-booking-date">
                  <span>Event date</span>
                  <strong>{formatDate(booking.eventDate)}</strong>
                </div>
                <span
                  className={`customer-status-badge is-${booking.status}`}
                  data-status={booking.status}
                >
                  {booking.status}
                </span>
                <Link
                  aria-label={`View details for ${booking.service.name}`}
                  className="customer-icon-link"
                  href="/customer/bookings"
                >
                  <ArrowRight aria-hidden="true" size={16} />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="customer-empty-state">
            <CalendarDays aria-hidden="true" size={25} />
            <h3>Your booking story starts here</h3>
            <p>
              Send a request to a wedding professional and it will appear here.
            </p>
            <Link className="customer-text-link" href="/services">
              Explore services <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>
        )}
      </section>

      <section
        aria-labelledby="discover-services-heading"
        className="customer-discover-section"
      >
        <div className="customer-section-heading">
          <div>
            <span className="customer-section-kicker">CURATED FOR YOUR DAY</span>
            <h2 id="discover-services-heading">Discover More Services</h2>
          </div>
          <Link className="customer-text-link" href="/services">
            Explore Marketplace <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>

        {recommendedServices.length ? (
          <div className="customer-service-grid">
            {recommendedServices.map((service) => (
              <article className="customer-service-card" key={service.id}>
                <Link
                  aria-label={`View ${service.name}`}
                  className="customer-service-image"
                  href={`/services/${service.id}`}
                  style={{ backgroundImage: `url("${service.image}")` }}
                >
                  <span>{service.category}</span>
                </Link>
                <div className="customer-service-card-content">
                  <h3>{service.name}</h3>
                  <p className="customer-service-vendor">{service.vendor}</p>
                  <p className="customer-service-location">{service.location}</p>
                  <div className="customer-service-card-footer">
                    <span>
                      Starting at <strong>{service.price}</strong>
                    </span>
                    <Link href={`/services/${service.id}`}>View Details</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="customer-empty-state">
            <Compass aria-hidden="true" size={25} />
            <h3>New services are on their way</h3>
            <p>Check the marketplace again soon for new wedding professionals.</p>
          </div>
        )}
      </section>
    </div>
  );
}
