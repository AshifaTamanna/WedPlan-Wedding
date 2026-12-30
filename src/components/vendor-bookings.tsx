"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  Eye,
  Search,
  XCircle,
} from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import {
  getVendorBookings,
  type VendorBooking,
} from "@/lib/vendor-api";

type BookingStatus = "all" | VendorBooking["status"];

function isBookingStatus(value: string): value is BookingStatus {
  return (
    value === "all" ||
    value === "pending" ||
    value === "accepted" ||
    value === "rejected" ||
    value === "cancelled"
  );
}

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

function statusLabel(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function VendorBookings() {
  const [bookings, setBookings] = useState<VendorBooking[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<BookingStatus>("all");
  const [eventDate, setEventDate] = useState("");
  const [selected, setSelected] = useState<VendorBooking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    getVendorBookings()
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Booking requests could not be loaded.",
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
        booking.customerName.toLowerCase().includes(query) ||
        booking.service.name.toLowerCase().includes(query);
      return (
        matchesSearch &&
        (status === "all" || booking.status === status) &&
        (!eventDate || booking.eventDate === eventDate)
      );
    });
  }, [bookings, eventDate, search, status]);

  const stats = [
    { label: "Total Requests", value: bookings.length, tone: "ivory" },
    {
      label: "Pending",
      value: bookings.filter((booking) => booking.status === "pending").length,
      tone: "gold",
    },
    {
      label: "Accepted",
      value: bookings.filter((booking) => booking.status === "accepted").length,
      tone: "sage",
    },
    {
      label: "Rejected",
      value: bookings.filter((booking) => booking.status === "rejected").length,
      tone: "rose",
    },
  ];

  async function updateStatus(booking: VendorBooking, nextStatus: "accepted" | "rejected") {
    const action = nextStatus === "accepted" ? "accept" : "reject";
    if (
      !window.confirm(
        `${action === "accept" ? "Accept" : "Reject"} the booking request for ${booking.service.name}?`,
      )
    ) {
      return;
    }

    setUpdatingId(booking.id);
    setError("");
    setNotice("");
    try {
      const updated = await apiRequest<VendorBooking>(
        `/api/vendor/bookings/${encodeURIComponent(booking.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      setBookings((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setSelected((current) =>
        current?.id === updated.id ? updated : current,
      );
      setNotice(`Booking request ${nextStatus}.`);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : requestError instanceof Error
            ? requestError.message
            : `The request could not be ${action}ed.`,
      );
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div className="vendor-page vendor-bookings-page">
      <section className="vendor-page-heading">
        <div>
          <span className="vendor-eyebrow">COUPLE INQUIRIES</span>
          <h1>Booking Requests</h1>
          <p>Review and respond to requests for your wedding services.</p>
        </div>
      </section>

      <section aria-label="Booking request statistics" className="vendor-stat-grid">
        {stats.map(({ label, value, tone }) => (
          <article className={`vendor-stat-card is-${tone}`} key={label}>
            <span className="vendor-stat-value">{value}</span>
            <span className="vendor-stat-label">{label}</span>
          </article>
        ))}
      </section>

      {(error || notice) && (
        <p
          aria-live="polite"
          className={`vendor-notice${error ? " is-error" : " is-success"}`}
          role={error ? "alert" : "status"}
        >
          {error || notice}
          {error && (
            <button
              onClick={() => {
                setError("");
                setIsLoading(true);
                setReload((count) => count + 1);
              }}
              type="button"
            >
              Retry
            </button>
          )}
        </p>
      )}

      <section aria-label="Search and filter booking requests" className="vendor-filter-panel">
        <label className="vendor-search-field">
          <Search aria-hidden="true" size={17} />
          <input
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Search by customer or service"
            type="search"
            value={search}
          />
        </label>
        <label className="vendor-filter-field">
          <span>Booking status</span>
          <select
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (isBookingStatus(value)) setStatus(value);
            }}
            value={status}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
        <label className="vendor-filter-field">
          <span>Event date</span>
          <input
            onChange={(event) => setEventDate(event.currentTarget.value)}
            type="date"
            value={eventDate}
          />
        </label>
      </section>

      {isLoading ? (
        <div aria-busy="true" className="vendor-list-skeleton" />
      ) : filteredBookings.length ? (
        <section aria-label="Vendor booking requests" className="vendor-panel">
          <div className="vendor-table-wrap">
            <table className="vendor-table vendor-bookings-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Event Date</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <span className="vendor-customer-cell">
                        <strong>{booking.customerName}</strong>
                        <small>{booking.customerEmail}</small>
                      </span>
                    </td>
                    <td>{booking.service.name}</td>
                    <td>{formatDate(booking.eventDate)}</td>
                    <td>{booking.eventLocation}</td>
                    <td>
                      <span className={`vendor-status is-${booking.status}`}>
                        {statusLabel(booking.status)}
                      </span>
                    </td>
                    <td>
                      <div className="vendor-row-actions vendor-booking-actions">
                        <button
                          aria-label={`View details for ${booking.customerName}'s request`}
                          className="vendor-icon-button"
                          onClick={() => setSelected(booking)}
                          type="button"
                        >
                          <Eye aria-hidden="true" size={16} />
                        </button>
                        {booking.status === "pending" && (
                          <>
                            <button
                              aria-label={`Accept ${booking.customerName}'s request`}
                              className="vendor-icon-button is-accept"
                              disabled={updatingId === booking.id}
                              onClick={() => updateStatus(booking, "accepted")}
                              type="button"
                            >
                              <Check aria-hidden="true" size={16} />
                            </button>
                            <button
                              aria-label={`Reject ${booking.customerName}'s request`}
                              className="vendor-icon-button is-danger"
                              disabled={updatingId === booking.id}
                              onClick={() => updateStatus(booking, "rejected")}
                              type="button"
                            >
                              <XCircle aria-hidden="true" size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="vendor-empty-state vendor-panel">
          <CalendarDays aria-hidden="true" size={26} />
          <h2>{bookings.length ? "No requests match your filters" : "No booking requests yet"}</h2>
          <p>
            {bookings.length
              ? "Adjust your search, status, or event date filter."
              : "Couple inquiries for your services will appear here."}
          </p>
        </section>
      )}

      {selected && (
        <div
          className="vendor-modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
          role="presentation"
        >
          <section
            aria-labelledby="vendor-booking-modal-title"
            aria-modal="true"
            className="vendor-modal"
            role="dialog"
          >
            <button
              aria-label="Close booking details"
              className="vendor-modal-close"
              onClick={() => setSelected(null)}
              type="button"
            >
              ×
            </button>
            <span className="vendor-eyebrow">BOOKING REQUEST</span>
            <h2 id="vendor-booking-modal-title">{selected.customerName}</h2>
            <dl className="vendor-detail-list">
              <div><dt>Email</dt><dd>{selected.customerEmail}</dd></div>
              <div><dt>Service</dt><dd>{selected.service.name}</dd></div>
              <div><dt>Event date</dt><dd>{formatDate(selected.eventDate)}</dd></div>
              <div><dt>Location</dt><dd>{selected.eventLocation}</dd></div>
              <div><dt>Requested on</dt><dd>{formatDate(selected.requestedAt)}</dd></div>
              <div><dt>Status</dt><dd>{statusLabel(selected.status)}</dd></div>
              {selected.notes && (
                <div className="vendor-detail-wide">
                  <dt>Couple&apos;s note</dt>
                  <dd>{selected.notes}</dd>
                </div>
              )}
            </dl>
            {selected.status === "pending" && (
              <div className="vendor-modal-actions">
                <button
                  className="vendor-button vendor-button-secondary is-danger"
                  disabled={updatingId === selected.id}
                  onClick={() => updateStatus(selected, "rejected")}
                  type="button"
                >
                  Reject Request
                </button>
                <button
                  className="vendor-button vendor-button-primary"
                  disabled={updatingId === selected.id}
                  onClick={() => updateStatus(selected, "accepted")}
                  type="button"
                >
                  Accept Request
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
