"use client";

import { useEffect } from "react";

export default function ServiceDetailError({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Could not render service details.", error);
  }, [error]);

  return (
    <main className="service-detail-page">
      <section aria-labelledby="service-detail-error-title" className="service-detail-error">
        <h1 id="service-detail-error-title">Service details are unavailable</h1>
        <p>We couldn&apos;t load this service right now. Please try again.</p>
        <button onClick={retry} type="button">
          Try again
        </button>
      </section>
    </main>
  );
}
