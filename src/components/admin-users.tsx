"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CircleSlash2,
  Search,
  ShieldCheck,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import {
  getAdminUserDetails,
  getAdminUsers,
  updateAdminUserStatus,
  type AdminUser,
  type AdminUserDetails,
  type AdminUsersResponse,
} from "@/lib/admin-api";

type RoleFilter = "all" | "customer" | "vendor" | "admin";
type StatusFilter = "all" | "active" | "blocked";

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

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AdminUsers() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<RoleFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminUsersResponse | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [details, setDetails] = useState<AdminUserDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null);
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
    getAdminUsers({ search, role, status, page, limit: PAGE_SIZE })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Registered users could not be loaded.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [page, role, search, status]);

  useEffect(() => {
    if (!details && !statusTarget) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setDetails(null);
      setStatusTarget(null);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [details, statusTarget]);

  async function openDetails(user: AdminUser) {
    setDetailsLoading(true);
    setDetails(null);
    try {
      setDetails(await getAdminUserDetails(user.id));
    } catch (detailsError) {
      setError(
        detailsError instanceof Error
          ? detailsError.message
          : "User details could not be loaded.",
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setRole("all");
    setStatus("all");
    setPage(1);
  }

  async function confirmStatusChange() {
    if (!statusTarget) return;
    setIsUpdating(true);
    setError("");
    setNotice("");
    try {
      await updateAdminUserStatus(statusTarget.id, !statusTarget.isBlocked);
      setNotice(
        statusTarget.isBlocked
          ? `${statusTarget.name} has been unblocked.`
          : `${statusTarget.name} has been blocked.`,
      );
      setStatusTarget(null);
      const result = await getAdminUsers({
        search,
        role,
        status,
        page,
        limit: PAGE_SIZE,
      });
      setData(result);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Account status could not be updated.",
      );
    } finally {
      setIsUpdating(false);
    }
  }

  const statistics = data?.statistics;
  const cards = statistics
    ? [
        {
          label: "Total Users",
          value: statistics.totalUsers,
          description: "Registered platform accounts",
          Icon: UsersRound,
          tone: "ivory",
        },
        {
          label: "Total Vendors",
          value: statistics.totalVendors,
          description: "Wedding professionals",
          Icon: ShieldCheck,
          tone: "sage",
        },
        {
          label: "Total Customers",
          value: statistics.totalCustomers,
          description: "Registered couples",
          Icon: UserRound,
          tone: "beige",
        },
        {
          label: "Blocked Users",
          value: statistics.blockedUsers,
          description: "Accounts with restricted access",
          Icon: CircleSlash2,
          tone: "rose",
        },
      ]
    : [];

  return (
    <div className="admin-users-page">
      <section className="admin-users-heading">
        <div>
          <span className="admin-eyebrow">USER MANAGEMENT</span>
          <h1>Manage Users</h1>
          <p>
            Manage registered customers and wedding professionals across the
            WedPlan platform.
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
          className={`admin-users-notice${error ? " is-error" : ""}`}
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
        <div aria-busy="true" className="admin-users-loading">
          <div className="admin-users-stat-skeleton">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} />
            ))}
          </div>
          <div className="admin-users-table-skeleton" />
        </div>
      ) : (
        <>
          <section aria-label="User statistics" className="admin-users-stat-grid">
            {cards.map(({ label, value, description, Icon, tone }) => (
              <article className={`admin-user-stat-card is-${tone}`} key={label}>
                <span className="admin-user-stat-icon">
                  <Icon aria-hidden="true" size={19} />
                </span>
                <strong>{value.toLocaleString("en-BD")}</strong>
                <span>{label}</span>
                <small>{description}</small>
              </article>
            ))}
          </section>

          <section
            aria-label="Search and filter users"
            className="admin-users-filter"
          >
            <label className="admin-users-search">
              <Search aria-hidden="true" size={16} />
              <span className="sr-only">Search users</span>
              <input
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search name or email..."
                type="search"
                value={searchInput}
              />
            </label>
            <label>
              <span>Role</span>
              <select
                onChange={(event) => {
                  setRole(event.target.value as RoleFilter);
                  setPage(1);
                }}
                value={role}
              >
                <option value="all">All Roles</option>
                <option value="customer">Customer</option>
                <option value="vendor">Vendor</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label>
              <span>Status</span>
              <select
                onChange={(event) => {
                  setStatus(event.target.value as StatusFilter);
                  setPage(1);
                }}
                value={status}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>
            </label>
            <button
              className="admin-users-clear"
              onClick={clearFilters}
              type="button"
            >
              Clear Filters
            </button>
          </section>

          <section className="admin-users-panel">
            <div className="admin-users-panel-heading">
              <div>
                <span className="admin-eyebrow">REGISTERED ACCOUNTS</span>
                <h2>Users</h2>
              </div>
              <span>
                {data.pagination.total.toLocaleString("en-BD")}{" "}
                {data.pagination.total === 1 ? "result" : "results"}
              </span>
            </div>

            {data.users.length ? (
              <div className="admin-users-table-wrap">
                <table className="admin-users-table">
                  <thead>
                    <tr>
                      <th>Profile</th>
                      <th>Full Name</th>
                      <th>Email Address</th>
                      <th>Role</th>
                      <th>Registration Date</th>
                      <th>Account Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.users.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <span
                            aria-label={`${user.name} profile`}
                            className="admin-users-avatar"
                            style={
                              user.image
                                ? { backgroundImage: `url("${user.image}")` }
                                : undefined
                            }
                          >
                            {!user.image && initials(user.name || "User")}
                          </span>
                        </td>
                        <td>
                          <strong>{user.name || "Unnamed user"}</strong>
                        </td>
                        <td>{user.email}</td>
                        <td>
                          <span
                            className={`admin-role-badge is-${user.role}`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td>{formatDate(user.createdAt)}</td>
                        <td>
                          <span
                            className={`admin-user-status${user.isBlocked ? " is-blocked" : " is-active"}`}
                          >
                            <i />
                            {user.isBlocked ? "Blocked" : "Active"}
                          </span>
                        </td>
                        <td>
                          <div className="admin-user-actions">
                            <button
                              className="admin-user-action"
                              onClick={() => openDetails(user)}
                              type="button"
                            >
                              View Details
                            </button>
                            {user.role !== "admin" &&
                              (user.isBlocked ? (
                                <button
                                  className="admin-user-action is-unblock"
                                  onClick={() => setStatusTarget(user)}
                                  type="button"
                                >
                                  Unblock
                                </button>
                              ) : (
                                <button
                                  className="admin-user-action is-block"
                                  onClick={() => setStatusTarget(user)}
                                  type="button"
                                >
                                  Block
                                </button>
                              ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-users-empty">
                <Search aria-hidden="true" size={24} />
                <strong>No users found</strong>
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
              <nav
                aria-label="User pagination"
                className="admin-users-pagination"
              >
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
                    aria-current={
                      pageNumber === data.pagination.page ? "page" : undefined
                    }
                    className={
                      pageNumber === data.pagination.page ? "is-active" : ""
                    }
                    key={pageNumber}
                    onClick={() => setPage(pageNumber)}
                    type="button"
                  >
                    {pageNumber}
                  </button>
                ))}
                <button
                  disabled={
                    data.pagination.page === data.pagination.totalPages
                  }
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
        <div
          aria-label="Loading user details"
          aria-modal="true"
          className="admin-users-modal-backdrop"
          role="dialog"
        >
          <div className="admin-user-details-modal is-loading">
            <div />
            <div />
            <div />
          </div>
        </div>
      )}

      {details && (
        <div
          aria-label="User details"
          aria-modal="true"
          className="admin-users-modal-backdrop"
          role="dialog"
        >
          <div className="admin-user-details-modal">
            <button
              aria-label="Close user details"
              className="admin-users-modal-close"
              onClick={() => setDetails(null)}
              type="button"
            >
              <X size={18} />
            </button>
            <span
              aria-hidden="true"
              className="admin-user-details-avatar"
              style={
                details.image
                  ? { backgroundImage: `url("${details.image}")` }
                  : undefined
              }
            >
              {!details.image && initials(details.name || "User")}
            </span>
            <span className="admin-eyebrow">ACCOUNT DETAILS</span>
            <h2>{details.name || "Unnamed user"}</h2>
            <dl className="admin-user-details-grid">
              <div>
                <dt>Email</dt>
                <dd>{details.email}</dd>
              </div>
              <div>
                <dt>Phone Number</dt>
                <dd>{details.phoneNumber || "Not provided"}</dd>
              </div>
              <div>
                <dt>Account Role</dt>
                <dd className="admin-user-detail-role">{details.role}</dd>
              </div>
              <div>
                <dt>Registration Date</dt>
                <dd>{formatDate(details.createdAt)}</dd>
              </div>
              <div>
                <dt>Account Status</dt>
                <dd>
                  {details.isBlocked ? "Blocked" : "Active"}
                </dd>
              </div>
            </dl>
            {details.vendorProfile && (
              <div className="admin-user-vendor-profile">
                <span className="admin-eyebrow">BUSINESS PROFILE</span>
                <dl>
                  <div>
                    <dt>Business Name</dt>
                    <dd>{details.vendorProfile.businessName || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Category</dt>
                    <dd>{details.vendorProfile.category || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Location</dt>
                    <dd>{details.vendorProfile.location || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Subscription</dt>
                    <dd>{details.vendorProfile.plan}</dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </div>
      )}

      {statusTarget && (
        <div
          aria-label="Confirm account status change"
          aria-modal="true"
          className="admin-users-modal-backdrop"
          role="dialog"
        >
          <div className="admin-user-confirm-modal">
            <span
              className={`admin-user-confirm-icon${statusTarget.isBlocked ? " is-unblock" : ""}`}
            >
              {statusTarget.isBlocked ? (
                <ShieldCheck aria-hidden="true" size={22} />
              ) : (
                <CircleSlash2 aria-hidden="true" size={22} />
              )}
            </span>
            <span className="admin-eyebrow">
              {statusTarget.isBlocked ? "UNBLOCK ACCOUNT" : "BLOCK ACCOUNT"}
            </span>
            <h2>
              {statusTarget.isBlocked ? "Unblock" : "Block"}{" "}
              {statusTarget.name || "this user"}?
            </h2>
            <p>
              {statusTarget.isBlocked
                ? "This account will regain access to its protected platform features."
                : "This user will lose access to protected customer and vendor features on the platform."}
            </p>
            <div className="admin-user-confirm-actions">
              <button
                className="admin-button admin-button-secondary"
                disabled={isUpdating}
                onClick={() => setStatusTarget(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className={`admin-button${statusTarget.isBlocked ? " admin-button-primary" : " admin-button-danger"}`}
                disabled={isUpdating}
                onClick={confirmStatusChange}
                type="button"
              >
                {isUpdating
                  ? "Updating..."
                  : statusTarget.isBlocked
                    ? "Confirm Unblock"
                    : "Confirm Block"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
