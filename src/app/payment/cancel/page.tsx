"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pause } from "lucide-react";
import { getVendorSubscription, type VendorSubscription } from "@/lib/vendor-api";
import { checkoutCancel } from "@/lib/payment";

export default function PaymentCancelPage() {
  const [subscription, setSubscription] =
    useState<VendorSubscription | null>(null);

  useEffect(() => {
    let active = true;
    const reconcile = async () => {
      const params = new URLSearchParams(window.location.search);
      const sessionId = params.get("session_id");
      if (sessionId) {
        await checkoutCancel(sessionId).catch(() => {});
      }
      if (!active) return;
      getVendorSubscription()
      .then((result) => {
        if (active) setSubscription(result);
      })
      .catch(() => {});
    };
    void reconcile();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="payment-result-page">
      <section className="payment-result-card is-cancelled">
        <span className="payment-result-icon is-cancel" aria-hidden="true">
          <Pause size={30} />
        </span>
        <span className="payment-result-badge is-cancel">
          Checkout Paused
        </span>
        <h1>Payment Cancelled</h1>
        <p>
          Your subscription upgrade was not completed, and no payment has been
          confirmed for this attempt.
        </p>

        <dl className="payment-result-details">
          <div>
            <dt>Payment Status</dt>
            <dd>Cancelled</dd>
          </div>
          <div>
            <dt>Current Subscription Status</dt>
            <dd>
              {subscription
                ? `${subscription.currentPlan === "premium" ? "Premium" : "Free"} Plan (Active)`
                : "Checking..."}
            </dd>
          </div>
        </dl>

        <div className="payment-result-actions">
          <Link
            className="payment-result-button"
            href="/vendor/subscription"
          >
            Try Again
          </Link>
          <Link
            className="payment-result-button is-secondary"
            href="/vendor/dashboard"
          >
            Return to Dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
