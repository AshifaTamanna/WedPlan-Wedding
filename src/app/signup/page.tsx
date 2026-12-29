import Link from "next/link";
import { SignInBackButton } from "@/components/signin-back-button";
import { SignUpForm } from "@/components/signup-form";

export default function SignUpPage() {
  return (
    <main className="signin-page signup-page">
      <section
        aria-label="Plan something beautiful with WedPlan"
        className="signin-story signup-story"
      >
        <div className="signin-story-header">
          <SignInBackButton />
          <Link aria-label="WedPlan home" className="signin-brand" href="/">
            <svg
              aria-hidden="true"
              className="signin-brand-icon"
              fill="none"
              viewBox="0 0 24 24"
            >
              <ellipse
                cx="9"
                cy="12"
                rx="4.3"
                ry="6.4"
                stroke="currentColor"
                strokeWidth="1.5"
                transform="rotate(-28 9 12)"
              />
              <ellipse
                cx="15"
                cy="12"
                rx="4.3"
                ry="6.4"
                stroke="currentColor"
                strokeWidth="1.5"
                transform="rotate(28 15 12)"
              />
            </svg>
            WedPlan
          </Link>
        </div>

        <div className="signin-story-copy signup-story-copy">
          <h2>
            Let&apos;s Plan
            <br />
            Something Beautiful
          </h2>
          <p>
            Join thousands of couples and curated wedding artisans crafting
            unforgettable celebrations.
          </p>
        </div>
      </section>

      <section aria-label="Create a WedPlan account" className="signin-panel">
        <SignUpForm />
      </section>
    </main>
  );
}
