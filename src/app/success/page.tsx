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
};

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(sessionId));

  useEffect(() => {
    if (!sessionId) {
      setError("A valid Stripe checkout session is required.");
      setLoading(false);
      return;
    }

    let active = true;
    checkoutVerify(sessionId)
      .then((verified) => {
        if (active) setResult(verified);
      })
      .catch((verificationError) => {
        if (active) {
          setError(
            verificationError instanceof Error
              ? verificationError.message
              : "Payment could not be verified.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  return (
    <main
      className="admin-profile-page"
      style={{
        minHeight: "60vh",
        placeContent: "center",
        justifyItems: "center",
        textAlign: "center",
      }}
    >
      {loading ? (
        <>
          <span className="admin-eyebrow">PAYMENT VERIFICATION</span>
          <h1 style={{ color: "#064E42", fontFamily: "Georgia, serif" }}>
            Verifying payment...
          </h1>
        </>
      ) : error ? (
        <>
          <CircleAlert aria-hidden="true" size={48} color="#8B554F" />
          <h1 style={{ color: "#064E42", fontFamily: "Georgia, serif" }}>
            Payment verification unavailable
          </h1>
          <p style={{ color: "#8B554F", maxWidth: 520 }}>{error}</p>
        </>
      ) : (
        <>
          <CheckCircle2 aria-hidden="true" size={48} color="#064E42" />
          <h1 style={{ color: "#064E42", fontFamily: "Georgia, serif" }}>
            {result?.paid ? "Payment successful" : "Payment verification"}
          </h1>
          {result && (
            <dl
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 8,
                maxWidth: 620,
                textAlign: "left",
              }}
            >
              <div><dt>Status</dt><dd>{result.status}</dd></div>
              <div><dt>Customer Email</dt><dd>{result.customer_email}</dd></div>
              <div><dt>Payment Status</dt><dd>{result.payment_status}</dd></div>
              <div><dt>Payment Intent</dt><dd>{result.payment_intent || "Not available"}</dd></div>
              <div><dt>User ID</dt><dd>{result.metadata?.vendorId || result.metadata?.userId || "Not available"}</dd></div>
            </dl>
          )}
        </>
      )}
      <Link
        className="admin-button admin-button-primary"
        href="/vendor/subscription"
      >
        Return to Subscription
      </Link>
    </main>
  );
}

export default function Success() {
  return (
    <Suspense fallback={<main className="admin-profile-page">Loading payment result...</main>}>
      <SuccessContent />
    </Suspense>
  );
}