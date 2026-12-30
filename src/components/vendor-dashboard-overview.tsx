"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarClock,
  CalendarDays,
  CircleCheck,
  Plus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import type { VendorOverview } from "@/lib/vendor-api";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(date);
}

function statusLabel(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function VendorDashboardOverview() {
  const [overview, setOverview] = useState<VendorOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest<VendorOverview>("/api/vendor/dashboard")
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "The vendor dashboard could not be loaded.",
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

  if (isLoading) {
    return (
      <div aria-busy="true" className="vendor-page vendor-overview-page">
        <div className="vendor-skeleton vendor-skeleton-heading" />
        <div className="vendor-skeleton vendor-skeleton-stats" />
        <div className="vendor-skeleton vendor-skeleton-panel" />
      </div>
    );
  }

  if (error || !overview) {
    return (
      <section className="vendor-page vendor-error-panel" role="alert">
        <h1>Dashboard unavailable</h1>
        <p>{error || "We could not load your vendor dashboard."}</p>
        <button
          className="vendor-button vendor-button-primary"
          onClick={() => {
            setIsLoading(true);
            setError("");
            setReload((count) => count + 1);
          }}
          type="button"
        >
          Try again
        </button>
      </section>
    );
  }

  const stats = [
    {
      label: "Total Services",
      value: overview.statistics.totalServices,
      Icon: BriefcaseBusiness,
      tone: "ivory",
    },
    {
      label: "Active Services",
      value: overview.statistics.activeServices,
      Icon: BadgeCheck,
      tone: "sage",
    },
    {
      label: "Pending Requests",
      value: overview.statistics.pendingBookings,
      Icon: CalendarClock,
      tone: "gold",
    },
    {
      label: "Accepted Bookings",
      value: overview.statistics.acceptedBookings,
      Icon: CircleCheck,
      tone: "rose",
    },
  ];
  const usagePercent = Math.min(
    100,
    overview.subscription.serviceLimit
      ? Math.round(
          (overview.subscription.serviceSlotsUsed /
            overview.subscription.serviceLimit) *
            100,
        )
      : 100,
  );

  return (
    <div className="vendor-page vendor-overview-page">
      <section className="vendor-welcome-panel">
        <div>
          <span className="vendor-eyebrow">YOUR WEDPLAN STUDIO</span>
          <h1>Welcome back, {overview.profile.ownerName}</h1>
          <p>
            Manage your wedding business, track booking requests and grow your
            services with WedPlan.
          </p>
        </div>
        <Link className="vendor-button vendor-button-primary" href="/vendor/services/new">
          <Plus aria-hidden="true" size={17} />
          Add a service
        </Link>
        <span aria-hidden="true" className="vendor-welcome-flower">
          ✳
        </span>
      </section>

      <section aria-label="Vendor statistics" className="vendor-stat-grid">
        {stats.map(({ label, value, Icon, tone }) => (
          <article className={`vendor-stat-card is-${tone}`} key={label}>
            <span className="vendor-stat-icon">
              <Icon aria-hidden="true" size={20} />
            </span>
            <span className="vendor-stat-value">{value}</span>
            <span className="vendor-stat-label">{label}</span>
          </article>
        ))}
      </section>

      <section className="vendor-plan-card">
        <div className="vendor-plan-card-copy">
          <span className="vendor-eyebrow">YOUR SUBSCRIPTION</span>
          <h2>{statusLabel(overview.subscription.currentPlan)} Plan</h2>
          <p>
            {overview.subscription.currentPlan === "premium"
              ? `${overview.subscription.serviceSlotsUsed} active service slots · Unlimited`
              : `${overview.subscription.serviceSlotsUsed} of ${overview.subscription.serviceLimit} service slots used`}
          </p>
          <div
            aria-label={`${usagePercent}% of service slots used`}
            className="vendor-plan-progress"
            role="progressbar"
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={usagePercent}
          >
            <span style={{ width: `${usagePercent}%` }} />
          </div>
          <Link href="/vendor/subscription">
            Manage plan <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </div>
        <div className="vendor-plan-card-mark">
          <CalendarDays aria-hidden="true" size={30} />
          <span>
            {overview.subscription.serviceSlotsRemaining === null
              ? "Unlimited"
              : `${overview.subscription.serviceSlotsRemaining} slots left`}
          </span>
        </div>
      </section>

      <section
        aria-labelledby="vendor-inspiration-heading"
        className="vendor-inspiration-card"
      >
        <div className="vendor-inspiration-copy">
          <span className="vendor-eyebrow">GROW YOUR STUDIO</span>
          <h2 id="vendor-inspiration-heading">
            Showcase Your Wedding Services
          </h2>
          <p>
            Let more couples discover your creativity and exceptional services.
          </p>
          <Link
            className="vendor-button vendor-button-primary"
            href="/vendor/services"
          >
            Manage My Services
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </section>

      <section className="vendor-panel">
        <div className="vendor-panel-heading">
          <div>
            <span className="vendor-eyebrow">RECENT ACTIVITY</span>
            <h2>Booking Requests</h2>
          </div>
          <Link href="/vendor/bookings">View all</Link>
        </div>
        {overview.recentBookings.length ? (
          <div className="vendor-table-wrap">
            <table className="vendor-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Event Date</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {overview.recentBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.customerName}</td>
                    <td>{booking.service.name}</td>
                    <td>{formatDate(booking.eventDate)}</td>
                    <td>{booking.eventLocation}</td>
                    <td>
                      <span className={`vendor-status is-${booking.status}`}>
                        {statusLabel(booking.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="vendor-empty-state">
            <CalendarDays aria-hidden="true" size={22} />
            <p>Your booking requests will appear here.</p>
          </div>
        )}
      </section>

      <section className="vendor-panel">
        <div className="vendor-panel-heading">
          <div>
            <span className="vendor-eyebrow">YOUR PORTFOLIO</span>
            <h2>Recent Services</h2>
          </div>
          <Link href="/vendor/services">Manage services</Link>
        </div>
        {overview.recentServices.length ? (
          <div className="vendor-table-wrap">
            <table className="vendor-table vendor-service-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Category</th>
                  <th>Price (BDT)</th>
                  <th>Approval</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {overview.recentServices.map((service) => (
                  <tr key={service.id}>
                    <td>
                      <span className="vendor-service-cell">
                        <span
                          aria-hidden="true"
                          className="vendor-service-thumb"
                          style={{ backgroundImage: `url("${service.image}")` }}
                        />
                        <span>{service.name}</span>
                      </span>
                    </td>
                    <td>{service.category}</td>
                    <td>{service.priceBdt.toLocaleString("en-BD")}</td>
                    <td>
                      <span
                        className={`vendor-status is-${service.approvalStatus}`}
                      >
                        {statusLabel(service.approvalStatus)}
                      </span>
                    </td>
                    <td>
                      <Link
                        aria-label={`Edit ${service.name}`}
                        className="vendor-table-link"
                        href={`/vendor/services/${service.id}/edit`}
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="vendor-empty-state">
            <BriefcaseBusiness aria-hidden="true" size={22} />
            <p>Your services will appear here after you submit one.</p>
            <Link href="/vendor/services/new">Add your first service</Link>
          </div>
        )}
      </section>
    </div>
  );
}
