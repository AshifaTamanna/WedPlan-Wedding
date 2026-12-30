"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CircleSlash2,
  ImageIcon,
  PackageCheck,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteAdminService,
  getAdminServiceDetails,
  getAdminServices,
  updateAdminServiceAvailability,
  updateAdminServiceStatus,
  type AdminService,
  type AdminServiceDetails,
  type AdminServicesResponse,
} from "@/lib/admin-api";

const categories = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
] as const;

const PAGE_SIZE = 10;

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type ReviewAction =
  | { type: "approve"; service: AdminService }
  | { type: "reject"; service: AdminService }
  | { type: "delete"; service: AdminService }
  | null;

export function AdminServices() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [approvalStatus, setApprovalStatus] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminServicesResponse | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [details, setDetails] = useState<AdminServiceDetails | null>(null);
  const [previewImage, setPreviewImage] = useState("");
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [reviewAction, setReviewAction] = useState<ReviewAction>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setError("");
    getAdminServices({
      search,
      category,
      approvalStatus: approvalStatus as "all" | "pending" | "approved" | "rejected",
      availability: availability as "all" | "active" | "paused" | "hidden",
      page,
      limit: PAGE_SIZE,
    })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Services could not be loaded.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [approvalStatus, availability, category, page, search]);

  useEffect(() => {
    if (!details && !reviewAction) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setDetails(null);
      setPreviewImage("");
      setReviewAction(null);
      setRejectionReason("");
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [details, reviewAction]);

  async function refresh() {
    const result = await getAdminServices({
      search,
      category,
      approvalStatus: approvalStatus as "all" | "pending" | "approved" | "rejected",
      availability: availability as "all" | "active" | "paused" | "hidden",
      page,
      limit: PAGE_SIZE,
    });
    setData(result);
  }

  async function openDetails(service: AdminService) {
    setDetailsLoading(true);
    setDetails(null);
    setPreviewImage("");
    try {
      const nextDetails = await getAdminServiceDetails(service.id);
      setDetails(nextDetails);
      setPreviewImage(nextDetails.image);
    } catch (detailsError) {
      setError(
        detailsError instanceof Error
          ? detailsError.message
          : "Service details could not be loaded.",
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setCategory("all");
    setApprovalStatus("all");
    setAvailability("all");
    setPage(1);
  }

  async function confirmReviewAction() {
    if (!reviewAction) return;
    setIsUpdating(true);
    setError("");
    setNotice("");
    try {
      if (reviewAction.type === "approve") {
        await updateAdminServiceStatus(reviewAction.service.id, "approved");
        setNotice(`${reviewAction.service.name} has been approved.`);
      } else if (reviewAction.type === "reject") {
        if (!rejectionReason.trim()) {
          setError("A rejection reason is required.");
          return;
        }
        await updateAdminServiceStatus(
          reviewAction.service.id,
          "rejected",
          rejectionReason,
        );
        setNotice(`${reviewAction.service.name} has been rejected.`);
      } else {
        await deleteAdminService(reviewAction.service.id);
        setNotice(`${reviewAction.service.name} has been permanently deleted.`);
      }
      setReviewAction(null);
      setRejectionReason("");
      await refresh();
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "The service could not be updated.",
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function changeAvailability(
    service: AdminService,
    nextAvailability: "active" | "paused" | "hidden",
  ) {
    setIsUpdating(true);
    setError("");
    setNotice("");
    try {
      await updateAdminServiceAvailability(service.id, nextAvailability);
      setNotice(`${service.name} is now ${nextAvailability}.`);
      await refresh();
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Availability could not be updated.",
      );
    } finally {
      setIsUpdating(false);
    }
  }

  const statistics = data?.statistics;
  const cards = statistics
    ? [
        {
          label: "Total Services",
          value: statistics.totalServices,
          description: "Submitted marketplace services",
          Icon: PackageCheck,
          tone: "ivory",
        },
        {
          label: "Pending Approval",
          value: statistics.pendingApproval,
          description: "Awaiting quality review",
          Icon: ShieldCheck,
          tone: "beige",
        },
        {
          label: "Approved Services",
          value: statistics.approvedServices,
          description: "Approved for the marketplace",
          Icon: CheckCircle2,
          tone: "sage",
        },
        {
          label: "Rejected Services",
          value: statistics.rejectedServices,
          description: "Removed from consideration",
          Icon: CircleSlash2,
          tone: "rose",
        },
      ]
    : [];

  return (
    <div className="admin-services-page">
      <section className="admin-services-heading">
        <div>
          <span className="admin-eyebrow">SERVICE MANAGEMENT</span>
          <h1>Manage Wedding Services</h1>
          <p>
            Review vendor submissions, approve quality services, and maintain
            marketplace standards.
          </p>
        </div>
        <span className="admin-administrator-badge">
          <CheckCircle2 aria-hidden="true" size={15} />
          Administrator
        </span>
      </section>

      {(notice || error) && (
        <div
          aria-live="polite"
          className={`admin-services-notice${error ? " is-error" : ""}`}
          role={error ? "alert" : "status"}
        >
          <span>{error || notice}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => {
              setError("");
              setNotice("");
            }}
            type="button"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {!data ? (
        <div aria-busy="true" className="admin-services-loading">
          <div className="admin-services-stat-skeleton">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} />
            ))}
          </div>
          <div className="admin-services-table-skeleton" />
        </div>
      ) : (
        <>
          <section aria-label="Service statistics" className="admin-services-stat-grid">
            {cards.map(({ label, value, description, Icon, tone }) => (
              <article className={`admin-service-stat-card is-${tone}`} key={label}>
                <span className="admin-service-stat-icon">
                  <Icon aria-hidden="true" size={19} />
                </span>
                <strong>{value.toLocaleString("en-BD")}</strong>
                <span>{label}</span>
                <small>{description}</small>
              </article>
            ))}
          </section>

          <section
            aria-label="Search and filter services"
            className="admin-services-filter"
          >
            <label className="admin-services-search">
              <Search aria-hidden="true" size={16} />
              <span className="sr-only">Search services</span>
              <input
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search service or vendor..."
                type="search"
                value={searchInput}
              />
            </label>
            <label>
              <span>Category</span>
              <select
                onChange={(event) => {
                  setCategory(event.target.value);
                  setPage(1);
                }}
                value={category}
              >
                <option value="all">All Categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Approval</span>
              <select
                onChange={(event) => {
                  setApprovalStatus(event.target.value);
                  setPage(1);
                }}
                value={approvalStatus}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </label>
            <label>
              <span>Availability</span>
              <select
                onChange={(event) => {
                  setAvailability(event.target.value);
                  setPage(1);
                }}
                value={availability}
              >
                <option value="all">All Availability</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="hidden">Hidden</option>
              </select>
            </label>
            <button
              className="admin-services-clear"
              onClick={clearFilters}
              type="button"
            >
              Clear Filters
            </button>
          </section>

          <section className="admin-services-panel">
            <div className="admin-services-panel-heading">
              <div>
                <span className="admin-eyebrow">SUBMITTED SERVICES</span>
                <h2>Services</h2>
              </div>
              <span>
                {data.pagination.total.toLocaleString("en-BD")}{" "}
                {data.pagination.total === 1 ? "result" : "results"}
              </span>
            </div>

            {data.services.length ? (
              <div className="admin-services-table-wrap">
                <table className="admin-services-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Vendor</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Location</th>
                      <th>Approval</th>
                      <th>Availability</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.services.map((service) => (
                      <tr key={service.id}>
                        <td>
                          <div className="admin-service-main-cell">
                            <span
                              aria-label={`${service.name} image`}
                              style={
                                service.image
                                  ? { backgroundImage: `url("${service.image}")` }
                                  : undefined
                              }
                            >
                              {!service.image && <ImageIcon size={15} />}
                            </span>
                            <strong>{service.name}</strong>
                          </div>
                        </td>
                        <td>{service.vendor}</td>
                        <td>{service.category}</td>
                        <td>{service.price || `BDT ${service.priceBdt.toLocaleString("en-BD")}`}</td>
                        <td>{service.location}</td>
                        <td>
                          <span className={`admin-service-status is-${service.approvalStatus}`}>
                            {service.approvalStatus}
                          </span>
                        </td>
                        <td>
                          <span className={`admin-service-status is-${service.availability}`}>
                            {service.availability}
                          </span>
                        </td>
                        <td>
                          <div className="admin-service-actions">
                            <button
                              className="admin-service-action"
                              onClick={() => openDetails(service)}
                              type="button"
                            >
                              Review
                            </button>
                            {service.approvalStatus === "pending" && (
                              <>
                                <button
                                  className="admin-service-action is-approve"
                                  onClick={() =>
                                    setReviewAction({ type: "approve", service })
                                  }
                                  type="button"
                                >
                                  Approve
                                </button>
                                <button
                                  className="admin-service-action is-reject"
                                  onClick={() => {
                                    setRejectionReason("");
                                    setReviewAction({ type: "reject", service });
                                  }}
                                  type="button"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {service.approvalStatus === "approved" && (
                              <>
                                {service.availability !== "active" && (
                                  <button
                                    disabled={isUpdating}
                                    className="admin-service-action is-approve"
                                    onClick={() => changeAvailability(service, "active")}
                                    type="button"
                                  >
                                    Activate
                                  </button>
                                )}
                                {service.availability === "active" && (
                                  <button
                                    disabled={isUpdating}
                                    className="admin-service-action"
                                    onClick={() => changeAvailability(service, "paused")}
                                    type="button"
                                  >
                                    Pause
                                  </button>
                                )}
                                {service.availability !== "hidden" && (
                                  <button
                                    disabled={isUpdating}
                                    className="admin-service-action"
                                    onClick={() => changeAvailability(service, "hidden")}
                                    type="button"
                                  >
                                    Hide
                                  </button>
                                )}
                              </>
                            )}
                            <button
                              aria-label={`Delete ${service.name}`}
                              className="admin-service-action is-delete"
                              onClick={() =>
                                setReviewAction({ type: "delete", service })
                              }
                              type="button"
                            >
                              <Trash2 aria-hidden="true" size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-services-empty">
                <PackageCheck aria-hidden="true" size={24} />
                <strong>No services found</strong>
                <p>Try changing your search or filters.</p>
                <button
                  className="admin-button admin-button-secondary"
                  onClick={clearFilters}
                  type="button"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {data.pagination.totalPages > 1 && (
              <nav aria-label="Service pagination" className="admin-services-pagination">
                <button
                  disabled={data.pagination.page === 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  type="button"
                >
                  Previous
                </button>
                {Array.from(
                  { length: data.pagination.totalPages },
                  (_, index) => index + 1,
                ).map((pageNumber) => (
                  <button
                    aria-current={pageNumber === data.pagination.page ? "page" : undefined}
                    className={pageNumber === data.pagination.page ? "is-active" : ""}
                    key={pageNumber}
                    onClick={() => setPage(pageNumber)}
                    type="button"
                  >
                    {pageNumber}
                  </button>
                ))}
                <button
                  disabled={data.pagination.page === data.pagination.totalPages}
                  onClick={() =>
                    setPage((current) =>
                      Math.min(data.pagination.totalPages, current + 1),
                    )
                  }
                  type="button"
                >
                  Next
                </button>
              </nav>
            )}
          </section>
        </>
      )}

      {detailsLoading && (
        <div aria-modal="true" className="admin-services-modal-backdrop" role="dialog">
          <div className="admin-service-details-modal is-loading">
            <div /><div /><div />
          </div>
        </div>
      )}

      {details && (
        <div
          aria-label="Service details"
          aria-modal="true"
          className="admin-services-modal-backdrop"
          role="dialog"
        >
          <div className="admin-service-details-modal">
            <button
              aria-label="Close service details"
              className="admin-services-modal-close"
              onClick={() => {
                setDetails(null);
                setPreviewImage("");
              }}
              type="button"
            >
              <X size={18} />
            </button>
            <div className="admin-service-gallery">
              {previewImage ? (
                <img alt={details.name} src={previewImage} />
              ) : (
                <div className="admin-service-gallery-empty">
                  <ImageIcon aria-hidden="true" size={28} />
                </div>
              )}
            </div>
            {(details.image || details.gallery?.length) && (
              <div className="admin-service-gallery-thumbnails">
                {[details.image, ...(details.gallery ?? [])]
                  .filter((image, index, images) => image && images.indexOf(image) === index)
                  .map((image) => (
                    <button
                      aria-label="Preview service image"
                      className={previewImage === image ? "is-active" : ""}
                      key={image}
                      onClick={() => setPreviewImage(image)}
                      type="button"
                    >
                      <img alt="" src={image} />
                    </button>
                  ))}
              </div>
            )}
            <span className="admin-eyebrow">SERVICE REVIEW</span>
            <h2>{details.name}</h2>
            <dl className="admin-service-details-grid">
              <div><dt>Vendor</dt><dd>{details.vendor}</dd></div>
              <div><dt>Vendor Email</dt><dd>{details.vendorEmail || "Not provided"}</dd></div>
              <div><dt>Category</dt><dd>{details.category}</dd></div>
              <div><dt>Price</dt><dd>{details.price}</dd></div>
              <div><dt>Location</dt><dd>{details.location}</dd></div>
              <div><dt>Submitted</dt><dd>{formatDate(details.createdAt)}</dd></div>
              <div><dt>Approval</dt><dd>{details.approvalStatus}</dd></div>
              <div><dt>Availability</dt><dd>{details.availability}</dd></div>
            </dl>
            {details.description && (
              <div className="admin-service-description">
                <span className="admin-eyebrow">DESCRIPTION</span>
                <p>{details.description}</p>
              </div>
            )}
            {details.rejectionReason && (
              <div className="admin-service-rejection">
                <span className="admin-eyebrow">REJECTION REASON</span>
                <p>{details.rejectionReason}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {reviewAction && (
        <div
          aria-label="Confirm service action"
          aria-modal="true"
          className="admin-services-modal-backdrop"
          role="dialog"
        >
          <div className="admin-service-confirm-modal">
            <span
              className={`admin-service-confirm-icon is-${reviewAction.type}`}
            >
              {reviewAction.type === "approve" ? (
                <CheckCircle2 aria-hidden="true" size={22} />
              ) : reviewAction.type === "delete" ? (
                <Trash2 aria-hidden="true" size={22} />
              ) : (
                <CircleSlash2 aria-hidden="true" size={22} />
              )}
            </span>
            <span className="admin-eyebrow">
              {reviewAction.type === "approve"
                ? "APPROVE SERVICE"
                : reviewAction.type === "reject"
                  ? "REJECT SERVICE"
                  : "DELETE SERVICE"}
            </span>
            <h2>{reviewAction.service.name}</h2>
            <p>
              Vendor: <strong>{reviewAction.service.vendor}</strong>
            </p>
            {reviewAction.type === "approve" && (
              <p>
                Approving this service will preserve its current availability
                setting. It will be public only when availability is Active.
              </p>
            )}
            {reviewAction.type === "reject" && (
              <label className="admin-rejection-reason">
                <span>Rejection reason</span>
                <textarea
                  maxLength={1000}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Explain why this service was rejected..."
                  required
                  value={rejectionReason}
                />
              </label>
            )}
            {reviewAction.type === "delete" && (
              <p>
                This permanently removes the service. Related booking records
                and transaction history are preserved.
              </p>
            )}
            <div className="admin-service-confirm-actions">
              <button
                className="admin-button admin-button-secondary"
                disabled={isUpdating}
                onClick={() => {
                  setReviewAction(null);
                  setRejectionReason("");
                }}
                type="button"
              >
                Cancel
              </button>
              <button
                className={`admin-button${reviewAction.type === "approve" ? " admin-button-primary" : " admin-button-danger"}`}
                disabled={isUpdating || (reviewAction.type === "reject" && !rejectionReason.trim())}
                onClick={confirmReviewAction}
                type="button"
              >
                {isUpdating
                  ? "Updating..."
                  : reviewAction.type === "approve"
                    ? "Confirm Approval"
                    : reviewAction.type === "reject"
                      ? "Confirm Rejection"
                      : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
