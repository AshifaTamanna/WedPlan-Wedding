import type { ReactNode } from "react";
import Link from "next/link";
import { BadgeCheck, CalendarCheck, ListChecks } from "lucide-react";
import { SignInBackButton } from "@/components/signin-back-button";

export function VendorAuthFrame({ children }: { children: ReactNode }) {
  return (
    <main className="signin-page signup-page vendor-auth-page">
      <section
        aria-label="Grow your wedding business with WedPlan"
        className="signin-story signup-story vendor-auth-story"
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

        <div className="signin-story-copy signup-story-copy vendor-auth-copy">
          <h2>Grow Your Wedding Business with WedPlan</h2>
          <p>
            Connect with couples, showcase your services, and build your wedding
            business.
          </p>
          <ul aria-label="Vendor benefits" className="signup-story-features">
            <li>
              <BadgeCheck aria-hidden="true" size={18} />
              Showcase your services
            </li>
            <li>
              <CalendarCheck aria-hidden="true" size={18} />
              Manage booking requests
            </li>
            <li>
              <ListChecks aria-hidden="true" size={18} />
              Grow your business
            </li>
          </ul>
        </div>
      </section>

      <section aria-label="Vendor account" className="signin-panel">
        {children}
      </section>
    </main>
  );
}
