import { API_BASE_URL, ApiError, apiRequest, type CustomerBooking } from "@/lib/api";

export type VendorProfile = {
  vendorId: string;
  ownerName: string;
  email: string;
  phoneNumber: string;
  businessName: string;
  category: string;
  location: string;
  description: string;
  profileImageUrl: string | null;
  businessLogoUrl: string | null;
  profileImageAssetId: string | null;
  businessLogoAssetId: string | null;
  plan: "free" | "premium";
  createdAt: string | null;
  updatedAt: string | null;
};

export type VendorService = {
  id: string;
  vendorId: string;
  category: string;
  name: string;
  description: string;
  location: string;
  vendor: string;
  initials: string;
  price: string;
  priceBdt: number;
  image: string;
  gallery: string[];
  imageAssetIds: string[];
  approvalStatus: "pending" | "approved" | "rejected";
  availability: "active" | "paused" | "hidden";
  createdAt: string | null;
  updatedAt: string | null;
};

export type VendorBooking = CustomerBooking & {
  vendorId: string;
  customerName: string;
  customerEmail: string;
};

export type VendorSubscription = {
  currentPlan: "free" | "premium";
  subscriptionStatus: "free" | "active" | "expired" | "cancelled";
  subscriptionExpiresAt: string | null;
  planPriceBdt: number | null;
  premiumPriceBdt: number | null;
  premiumCurrency: "USD" | "BDT";
  serviceLimit: number | null;
  serviceSlotsUsed: number;
  serviceSlotsRemaining: number | null;
  planValidity: string;
  paymentAvailable: boolean;
  plans: Array<{
    id: "free" | "premium";
    priceBdt: number | null;
    serviceLimit: number | null;
    validity: string;
  }>;
};

export type VendorOverview = {
  profile: VendorProfile;
  subscription: VendorSubscription;
  statistics: {
    totalServices: number;
    activeServices: number;
    pendingBookings: number;
    acceptedBookings: number;
  };
  recentServices: VendorService[];
  recentBookings: VendorBooking[];
};

export async function uploadVendorAsset(file: File) {
  const response = await fetch(`${API_BASE_URL}/api/vendor/assets`, {
    method: "POST",
    cache: "no-store",
    credentials: "include",
    headers: { "Content-Type": file.type },
    body: file,
  });
  const text = await response.text();
  let data: unknown;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new ApiError("The server returned an invalid response.", response.status);
      }
    }
  }

  if (!response.ok) {
    const possibleError =
      data && typeof data === "object" && "error" in data
        ? data.error
        : undefined;
    throw new ApiError(
      typeof possibleError === "string"
        ? possibleError
        : `Request failed (${response.status}).`,
      response.status,
    );
  }

  if (
    !data ||
    typeof data !== "object" ||
    !("assetId" in data) ||
    !("url" in data) ||
    typeof data.assetId !== "string" ||
    typeof data.url !== "string"
  ) {
    throw new ApiError("The server returned an invalid image response.", response.status);
  }

  return { assetId: data.assetId, url: data.url };
}

export const getVendorProfile = () =>
  apiRequest<VendorProfile>("/api/vendor/profile");

export const getVendorServices = () =>
  apiRequest<VendorService[]>("/api/vendor/services");

export const getVendorBookings = () =>
  apiRequest<VendorBooking[]>("/api/vendor/bookings");

export const getVendorSubscription = () =>
  apiRequest<VendorSubscription>("/api/vendor/subscription");
