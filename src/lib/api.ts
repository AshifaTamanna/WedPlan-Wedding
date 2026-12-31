export const API_BASE_URL =
  "https://evervow-backend.vercel.app";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("evervow-auth-token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: "no-store",
    credentials: "include",
    headers,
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
    const message =
      typeof possibleError === "string"
        ? possibleError
        : `Request failed (${response.status}).`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export type CustomerBooking = {
  id: string;
  customerId: string;
  serviceId: string;
  service: {
    id: string;
    name: string;
    category: string;
    vendor: string;
    location: string;
    image: string;
    price: string;
  };
  eventDate: string;
  eventLocation: string;
  notes: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  requestedAt: string;
  updatedAt: string;
};
