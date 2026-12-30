"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Search,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiRequest, ApiError, type CustomerBooking } from "@/lib/api";

type BookingStatusFilter = "all" | CustomerBooking["status"];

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

export function CustomerBookings() {
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<BookingStatusFilter>("all");
  const [eventDate, setEventDate] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<CustomerBooking | null>(
    null,
  );
  const [bookingToCancel, setBookingToCancel] =
    useState<CustomerBooking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    apiRequest<CustomerBooking[]>("/api/customer/bookings")
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "We couldn’t load your bookings.",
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

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesSearch =
        !query ||
        booking.service.name.toLowerCase().includes(query) ||
        booking.service.vendor.toLowerCase().includes(query);
      const matchesStatus = status === "all" || booking.status === status;
      const matchesDate = !eventDate || booking.eventDate === eventDate;
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [bookings, eventDate, search, status]);

  const stats = [
    {
      label: "Total Bookings",
      value: bookings.length,
      Icon: CalendarDays,
      tone: "emerald",
    },
    {
      label: "Pending",
      value: bookings.filter((booking) => booking.status === "pending").length,
      Icon: Clock3,
      tone: "gold",
    },
    {
      label: "Accepted",
      value: bookings.filter((booking) => booking.status === "accepted").length,
      Icon: CheckCircle2,
      tone: "green",
    },
    {
      label: "Rejected",
      value: bookings.filter((booking) => booking.status === "rejected").length,
      Icon: XCircle,
      tone: "rose",
    },
  ];

  function retryLoad() {
    setIsLoading(true);
    setError("");
    setReload((count) => count + 1);
  }

  async function confirmCancellation() {
    if (!bookingToCancel || bookingToCancel.status !== "pending") return;

    setIsCancelling(true);
    setError("");
    setNotice("");
    try {
      const cancelled = await apiRequest<CustomerBooking>(
        `/api/customer/bookings/${encodeURIComponent(bookingToCancel.id)}/cancel`,
        { method: "PATCH" },
      );
      setBookings((current) =>
        current.map((booking) =>
          booking.id === cancelled.id ? cancelled : booking,
        ),
      );
      setNotice("Your pending booking request was cancelled.");
      setBookingToCancel(null);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : requestError instanceof Error
            ? requestError.message
            : "We couldn’t cancel this booking.",
      );
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <div className="customer-dashboard-content customer-bookings-page">
      <section className="customer-page-heading">
        <div>
          <span className="customer-section-kicker">YOUR WEDPLAN JOURNEY</span>
          <h1>My Bookings</h1>
          <p>Keep track of your wedding service booking requests.</p>
        </div>
      </section>

      <section aria-label="Booking statistics" className="customer-stat-grid">
        {stats.map(({ label, value, Icon, tone }) => (
          <article className="customer-stat-card" key={label}>
            <span className={`customer-stat-icon is-${tone}`}>
              <Icon aria-hidden="true" size={19} />
            </span>
            <span className="customer-stat-number">{value}</span>
            <span className="customer-stat-label">{label}</span>
          </article>
        ))}
      </section>

      <section
        aria-label="Search and filter bookings"
        className="customer-booking-filters"
      >
        <label className="customer-filter-search">
          <span>Search by service or vendor</span>
          <span className="customer-filter-control">
            <Search aria-hidden="true" size={17} />
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your bookings"
              type="search"
              value={search}
            />
          </span>
        </label>
        <label>
          <span>Booking status</span>
          <select
            className="customer-filter-control"
            onChange={(event) =>
              setStatus(event.target.value as BookingStatusFilter)
            }
            value={status}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label>
          <span>Event date</span>
          <input
            className="customer-filter-control"
            onChange={(event) => setEventDate(event.target.value)}
            type="date"
            value={eventDate}
          />
        </label>
        {(search || status !== "all" || eventDate) && (
          <button
            className="customer-filter-clear"
            onClick={() => {
              setSearch("");
              setStatus("all");
              setEventDate("");
            }}
            type="button"
          >
            Clear filters
          </button>
        )}
      </section>

      {error && (
        <div aria-live="polite" className="customer-notice is-error" role="alert">
          <span>{error}</span>
          {!bookings.length && (
            <button onClick={retryLoad} type="button">
              Try again
            </button>
          )}
        </div>
      )}
      {notice && (
        <p aria-live="polite" className="customer-notice is-success" role="status">
          {notice}
        </p>
      )}

      <section
        aria-label="Your booking requests"
        aria-busy={isLoading}
        className="customer-booking-list"
      >
        {isLoading ? (
          Array.from({ length: 3 }, (_, index) => (
            <div
              aria-hidden="true"
              className="customer-dashboard-skeleton customer-booking-skeleton"
              key={index}
            />
          ))
        ) : filteredBookings.length ? (
          filteredBookings.map((booking) => (
            <article className="customer-booking-row" key={booking.id}>
              <span
                aria-hidden="true"
                className="customer-booking-image"
                style={{
                  backgroundImage: `url("${booking.service.image}")`,
                }}
              />
              <div className="customer-booking-main">
                <h2>{booking.service.name}</h2>
                <span>{booking.service.category}</span>
              </div>
              <div className="customer-booking-vendor">
                <span>Vendor</span>
                <strong>{booking.service.vendor}</strong>
              </div>
              <div className="customer-booking-date">
                <span>Event date</span>
                <strong>{formatDate(booking.eventDate)}</strong>
              </div>
              <div className="customer-booking-date">
                <span>Event location</span>
                <strong>{booking.eventLocation}</strong>
              </div>
              <div className="customer-booking-date">
                <span>Requested on</span>
                <strong>{formatDate(booking.requestedAt)}</strong>
              </div>
              <span
                className={`customer-status-badge is-${booking.status}`}
                data-status={booking.status}
              >
                {booking.status}
              </span>
              <div className="customer-booking-actions">
                <button
                  aria-label={`View details for ${booking.service.name}`}
                  className="customer-booking-action"
                  onClick={() => setSelectedBooking(booking)}
                  type="button"
                >
                  <Eye aria-hidden="true" size={15} />
                  Details
                </button>
                {booking.status === "pending" && (
                  <button
                    className="customer-booking-cancel"
                    onClick={() => setBookingToCancel(booking)}
                    type="button"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))
        ) : bookings.length ? (
          <div className="customer-empty-state">
            <Search aria-hidden="true" size={25} />
            <h2>No bookings match these filters</h2>
            <p>Try another search or clear the filters to see all requests.</p>
          </div>
        ) : (
          <div className="customer-empty-state">
            <CalendarDays aria-hidden="true" size={25} />
            <h2>You haven&apos;t sent a booking request yet</h2>
            <p>Browse services and contact the professionals you love.</p>
            <Link className="customer-primary-button" href="/services">
              Browse Services
            </Link>
          </div>
        )}
      </section>

      {selectedBooking && (
        <div
          className="customer-modal-backdrop"
          onClick={() => setSelectedBooking(null)}
          role="presentation"
        >
          <section
            aria-labelledby="booking-details-title"
            aria-modal="true"
            className="customer-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <button
              aria-label="Close booking details"
              className="customer-modal-close"
              onClick={() => setSelectedBooking(null)}
              type="button"
            >
              ×
            </button>
            <span className="customer-section-kicker">BOOKING DETAILS</span>
            <h2 id="booking-details-title">{selectedBooking.service.name}</h2>
            <dl className="customer-booking-detail-grid">
              <div>
                <dt>Category</dt>
                <dd>{selectedBooking.service.category}</dd>
              </div>
              <div>
                <dt>Vendor</dt>
                <dd>{selectedBooking.service.vendor}</dd>
              </div>
              <div>
                <dt>Event date</dt>
                <dd>{formatDate(selectedBooking.eventDate)}</dd>
              </div>
              <div>
                <dt>Event location</dt>
                <dd>{selectedBooking.eventLocation}</dd>
              </div>
              <div>
                <dt>Request date</dt>
                <dd>{formatDate(selectedBooking.requestedAt)}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span
                    className={`customer-status-badge is-${selectedBooking.status}`}
                  >
                    {selectedBooking.status}
                  </span>
                </dd>
              </div>
              <div className="customer-booking-detail-notes">
                <dt>Notes for the vendor</dt>
                <dd>{selectedBooking.notes || "No notes added."}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}

      {bookingToCancel && (
        <div
          className="customer-modal-backdrop"
          onClick={() => !isCancelling && setBookingToCancel(null)}
          role="presentation"
        >
          <section
            aria-labelledby="cancel-booking-title"
            aria-modal="true"
            className="customer-modal customer-confirm-modal"
            onClick={(event) => event.stopPropagation()}
            role="alertdialog"
          >
            <span className="customer-modal-icon">
              <XCircle aria-hidden="true" size={22} />
            </span>
            <h2 id="cancel-booking-title">Cancel this booking request?</h2>
            <p>
              Your request for {bookingToCancel.service.name} will be marked as
              cancelled. This can&apos;t be undone.
            </p>
            <div className="customer-modal-actions">
              <button
                className="customer-secondary-button"
                disabled={isCancelling}
                onClick={() => setBookingToCancel(null)}
                type="button"
              >
                Keep Request
              </button>
              <button
                className="customer-danger-button"
                disabled={isCancelling}
                onClick={confirmCancellation}
                type="button"
              >
                {isCancelling ? "Cancelling..." : "Cancel Request"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
