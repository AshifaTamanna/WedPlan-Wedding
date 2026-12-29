import Link from "next/link";
import { BadgeCheck, CalendarCheck, ListChecks } from "lucide-react";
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
            Start Your Wedding Journey with WedPlan
          </h2>
          <p>
            Find trusted people, thoughtful ideas, and the right tools to make
            your celebration feel unmistakably yours.
          </p>
          <ul aria-label="WedPlan benefits" className="signup-story-features">
            <li>
              <BadgeCheck aria-hidden="true" size={18} />
              <span>Verified Vendors</span>
            </li>
            <li>
              <CalendarCheck aria-hidden="true" size={18} />
              <span>Easy Booking</span>
            </li>
            <li>
              <ListChecks aria-hidden="true" size={18} />
              <span>All-in-One Planning</span>
            </li>
          </ul>
        </div>
      </section>

      <section aria-label="Create a WedPlan account" className="signin-panel">
        <SignUpForm />
      </section>
    </main>
  );
}
