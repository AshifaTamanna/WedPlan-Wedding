import Link from "next/link";
import { SignInForm } from "@/components/signin-form";
import { SignInBackButton } from "@/components/signin-back-button";

export default function SignInPage() {
  return (
    <main className="signin-page">
      <section aria-label="Welcome to WedPlan" className="signin-story">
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

        <div className="signin-story-copy">
          <h2>
            Let&apos;s Plan
            <br />
            Something Beautiful
          </h2>
          <p>
            Discover exceptional wedding professionals, find the details that
            inspire you, and bring your celebration together in one welcoming
            place.
          </p>
        </div>
      </section>

      <section aria-label="Sign in to WedPlan" className="signin-panel">
        <SignInForm />
      </section>
    </main>
  );
}
