"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { checkoutVerify } from "@/lib/payment";

type VerificationResult = {
  status?: string;
  customer_email?: string;
  metadata?: Record<string, string>;
  payment_intent?: string | null;
  payment_status?: string;
  paid?: boolean;
  verificationPending?: boolean;
  webhookConfirmed?: boolean;
  subscriptionPlan?: string;
  amountBdt?: number;
  currency?: string;
};

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sessionId) {
      setError("A valid Stripe checkout session is required.");
      return;
    }

    let active = true;
    let timer: number | undefined;

    async function verify() {
      try {
        const verified =
          (await checkoutVerify(sessionId)) as VerificationResult;
        if (!active) return;
        setResult(verified);
        if (verified.webhookConfirmed) {
          setError("");
          return;
        }
        setAttempt((current) => {
          const next = current + 1;
          if (next < 12) {
            timer = window.setTimeout(verify, 2000);
          } else {
            setError(
              "Verification is still pending. The payment webhook has not confirmed it yet.",
            );
          }
          return next;
        });
      } catch (verificationError) {
        if (!active) return;
        setError(
          verificationError instanceof Error
            ? verificationError.message
            : "Payment could not be verified.",
        );
      }
    }

    void verify();
    return () => {
      active = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [sessionId]);

  const status =
    result?.webhookConfirmed
      ? "Payment Confirmed"
      : result?.verificationPending
        ? "Verifying via Webhook"
        : attempt > 0
          ? "Verification Pending"
          : "Verifying via Webhook";

  return (
    <main className="payment-result-page">
      <section className="payment-result-card">
        <span
          className={`payment-result-icon${error ? " is-error" : ""}`}
          aria-hidden="true"
        >
          {error ? <CircleAlert size={30} /> : <CheckCircle2 size={30} />}
        </span>
        <span className="payment-result-badge">
          Stripe Checkout Complete
        </span>
        <h1>{error ? "Verification Pending" : "Payment Successful!"}</h1>
        <p>
          Thank you for growing your wedding business with WedPlan. Your
          checkout session has been received and is awaiting final webhook
          confirmation.
        </p>

        <dl className="payment-result-details">
          <div>
            <dt>Subscription Plan</dt>
            <dd>{result?.subscriptionPlan || "Premium"}</dd>
          </div>
          <div>
            <dt>Transaction Reference</dt>
            <dd>{result?.metadata?.transactionId || sessionId || "Pending"}</dd>
          </div>
          <div>
            <dt>Payment Amount</dt>
            <dd>
              {result
                ? `${result.currency || "BDT"} ${(result.amountBdt ?? 0).toLocaleString("en-BD", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`
                : "Verifying..."}
            </dd>
          </div>
          <div>
            <dt>Payment Status</dt>
            <dd>{status}</dd>
          </div>
          <div>
            <dt>Customer Email</dt>
            <dd>{result?.customer_email || "Verifying..."}</dd>
          </div>
          <div>
            <dt>Payment Intent</dt>
            <dd>{result?.payment_intent || "Pending"}</dd>
          </div>
        </dl>

        {error && <p className="payment-result-error" role="alert">{error}</p>}
        <p className="payment-result-note">
          Premium features activate automatically once our server verifies the
          Stripe webhook confirmation.
        </p>
        <Link
          className="payment-result-button"
          href="/vendor/dashboard"
        >
          Return to Vendor Dashboard
        </Link>
      </section>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<main className="payment-result-page">Loading payment result...</main>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
