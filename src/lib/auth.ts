import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: "https://evervow-backend.vercel.app",
  fetchOptions: {
    onRequest(context) {
      if (typeof window === "undefined") return context;
      const token = window.localStorage.getItem("evervow-auth-token");
      if (token) context.headers.set("Authorization", `Bearer ${token}`);
      return context;
    },
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: ["customer", "vendor", "admin"],
          required: true,
        },
        phoneNumber: {
          type: "string",
          required: false,
        },
        isBlocked: {
          type: "boolean",
          required: false,
        },
        address: {
          type: "string",
          required: false,
        },
      },
    }),
  ],
});
