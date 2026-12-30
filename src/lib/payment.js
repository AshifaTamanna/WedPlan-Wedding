import { apiRequest } from "@/lib/api";

export async function checkoutVerify(sessionId) {
  if (!sessionId) {
    throw new Error("A valid Stripe checkout session is required.");
  }

  return apiRequest("/api/payment/verify", {
    method: "POST",
    body: JSON.stringify({ sessionId }),
  });
}

export async function checkoutCancel(sessionId) {
  if (!sessionId) {
    throw new Error("A valid Stripe checkout session is required.");
  }

  return apiRequest("/api/payment/cancel", {
    method: "POST",
    body: JSON.stringify({ sessionId }),
  });
}
