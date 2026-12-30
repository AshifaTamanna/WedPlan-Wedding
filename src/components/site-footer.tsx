import Link from "next/link";
import {
  Bookmark,
  Camera,
  Mail,
  MapPin,
  Phone,
  UsersRound,
} from "lucide-react";
import { GuestFooterHowItWorksLink } from "@/components/guest-footer-how-it-works-link";

const weddingCategories = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <div className="footer-brand-column">
          <Link aria-label="WedPlan home" className="footer-brand" href="/">
            <svg
              aria-hidden="true"
              className="footer-brand-icon"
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
            <span>WedPlan</span>
          </Link>
          <p>
            A curated wedding planning marketplace connecting couples with
            extraordinary venues and artisans.
          </p>
          <div aria-label="Social media" className="footer-social-links">
            <a
              aria-label="Instagram"
              href="https://www.instagram.com/"
              rel="noreferrer"
              target="_blank"
            >
              <Camera aria-hidden="true" size={16} />
            </a>
            <a
              aria-label="Facebook"
              href="https://www.facebook.com/"
              rel="noreferrer"
              target="_blank"
            >
              <UsersRound aria-hidden="true" size={16} />
            </a>
            <a
              aria-label="Pinterest"
              href="https://www.pinterest.com/"
              rel="noreferrer"
              target="_blank"
            >
              <Bookmark aria-hidden="true" size={16} />
            </a>
          </div>
        </div>

        <nav aria-label="Quick links" className="footer-link-column">
          <h2>Quick Links</h2>
          <Link href="/">Home</Link>
          <Link href="/services">Browse Services</Link>
          <GuestFooterHowItWorksLink />
          <Link href="/signin">Sign In</Link>
          <Link href="/vendor/signup">Vendor Sign Up</Link>
        </nav>

        <nav aria-label="Wedding categories" className="footer-link-column">
          <h2>Wedding Categories</h2>
          {weddingCategories.map((category) => (
            <Link
              href={`/services?category=${encodeURIComponent(category)}`}
              key={category}
            >
              {category}
            </Link>
          ))}
        </nav>

        <div className="footer-link-column footer-contact-column">
          <h2>Contact</h2>
          <a href="mailto:wp@wedplan.com">
            <Mail aria-hidden="true" size={15} />
            <span>wp@wedplan.com</span>
          </a>
          <a href="tel:+8801312205353">
            <Phone aria-hidden="true" size={15} />
            <span>+880 1312-205353</span>
          </a>
          <p>
            <MapPin aria-hidden="true" size={15} />
            <span>San Francisco &amp; Napa Valley, CA</span>
          </p>
        </div>
      </div>

      <div className="site-footer-bottom">
        <p>© 2026 WedPlan, Inc. All rights reserved.</p>
        <div>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-of-service">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
