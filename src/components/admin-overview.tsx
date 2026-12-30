"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  PackageCheck,
  ReceiptText,
  Store,
  UserRound,
  UsersRound,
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
  getAdminDashboard,
  type AdminDashboard,
  type AdminService,
} from "@/lib/admin-api";

const serviceCategories = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
] as const;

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

function formatCurrency(value: number) {
  return `BDT ${value.toLocaleString("en-BD")}`;
}

function percentage(count: number, total: number) {
  if (!total) return 0;
  return Math.round((count / total) * 100);
}

export function AdminOverview() {
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [error, setError] = useState("");
  const [selectedService, setSelectedService] =
    useState<AdminService | null>(null);

  useEffect(() => {
    let active = true;
    getAdminDashboard()
      .then((dashboard) => {
        if (active) setData(dashboard);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "The platform overview could not be loaded.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedService) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedService(null);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [selectedService]);

  if (error) {
    return (
      <section className="admin-overview-error" role="alert">
        <div>
          <ReceiptText aria-hidden="true" size={24} />
          <span className="admin-eyebrow">PLATFORM OVERVIEW</span>
        </div>
        <h1>We couldn&apos;t load the overview</h1>
        <p>{error}</p>
        <button
          className="admin-button admin-button-primary"
          onClick={() => window.location.reload()}
          type="button"
        >
          Try Again
        </button>
      </section>
    );
  }

  if (!data) {
    return (
      <div aria-busy="true" className="admin-overview-loading">
        <div className="admin-overview-heading-skeleton" />
        <div className="admin-stat-grid admin-stat-grid-skeleton">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} />
          ))}
        </div>
        <div className="admin-analytics-grid-skeleton">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} />
          ))}
        </div>
      </div>
    );
  }

  const statistics = [
    {
      label: "Total Registered Users",
      value: data.statistics.totalUsers,
      Icon: UsersRound,
      tone: "ivory",
    },
    {
      label: "Total Vendors",
      value: data.statistics.totalVendors,
      Icon: Store,
      tone: "sage",
    },
    {
      label: "Total Customers",
      value: data.statistics.totalCustomers,
      Icon: UserRound,
      tone: "rose",
    },
    {
      label: "Total Services",
      value: data.statistics.totalServices,
      Icon: PackageCheck,
      tone: "beige",
    },
    {
      label: "Pending Services",
      value: data.statistics.pendingServices,
      Icon: CalendarClock,
      tone: "gold",
    },
    {
      label: "Total Transactions",
      value: data.statistics.totalTransactions,
      Icon: CreditCard,
      tone: "sage",
    },
  ] as const;

  const totalCategoryServices = serviceCategories.reduce(
    (total, category) =>
      total + (data.analytics.servicesByCategory[category] ?? 0),
    0,
  );
  const categoryData = serviceCategories.map((category) => {
    const count = data.analytics.servicesByCategory[category] ?? 0;
    return {
      category,
      count,
      percent: percentage(count, totalCategoryServices),
    };
  });

  const customerCount = data.analytics.userDistribution.customers;
  const vendorCount = data.analytics.userDistribution.vendors;
  const totalPeople = customerCount + vendorCount;
  const userDistribution = [
    { name: "Customers", value: customerCount, color: "#064E42" },
    { name: "Vendors", value: vendorCount, color: "#D8B66A" },
  ];

  const transactionValues = [
    {
      name: "Successful",
      count: data.analytics.transactions.successful,
      fill: "#064E42",
    },
    {
      name: "Pending",
      count: data.analytics.transactions.pending,
      fill: "#D8B66A",
    },
    {
      name: "Failed",
      count: data.analytics.transactions.failed,
      fill: "#C58A82",
    },
  ];

  return (
    <div className="admin-overview-page">
      <section className="admin-overview-heading">
        <div>
          <span className="admin-eyebrow">WEDPLAN CONTROL CENTER</span>
          <h1>Platform Overview</h1>
          <p>
            Monitor platform activity, manage wedding professionals, and
            oversee marketplace operations.
          </p>
        </div>
        <span className="admin-administrator-badge">
          <CheckCircle2 aria-hidden="true" size={15} />
          Administrator
        </span>
      </section>

      <section aria-label="Platform statistics" className="admin-stat-grid">
        {statistics.map(({ label, value, Icon, tone }) => (
          <article className={`admin-stat-card is-${tone}`} key={label}>
            <div className="admin-stat-card-top">
              <span className="admin-stat-icon">
                <Icon aria-hidden="true" size={19} />
              </span>
            </div>
            <strong>{value.toLocaleString("en-BD")}</strong>
            <span>{label}</span>
          </article>
        ))}
      </section>

      <section
        aria-label="Platform analytics"
        className="admin-overview-analytics-grid"
      >
        <article className="admin-overview-panel admin-category-panel">
          <div className="admin-overview-panel-heading">
            <div>
              <span className="admin-eyebrow">MARKETPLACE</span>
              <h2>Services by Category</h2>
            </div>
            <span>{totalCategoryServices} services</span>
          </div>
          {totalCategoryServices ? (
            <div className="admin-category-bars">
              {categoryData.map((item) => (
                <div className="admin-category-row" key={item.category}>
                  <div>
                    <span>{item.category}</span>
                    <strong>
                      {item.count} <small>{item.percent}%</small>
                    </strong>
                  </div>
                  <div className="admin-category-track">
                    <span
                      style={{
                        width: `${item.percent}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-chart-empty">
              <PackageCheck aria-hidden="true" size={22} />
              <p>No service categories have been created yet.</p>
            </div>
          )}
        </article>

        <article className="admin-overview-panel admin-user-panel">
          <div className="admin-overview-panel-heading">
            <div>
              <span className="admin-eyebrow">COMMUNITY</span>
              <h2>User Distribution</h2>
            </div>
          </div>
          {totalPeople ? (
            <>
              <div className="admin-donut-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={userDistribution}
                      dataKey="value"
                      innerRadius="62%"
                      outerRadius="92%"
                      paddingAngle={3}
                      stroke="none"
                    >
                      {userDistribution.map((item) => (
                        <Cell fill={item.color} key={item.name} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [
                        Number(value).toLocaleString("en-BD"),
                        "Users",
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="admin-donut-center">
                  <strong>{totalPeople.toLocaleString("en-BD")}</strong>
                  <span>Total Users</span>
                </div>
              </div>
              <div className="admin-donut-legend">
                {userDistribution.map((item) => (
                  <div key={item.name}>
                    <span
                      className="admin-legend-dot"
                      style={{ background: item.color }}
                    />
                    <span>{item.name}</span>
                    <strong>
                      {item.value.toLocaleString("en-BD")}
                      <small>
                        {percentage(item.value, totalPeople)}%
                      </small>
                    </strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="admin-chart-empty">
              <UsersRound aria-hidden="true" size={22} />
              <p>No registered users yet.</p>
            </div>
          )}
        </article>

        <article className="admin-overview-panel admin-transaction-panel">
          <div className="admin-overview-panel-heading">
            <div>
              <span className="admin-eyebrow">PAYMENTS</span>
              <h2>Transaction Overview</h2>
            </div>
          </div>
          <div className="admin-transaction-volume">
            <span>Total transaction volume</span>
            <strong>
              {formatCurrency(data.analytics.transactions.volume)}
            </strong>
          </div>
          {data.statistics.totalTransactions ? (
            <div className="admin-transaction-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={transactionValues}
                  margin={{ top: 8, right: 8, bottom: 4, left: -22 }}
                >
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#667169", fontSize: 10 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#667169", fontSize: 10 }}
                  />
                  <Tooltip
                    formatter={(value) => [
                      Number(value).toLocaleString("en-BD"),
                      "Transactions",
                    ]}
                  />
                  <Bar dataKey="count" radius={[7, 7, 2, 2]}>
                    {transactionValues.map((item) => (
                      <Cell fill={item.fill} key={item.name} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="admin-chart-empty">
              <ReceiptText aria-hidden="true" size={22} />
              <p>No transaction activity yet.</p>
            </div>
          )}
        </article>
      </section>

      <section className="admin-overview-panel admin-pending-panel">
        <div className="admin-overview-panel-heading">
          <div>
            <span className="admin-eyebrow">QUALITY REVIEW</span>
            <h2>Pending Service Approvals</h2>
          </div>
          <Link href="/admin/services">Review All</Link>
        </div>
        {data.pendingServiceApprovals.length ? (
          <div className="admin-overview-table-wrap">
            <table className="admin-overview-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Vendor</th>
                  <th>Category</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.pendingServiceApprovals.map((service) => (
                  <tr key={service.id}>
                    <td>
                      <div className="admin-pending-service">
                        <span
                          aria-hidden="true"
                          style={
                            service.image
                              ? { backgroundImage: `url("${service.image}")` }
                              : undefined
                          }
                        >
                          {!service.image && <PackageCheck size={15} />}
                        </span>
                        <strong>{service.name}</strong>
                      </div>
                    </td>
                    <td>{service.vendor}</td>
                    <td>{service.category}</td>
                    <td>{formatDate(service.createdAt)}</td>
                    <td>
                      <button
                        className="admin-review-button"
                        onClick={() => setSelectedService(service)}
                        type="button"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty-state">
            <ClipboardCheck aria-hidden="true" size={24} />
            <strong>No pending approvals</strong>
            <p>All submitted services have been reviewed.</p>
          </div>
        )}
      </section>

      <section className="admin-overview-panel admin-activity-panel">
        <div className="admin-overview-panel-heading">
          <div>
            <span className="admin-eyebrow">LATEST EVENTS</span>
            <h2>Recent Platform Activity</h2>
          </div>
        </div>
        {data.recentActivity.length ? (
          <div className="admin-activity-list">
            {data.recentActivity.map((activity) => (
              <article key={activity.id}>
                <span
                  className={`admin-activity-icon is-${activity.type}`}
                  aria-hidden="true"
                >
                  {activity.type === "transaction" ? (
                    <CreditCard size={17} />
                  ) : activity.type === "service" ? (
                    <PackageCheck size={17} />
                  ) : (
                    <UserRound size={17} />
                  )}
                </span>
                <div>
                  <strong>{activity.title}</strong>
                  <p>{activity.description}</p>
                </div>
                <time dateTime={activity.createdAt ?? undefined}>
                  {formatDate(activity.createdAt)}
                </time>
              </article>
            ))}
          </div>
        ) : (
          <div className="admin-empty-state">
            <CalendarClock aria-hidden="true" size={24} />
            <strong>No recent activity</strong>
            <p>New platform events will appear here.</p>
          </div>
        )}
      </section>

      {selectedService && (
        <div
          aria-label="Service details"
          aria-modal="true"
          className="admin-service-modal-backdrop"
          role="dialog"
        >
          <div className="admin-service-modal">
            <button
              aria-label="Close service details"
              className="admin-service-modal-close"
              onClick={() => setSelectedService(null)}
              type="button"
            >
              <X size={18} />
            </button>
            {selectedService.image && (
              <div
                className="admin-service-modal-image"
                style={{
                  backgroundImage: `url("${selectedService.image}")`,
                }}
              />
            )}
            <span className="admin-eyebrow">PENDING SERVICE</span>
            <h2>{selectedService.name}</h2>
            <dl>
              <div>
                <dt>Vendor</dt>
                <dd>{selectedService.vendor}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{selectedService.category}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{selectedService.location || "Not provided"}</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>{selectedService.price || "Not provided"}</dd>
              </div>
              <div>
                <dt>Submitted</dt>
                <dd>{formatDate(selectedService.createdAt)}</dd>
              </div>
            </dl>
            <Link
              className="admin-button admin-button-primary"
              href="/admin/services"
              onClick={() => setSelectedService(null)}
            >
              Open Manage Services
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
