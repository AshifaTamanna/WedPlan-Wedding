"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  BriefcaseBusiness,
  Eye,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import {
  getVendorServices,
  type VendorService,
} from "@/lib/vendor-api";

const categories = [
  "Photography",
  "Venues",
  "Decoration",
  "Catering",
  "Makeup",
  "Wedding Fashion",
];

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function VendorServices() {
  const [services, setServices] = useState<VendorService[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [approval, setApproval] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [selected, setSelected] = useState<VendorService | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    getVendorServices()
      .then((data) => {
        if (active) setServices(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Your services could not be loaded.",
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

  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();
    return services.filter((service) => {
      return (
        (!query || service.name.toLowerCase().includes(query)) &&
        (category === "all" || service.category === category) &&
        (approval === "all" || service.approvalStatus === approval) &&
        (availability === "all" || service.availability === availability)
      );
    });
  }, [approval, availability, category, search, services]);

  const activeCount = services.filter(
    (service) =>
      service.approvalStatus === "approved" &&
      service.availability === "active",
  ).length;
  const pendingCount = services.filter(
    (service) => service.approvalStatus === "pending",
  ).length;

  async function deleteService(service: VendorService) {
    if (
      !window.confirm(
        `Delete “${service.name}”? This cannot be undone.`,
      )
    ) {
      return;
    }
    setIsDeleting(service.id);
    setError("");
    setNotice("");
    try {
      await apiRequest<void>(
        `/api/vendor/services/${encodeURIComponent(service.id)}`,
        { method: "DELETE" },
      );
      setServices((current) =>
        current.filter((item) => item.id !== service.id),
      );
      setSelected(null);
      setNotice("Service deleted.");
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : requestError instanceof Error
            ? requestError.message
            : "The service could not be deleted.",
      );
    } finally {
      setIsDeleting("");
    }
  }

  return (
    <div className="vendor-page vendor-services-page">
      <section className="vendor-page-heading">
        <div>
          <span className="vendor-eyebrow">YOUR WEDPLAN PORTFOLIO</span>
          <h1>My Services</h1>
          <p>Manage your listings and keep your wedding services up to date.</p>
        </div>
        <Link className="vendor-button vendor-button-primary" href="/vendor/services/new">
          <Plus aria-hidden="true" size={17} />
          Add New Service
        </Link>
      </section>

      <section aria-label="Service statistics" className="vendor-stat-grid vendor-stat-grid-compact">
        <article className="vendor-stat-card is-ivory">
          <BriefcaseBusiness aria-hidden="true" size={20} />
          <span className="vendor-stat-value">{services.length}</span>
          <span className="vendor-stat-label">Total Services</span>
        </article>
        <article className="vendor-stat-card is-sage">
          <BadgeCheck aria-hidden="true" size={20} />
          <span className="vendor-stat-value">{activeCount}</span>
          <span className="vendor-stat-label">Active Services</span>
        </article>
        <article className="vendor-stat-card is-gold">
          <span aria-hidden="true" className="vendor-stat-letter">P</span>
          <span className="vendor-stat-value">{pendingCount}</span>
          <span className="vendor-stat-label">Pending Approval</span>
        </article>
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

      <section aria-label="Search and filter services" className="vendor-filter-panel">
        <label className="vendor-search-field">
          <Search aria-hidden="true" size={17} />
          <input
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Search by service name"
            type="search"
            value={search}
          />
        </label>
        <label className="vendor-filter-field">
          <span>Category</span>
          <select onChange={(event) => setCategory(event.currentTarget.value)} value={category}>
            <option value="all">All categories</option>
            {categories.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
        <label className="vendor-filter-field">
          <span>Approval status</span>
          <select onChange={(event) => setApproval(event.currentTarget.value)} value={approval}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <label className="vendor-filter-field">
          <span>Availability</span>
          <select
            onChange={(event) => setAvailability(event.currentTarget.value)}
            value={availability}
          >
            <option value="all">All availability</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="hidden">Hidden</option>
          </select>
        </label>
      </section>

      {isLoading ? (
        <div aria-busy="true" className="vendor-list-skeleton" />
      ) : filteredServices.length ? (
        <section aria-label="Vendor service listings" className="vendor-panel">
          <div className="vendor-table-wrap">
            <table className="vendor-table vendor-services-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Category</th>
                  <th>Price (BDT)</th>
                  <th>Location</th>
                  <th>Approval</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.map((service) => (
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
                    <td>{service.location}</td>
                    <td>
                      <span className={`vendor-status is-${service.approvalStatus}`}>
                        {titleCase(service.approvalStatus)}
                      </span>
                    </td>
                    <td>
                      <span className={`vendor-status is-${service.availability}`}>
                        {titleCase(service.availability)}
                      </span>
                    </td>
                    <td>
                      <div className="vendor-row-actions">
                        <button
                          aria-label={`View ${service.name}`}
                          className="vendor-icon-button"
                          onClick={() => setSelected(service)}
                          type="button"
                        >
                          <Eye aria-hidden="true" size={16} />
                        </button>
                        <Link
                          aria-label={`Edit ${service.name}`}
                          className="vendor-icon-button"
                          href={`/vendor/services/${service.id}/edit`}
                        >
                          <span>Edit</span>
                        </Link>
                        <button
                          aria-label={`Delete ${service.name}`}
                          className="vendor-icon-button is-danger"
                          disabled={isDeleting === service.id}
                          onClick={() => deleteService(service)}
                          type="button"
                        >
                          <Trash2 aria-hidden="true" size={16} />
                        </button>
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
          <BriefcaseBusiness aria-hidden="true" size={26} />
          <h2>{services.length ? "No services match these filters" : "Your portfolio starts here"}</h2>
          <p>
            {services.length
              ? "Try another search or category to find your listings."
              : "Add a service to introduce your business to couples planning their wedding."}
          </p>
          {!services.length && (
            <Link className="vendor-button vendor-button-primary" href="/vendor/services/new">
              <Plus aria-hidden="true" size={16} />
              Add New Service
            </Link>
          )}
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
            aria-labelledby="vendor-service-modal-title"
            aria-modal="true"
            className="vendor-modal"
            role="dialog"
          >
            <button
              aria-label="Close service details"
              className="vendor-modal-close"
              onClick={() => setSelected(null)}
              type="button"
            >
              ×
            </button>
            <span
              aria-hidden="true"
              className="vendor-modal-image"
              style={{ backgroundImage: `url("${selected.image}")` }}
            />
            <span className="vendor-eyebrow">{selected.category}</span>
            <h2 id="vendor-service-modal-title">{selected.name}</h2>
            <p>{selected.description}</p>
            <dl className="vendor-detail-list">
              <div><dt>Location</dt><dd>{selected.location}</dd></div>
              <div><dt>Price</dt><dd>BDT {selected.priceBdt.toLocaleString("en-BD")}</dd></div>
              <div><dt>Approval</dt><dd>{titleCase(selected.approvalStatus)}</dd></div>
              <div><dt>Availability</dt><dd>{titleCase(selected.availability)}</dd></div>
            </dl>
            <Link className="vendor-button vendor-button-primary" href={`/vendor/services/${selected.id}/edit`}>
              Edit Service
            </Link>
          </section>
        </div>
      )}
    </div>
  );
}
