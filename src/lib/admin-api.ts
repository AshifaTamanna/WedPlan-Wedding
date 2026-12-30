import { apiRequest } from "@/lib/api";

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
};

export type AdminTransaction = {
  id: string;
  vendorId: string | null;
  vendorName: string;
  plan: string;
  amountBdt: number;
  status: "successful" | "pending" | "failed";
  createdAt: string | null;
};

export type AdminProfile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phoneNumber: string;
};

export const getAdminDashboard = () => apiRequest<AdminDashboard>("/api/admin/dashboard");
export const getAdminUsers = () => apiRequest<AdminUser[]>("/api/admin/users");
export const getAdminServices = () => apiRequest<AdminService[]>("/api/admin/services");
export const getAdminTransactions = () => apiRequest<AdminTransaction[]>("/api/admin/transactions");
export const getAdminProfile = () => apiRequest<AdminProfile>("/api/admin/profile");
