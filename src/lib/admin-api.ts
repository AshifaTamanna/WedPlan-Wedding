import { API_BASE_URL, apiRequest } from "@/lib/api";

export type AdminDashboard = {
  statistics: {
    totalUsers: number;
    totalVendors: number;
    totalCustomers: number;
    totalServices: number;
    pendingServices: number;
    totalTransactions: number;
  };
  analytics: {
    servicesByCategory: Record<string, number>;
    userDistribution: { customers: number; vendors: number };
    transactions: {
      volume: number;
      successful: number;
      pending: number;
      failed: number;
      revenue: number;
    };
  };
  pendingServiceApprovals: AdminService[];
  recentActivity: AdminActivity[];
};

export type AdminActivity = {
  id: string;
  type: "user" | "service" | "transaction";
  title: string;
  description: string;
  createdAt: string | null;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "customer" | "vendor" | "admin";
  isBlocked: boolean;
  createdAt: string | null;
};

export type AdminUserDetails = AdminUser & {
  phoneNumber: string;
  vendorProfile: {
    ownerName: string;
    businessName: string;
    category: string;
    location: string;
    phoneNumber: string;
    plan: "free" | "premium";
  } | null;
};

export type AdminUserFilters = {
  search?: string;
  role?: "all" | "customer" | "vendor" | "admin";
  status?: "all" | "active" | "blocked";
  page?: number;
  limit?: number;
};

export type AdminUsersResponse = {
  users: AdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  statistics: {
    totalUsers: number;
    totalVendors: number;
    totalCustomers: number;
    blockedUsers: number;
  };
};

export type AdminService = {
  id: string;
  vendorId: string;
  vendor: string;
  name: string;
  category: string;
  location: string;
  price: string;
  priceBdt: number;
  image: string;
  approvalStatus: "pending" | "approved" | "rejected";
  availability: "active" | "paused" | "hidden";
  createdAt: string | null;
  description?: string;
  gallery?: string[];
};

export type AdminServiceDetails = AdminService & {
  vendorEmail: string;
  rejectionReason: string;
};

export type AdminServiceFilters = {
  search?: string;
  category?: string;
  approvalStatus?: "all" | "pending" | "approved" | "rejected";
  availability?: "all" | "active" | "paused" | "hidden";
  page?: number;
  limit?: number;
};

export type AdminServicesResponse = {
  services: AdminService[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  statistics: {
    totalServices: number;
    pendingApproval: number;
    approvedServices: number;
    rejectedServices: number;
  };
};

export type AdminTransaction = {
  id: string;
  vendorId: string | null;
  vendorName: string;
  vendorEmail: string;
  profileImage: string | null;
  plan: string;
  amountBdt: number;
  status: "successful" | "pending" | "cancelled" | "failed" | "expired";
  paymentMethod: string;
  gatewayReference: string;
  completedAt: string | null;
  createdAt: string | null;
};

export type AdminTransactionFilters = {
  search?: string;
  status?: "all" | "successful" | "pending" | "cancelled" | "failed" | "expired";
  plan?: "all" | "free" | "premium";
  date?: "all" | "today" | "7days" | "30days" | "custom";
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
};

export type AdminTransactionsResponse = {
  transactions: AdminTransaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  statistics: {
    totalTransactions: number;
    successfulPayments: number;
    pendingPayments: number;
    cancelledPayments: number;
    failedPayments: number;
    expiredPayments: number;
    totalRevenue: number;
  };
  analytics: {
    statusDistribution: Array<{
      name: "Successful" | "Pending" | "Cancelled" | "Failed" | "Expired";
      value: number;
    }>;
    revenue: {
      last7Days: Array<{ label: string; revenue: number }>;
      last30Days: Array<{ label: string; revenue: number }>;
      last6Months: Array<{ label: string; revenue: number }>;
    };
  };
};

export type AdminProfile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phoneNumber: string;
  role: "admin";
  createdAt: string | null;
};

export const getAdminDashboard = () => apiRequest<AdminDashboard>("/api/admin/dashboard");
export const getAdminUsers = (filters: AdminUserFilters = {}) => {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.role) params.set("role", filters.role);
  if (filters.status) params.set("status", filters.status);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  const query = params.toString();
  return apiRequest<AdminUsersResponse>(
    `/api/admin/users${query ? `?${query}` : ""}`,
  );
};
export const getAdminUserDetails = (userId: string) =>
  apiRequest<AdminUserDetails>(`/api/admin/users/${encodeURIComponent(userId)}`);
export const updateAdminUserStatus = (userId: string, isBlocked: boolean) =>
  apiRequest<{ id: string; isBlocked: boolean }>(
    `/api/admin/users/${encodeURIComponent(userId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ isBlocked }),
    },
  );
export const getAdminServices = (filters: AdminServiceFilters = {}) => {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.category) params.set("category", filters.category);
  if (filters.approvalStatus) params.set("approvalStatus", filters.approvalStatus);
  if (filters.availability) params.set("availability", filters.availability);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  const query = params.toString();
  return apiRequest<AdminServicesResponse>(
    `/api/admin/services${query ? `?${query}` : ""}`,
  );
};
export const getAdminServiceDetails = (serviceId: string) =>
  apiRequest<AdminServiceDetails>(
    `/api/admin/services/${encodeURIComponent(serviceId)}`,
  );
export async function updateAdminServiceStatus(
  serviceId: string,
  approvalStatus: "approved" | "rejected",
  rejectionReason?: string,
) {
  return apiRequest<AdminServiceDetails>(
    `/api/admin/services/${encodeURIComponent(serviceId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ approvalStatus, rejectionReason }),
    },
  );
}
export async function updateAdminServiceAvailability(
  serviceId: string,
  availability: "active" | "paused" | "hidden",
) {
  return apiRequest<AdminServiceDetails>(
    `/api/admin/services/${encodeURIComponent(serviceId)}/availability`,
    {
      method: "PATCH",
      body: JSON.stringify({ availability }),
    },
  );
}
export async function deleteAdminService(serviceId: string) {
  return apiRequest<void>(
    `/api/admin/services/${encodeURIComponent(serviceId)}`,
    { method: "DELETE" },
  );
}
export const getAdminTransactions = (
  filters: AdminTransactionFilters = {},
) => {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status) params.set("status", filters.status);
  if (filters.plan) params.set("plan", filters.plan);
  if (filters.date) params.set("date", filters.date);
  if (filters.startDate) params.set("startDate", filters.startDate);
  if (filters.endDate) params.set("endDate", filters.endDate);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  const query = params.toString();
  return apiRequest<AdminTransactionsResponse>(
    `/api/admin/transactions${query ? `?${query}` : ""}`,
  );
};
export const getAdminTransactionDetails = (transactionId: string) =>
  apiRequest<AdminTransaction>(
    `/api/admin/transactions/${encodeURIComponent(transactionId)}`,
  );
export const getAdminProfile = () => apiRequest<AdminProfile>("/api/admin/profile");
export const updateAdminProfile = (
  profile: Pick<AdminProfile, "name" | "phoneNumber" | "image">,
) =>
  apiRequest<AdminProfile>("/api/admin/profile", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
export const uploadAdminProfileImage = async (file: File) => {
  const response = await fetch(`${API_BASE_URL}/api/admin/profile/image`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": file.type },
    body: file,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(
      data && typeof data.error === "string"
        ? data.error
        : "Profile image could not be uploaded.",
    );
  }
  return data as { assetId: string; url: string };
};
