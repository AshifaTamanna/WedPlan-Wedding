"use client";

import { useEffect, useState } from "react";
import {
  BadgeDollarSign,
  CheckCircle2,
  CircleSlash2,
  Clock3,
  Search,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getAdminTransactionDetails,
  getAdminTransactions,
  type AdminTransaction,
  type AdminTransactionsResponse,
} from "@/lib/admin-api";

const PAGE_SIZE = 10;

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatBdt(value: number) {
  return `৳ ${value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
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

export function AdminTransactions() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [plan, setPlan] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [revenueRange, setRevenueRange] = useState<"7" | "30" | "180">("30");
  const [data, setData] = useState<AdminTransactionsResponse | null>(null);
  const [error, setError] = useState("");
  const [details, setDetails] = useState<AdminTransaction | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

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
    getAdminTransactions({
      search,
      status: status as "all" | "successful" | "pending" | "cancelled" | "failed" | "expired",
      plan: plan as "all" | "free" | "premium",
      date: dateFilter as "all" | "today" | "7days" | "30days" | "custom",
      startDate,
      endDate,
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
              : "Transactions could not be loaded.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [dateFilter, endDate, page, plan, search, startDate, status]);

  useEffect(() => {
    if (!details) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setDetails(null);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [details]);

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setPlan("all");
    setDateFilter("all");
    setStartDate("");
    setEndDate("");
    setPage(1);
  }

  async function openDetails(transaction: AdminTransaction) {
    setDetailsLoading(true);
    setDetails(null);
    try {
      setDetails(await getAdminTransactionDetails(transaction.id));
    } catch (detailsError) {
      setError(
        detailsError instanceof Error
          ? detailsError.message
          : "Transaction details could not be loaded.",
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  const cards = data
    ? [
        {
          label: "Total Transactions",
          value: data.statistics.totalTransactions,
          formatted: data.statistics.totalTransactions.toLocaleString("en-BD"),
          description: "Recorded payment transactions",
          Icon: BadgeDollarSign,
          tone: "ivory",
        },
        {
          label: "Successful Payments",
          value: data.statistics.successfulPayments,
          formatted: data.statistics.successfulPayments.toLocaleString("en-BD"),
          description: "Verified successful payments",
          Icon: CheckCircle2,
          tone: "sage",
        },
        {
          label: "Pending Payments",
          value: data.statistics.pendingPayments,
          formatted: data.statistics.pendingPayments.toLocaleString("en-BD"),
          description: "Awaiting payment confirmation",
          Icon: Clock3,
          tone: "beige",
        },
        {
          label: "Cancelled Payments",
          value: data.statistics.cancelledPayments,
          formatted: data.statistics.cancelledPayments.toLocaleString("en-BD"),
          description: "Checkout attempts cancelled",
          Icon: CircleSlash2,
          tone: "rose",
        },
        {
          label: "Failed Payments",
          value: data.statistics.failedPayments,
          formatted: data.statistics.failedPayments.toLocaleString("en-BD"),
          description: "Verified Stripe failures",
          Icon: CircleSlash2,
          tone: "rose",
        },
        {
          label: "Expired Payments",
          value: data.statistics.expiredPayments,
          formatted: data.statistics.expiredPayments.toLocaleString("en-BD"),
          description: "Expired Checkout Sessions",
          Icon: Clock3,
          tone: "beige",
        },
        {
          label: "Total Revenue",
          value: data.statistics.totalRevenue,
          formatted: formatBdt(data.statistics.totalRevenue),
          description: "Verified successful revenue",
          Icon: CircleSlash2,
          tone: "rose",
        },
      ]
    : [];

  const statusColors = [
    { name: "Successful", value: 0, color: "#064E42" },
    { name: "Pending", value: 0, color: "#D8B66A" },
    { name: "Cancelled", value: 0, color: "#E9D9C5" },
    { name: "Failed", value: 0, color: "#C58A82" },
    { name: "Expired", value: 0, color: "#9A9A9A" },
  ];
  if (data) {
    for (const item of data.analytics.statusDistribution) {
      const match = statusColors.find((entry) => entry.name === item.name);
      if (match) match.value = item.value;
    }
  }
  const totalStatus = statusColors.reduce((total, item) => total + item.value, 0);

  const revenueData = data
    ? revenueRange === "7"
      ? data.analytics.revenue.last7Days
      : revenueRange === "30"
        ? data.analytics.revenue.last30Days
        : data.analytics.revenue.last6Months
    : [];

  return (
    <div className="admin-transactions-page">
      <section className="admin-transactions-heading">
        <div>
          <span className="admin-eyebrow">FINANCIAL MANAGEMENT</span>
          <h1>Platform Transactions</h1>
          <p>
            Monitor vendor subscription payments and track marketplace revenue.
          </p>
        </div>
        <span className="admin-administrator-badge">
          <CheckCircle2 aria-hidden="true" size={15} />
          Administrator
        </span>
      </section>

      {error && (
        <div aria-live="polite" className="admin-transactions-notice is-error" role="alert">
          <span>{error}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => setError("")}
            type="button"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {!data ? (
        <div aria-busy="true" className="admin-transactions-loading">
          <div className="admin-transactions-stat-skeleton">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} />
            ))}
          </div>
          <div className="admin-transactions-table-skeleton" />
        </div>
      ) : (
        <>
          <section aria-label="Transaction statistics" className="admin-transactions-stat-grid">
            {cards.map(({ label, formatted, description, Icon, tone }) => (
              <article className={`admin-transaction-stat-card is-${tone}`} key={label}>
                <span className="admin-transaction-stat-icon">
                  <Icon aria-hidden="true" size={19} />
                </span>
                <strong>{formatted}</strong>
                <span>{label}</span>
                <small>{description}</small>
              </article>
            ))}
          </section>

          <section
            aria-label="Search and filter transactions"
            className="admin-transactions-filter"
          >
            <label className="admin-transactions-search">
              <Search aria-hidden="true" size={16} />
              <span className="sr-only">Search transactions</span>
              <input
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Transaction ID, vendor, or email..."
                type="search"
                value={searchInput}
              />
            </label>
            <label>
              <span>Status</span>
              <select
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                value={status}
              >
                <option value="all">All Statuses</option>
                <option value="successful">Successful</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
                <option value="failed">Failed</option>
                <option value="expired">Expired</option>
              </select>
            </label>
            <label>
              <span>Plan</span>
              <select
                onChange={(event) => {
                  setPlan(event.target.value);
                  setPage(1);
                }}
                value={plan}
              >
                <option value="all">All Plans</option>
                <option value="free">Free</option>
                <option value="premium">Premium</option>
              </select>
            </label>
            <label>
              <span>Date</span>
              <select
                onChange={(event) => {
                  setDateFilter(event.target.value);
                  setPage(1);
                }}
                value={dateFilter}
              >
                <option value="all">All Dates</option>
                <option value="today">Today</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="custom">Custom Date Range</option>
              </select>
            </label>
            {dateFilter === "custom" && (
              <div className="admin-transactions-date-range">
                <label>
                  <span>From</span>
                  <input
                    onChange={(event) => {
                      setStartDate(event.target.value);
                      setPage(1);
                    }}
                    type="date"
                    value={startDate}
                  />
                </label>
                <label>
                  <span>To</span>
                  <input
                    onChange={(event) => {
                      setEndDate(event.target.value);
                      setPage(1);
                    }}
                    type="date"
                    value={endDate}
                  />
                </label>
              </div>
            )}
            <button
              className="admin-transactions-clear"
              onClick={clearFilters}
              type="button"
            >
              Clear Filters
            </button>
          </section>

          <section className="admin-transactions-panel">
            <div className="admin-transactions-panel-heading">
              <div>
                <span className="admin-eyebrow">PAYMENT RECORDS</span>
                <h2>Transactions</h2>
              </div>
              <span>
                {data.pagination.total.toLocaleString("en-BD")}{" "}
                {data.pagination.total === 1 ? "result" : "results"}
              </span>
            </div>

            {data.transactions.length ? (
              <div className="admin-transactions-table-wrap">
                <table className="admin-transactions-table">
                  <thead>
                    <tr>
                      <th>Transaction ID</th>
                      <th>Vendor Information</th>
                      <th>Plan</th>
                      <th>Amount</th>
                      <th>Payment Status</th>
                      <th>Payment Method</th>
                      <th>Transaction Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.transactions.map((transaction) => (
                      <tr key={transaction.id}>
                        <td>
                          <strong className="admin-transaction-id">
                            {transaction.id}
                          </strong>
                        </td>
                        <td>
                          <div className="admin-transaction-vendor">
                            <span
                              aria-hidden="true"
                              style={
                                transaction.profileImage
                                  ? { backgroundImage: `url("${transaction.profileImage}")` }
                                  : undefined
                              }
                            >
                              {!transaction.profileImage &&
                                initials(transaction.vendorName)}
                            </span>
                            <div>
                              <strong>{transaction.vendorName}</strong>
                              <small>{transaction.vendorEmail || "Email unavailable"}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`admin-plan-badge is-${transaction.plan}`}>
                            {transaction.plan}
                          </span>
                        </td>
                        <td className="admin-transaction-amount">
                          {formatBdt(transaction.amountBdt)}
                        </td>
                        <td>
                          <span className={`admin-payment-status is-${transaction.status}`}>
                            {transaction.status}
                          </span>
                        </td>
                        <td>{transaction.paymentMethod}</td>
                        <td>{formatDate(transaction.createdAt)}</td>
                        <td>
                          <button
                            className="admin-transaction-action"
                            onClick={() => openDetails(transaction)}
                            type="button"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-transactions-empty">
                <BadgeDollarSign aria-hidden="true" size={24} />
                <strong>No transactions found</strong>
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
              <nav aria-label="Transaction pagination" className="admin-transactions-pagination">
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

          <section className="admin-transactions-analytics">
            <article className="admin-transactions-chart-panel">
              <div className="admin-transactions-panel-heading">
                <div>
                  <span className="admin-eyebrow">PAYMENTS</span>
                  <h2>Payment Status Distribution</h2>
                </div>
              </div>
              {totalStatus ? (
                <div className="admin-payment-donut-wrap">
                  <div className="admin-payment-donut">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusColors}
                          dataKey="value"
                          innerRadius="62%"
                          outerRadius="92%"
                          paddingAngle={3}
                          stroke="none"
                        >
                          {statusColors.map((item) => (
                            <Cell fill={item.color} key={item.name} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="admin-payment-donut-center">
                      <strong>{totalStatus}</strong>
                      <span>Total</span>
                    </div>
                  </div>
                  <div className="admin-payment-donut-legend">
                    {statusColors.map((item) => (
                      <div key={item.name}>
                        <span style={{ background: item.color }} />
                        <strong>{item.name}</strong>
                        <b>{item.value}</b>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="admin-transactions-chart-empty">
                  No payment records available.
                </div>
              )}
            </article>

            <article className="admin-transactions-chart-panel">
              <div className="admin-transactions-panel-heading">
                <div>
                  <span className="admin-eyebrow">VERIFIED REVENUE</span>
                  <h2>Revenue Overview</h2>
                </div>
                <select
                  aria-label="Revenue chart range"
                  onChange={(event) =>
                    setRevenueRange(event.target.value as "7" | "30" | "180")
                  }
                  value={revenueRange}
                >
                  <option value="7">Last 7 Days</option>
                  <option value="30">Last 30 Days</option>
                  <option value="180">Last 6 Months</option>
                </select>
              </div>
              {revenueData.length ? (
                <div className="admin-revenue-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={revenueData}
                      margin={{ top: 8, right: 8, bottom: 4, left: -12 }}
                    >
                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#667169", fontSize: 9 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#667169", fontSize: 9 }}
                      />
                      <Tooltip
                        formatter={(value) => [formatBdt(Number(value)), "Revenue"]}
                      />
                      <Bar dataKey="revenue" fill="#064E42" radius={[7, 7, 2, 2]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="admin-transactions-chart-empty">
                  No verified successful revenue.
                </div>
              )}
            </article>
          </section>
        </>
      )}

      {detailsLoading && (
        <div aria-modal="true" className="admin-transactions-modal-backdrop" role="dialog">
          <div className="admin-transaction-details-modal is-loading">
            <div /><div /><div />
          </div>
        </div>
      )}

      {details && (
        <div
          aria-label="Transaction details"
          aria-modal="true"
          className="admin-transactions-modal-backdrop"
          role="dialog"
        >
          <div className="admin-transaction-details-modal">
            <button
              aria-label="Close transaction details"
              className="admin-transactions-modal-close"
              onClick={() => setDetails(null)}
              type="button"
            >
              <X size={18} />
            </button>
            <span className="admin-eyebrow">PAYMENT RECORD</span>
            <h2>Transaction Details</h2>
            <dl className="admin-transaction-details-grid">
              <div><dt>Transaction ID</dt><dd>{details.id}</dd></div>
              <div><dt>Vendor Name</dt><dd>{details.vendorName}</dd></div>
              <div><dt>Vendor Email</dt><dd>{details.vendorEmail || "Not provided"}</dd></div>
              <div><dt>Subscription Plan</dt><dd>{details.plan}</dd></div>
              <div><dt>Payment Amount</dt><dd>{formatBdt(details.amountBdt)}</dd></div>
              <div><dt>Payment Status</dt><dd>{details.status}</dd></div>
              <div><dt>Payment Method</dt><dd>{details.paymentMethod}</dd></div>
              <div><dt>Gateway Reference</dt><dd>{details.gatewayReference || "Not recorded"}</dd></div>
              <div><dt>Transaction Date</dt><dd>{formatDate(details.createdAt)}</dd></div>
              <div><dt>Completion Date</dt><dd>{formatDate(details.completedAt)}</dd></div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
