import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Flower2,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { ServiceCard } from "@/components/service-card";
import {
  featuredServices,
  serviceCategoryFilters,
} from "@/lib/services";

const serviceCategories = serviceCategoryFilters.map((category, index) => ({
  name: category.label,
  image: featuredServices[index].image,
}));

const platformBenefits = [
  {
    title: "Trusted Wedding Professionals",
    description:
      "Every vendor is vetted for portfolio craft, responsiveness, and transparent packages.",
    Icon: ShieldCheck,
  },
  {
    title: "Easy Booking Experience",
    description:
      "Submit your event date, venue, and vision directly to vendors in just a few clicks.",
    Icon: CalendarCheck,
  },
  {
    title: "Everything in One Place",
    description:
      "Compare photography, venues, florals, catering, and bridal styling side by side.",
    Icon: UsersRound,
  },
  {
    title: "Stress-Free Wedding Planning",
    description:
      "Track pending, accepted, and confirmed booking requests from one serene dashboard.",
    Icon: Flower2,
  },
];

const planningSteps = [
  {
    number: "1",
    title: "Discover",
    description:
      "Explore wedding services filtered by category, location, and transparent pricing.",
  },
  {
    number: "2",
    title: "Connect",
    description:
      "Submit a booking request with your celebration date, location, and notes.",
  },
  {
    number: "3",
    title: "Celebrate",
    description:
      "Connect with your selected vendor, finalize your timeline, and enjoy your day.",
  },
];

export default function Home() {
  return (
    <main className="home-page">
      <section aria-labelledby="hero-title" className="hero-section">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <BadgeCheck aria-hidden="true" size={13} />
            Curated Luxury Wedding Marketplace
          </div>
          <h1 id="hero-title">
            Your Dream
            <br />
            Wedding Starts Here
          </h1>
          <p className="hero-description">
            Discover exceptional wedding professionals, explore beautiful
            venues, and bring your perfect wedding vision to life — all in one
            place.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/services">
              Explore Wedding Services
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
            <Link className="button button-secondary" href="#how-it-works">
              Discover How It Works
            </Link>
          </div>

          <div aria-label="WedPlan statistics" className="hero-stats">
            <div className="hero-stat">
              <strong>1,400+</strong>
              <span>Verified Vendors</span>
            </div>
            <div className="hero-stat">
              <strong>28,500</strong>
              <span>Celebrations Planned</span>
            </div>
            <div className="hero-stat">
              <strong>4.9 / 5</strong>
              <span>Couple Satisfaction</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div
            aria-label="A romantic outdoor wedding ceremony beneath a floral arch"
            className="hero-photo"
            role="img"
          >
            <span className="photo-caption">
              <Sparkles aria-hidden="true" size={14} />
              A day to remember
            </span>
          </div>
          <div className="vendor-card">
            <span aria-hidden="true" className="vendor-avatar">
              VA
            </span>
            <div className="vendor-info">
              <strong>Villa Aurelia Estate &amp; Florals</strong>
              <span>Sonoma Coast, CA · Featured Autumn Venue</span>
            </div>
            <span className="editor-badge">Editor&apos;s Pick</span>
          </div>
        </div>
      </section>
      <div aria-hidden="true" className="hero-bottom-line" />

      <section
        aria-labelledby="featured-services-title"
        className="featured-section"
        id="featured-services"
      >
        <div className="featured-heading">
          <div>
            <h2 id="featured-services-title">Discover Our Featured Services</h2>
            <p>
              Find the perfect professionals to make every wedding moment
              unforgettable.
            </p>
          </div>
          <Link className="featured-all-link" href="/services">
            View all services
            <ArrowRight aria-hidden="true" size={13} />
          </Link>
        </div>

        <div className="featured-grid">
          {featuredServices.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="categories-title"
        className="categories-section"
        id="wedding-categories"
      >
        <div className="categories-inner">
          <div className="centered-section-heading">
            <h2 id="categories-title">
              Everything You Need for Your Special Day
            </h2>
            <p>
              Explore six curated disciplines crafted by top-rated wedding
              specialists.
            </p>
          </div>

          <div className="category-grid">
            {serviceCategories.map((category) => (
              <Link
                aria-label={`Explore ${category.name}`}
                className="category-card"
                href={`/services?category=${encodeURIComponent(category.name)}`}
                key={category.name}
              >
                <span
                  aria-hidden="true"
                  className="category-thumbnail"
                  style={{ backgroundImage: `url("${category.image}")` }}
                />
                <span className="category-card-copy">
                  <strong>{category.name}</strong>
                  <span>
                    Explore <ArrowRight aria-hidden="true" size={10} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="benefits-title"
        className="benefits-section"
        id="why-wedplan"
      >
        <div className="benefits-inner">
          <div className="centered-section-heading">
            <h2 id="benefits-title">Why Choose WedPlan?</h2>
            <p>
              Designed around calm coordination, transparent pricing, and
              verified excellence.
            </p>
          </div>

          <div className="benefits-grid">
            {platformBenefits.map(({ title, description, Icon }) => (
              <article className="benefit-card" key={title}>
                <span aria-hidden="true" className="benefit-icon">
                  <Icon size={16} strokeWidth={1.8} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="how-it-works-title"
        className="how-it-works-section"
        id="how-it-works"
      >
        <div className="how-it-works-inner">
          <div className="centered-section-heading">
            <h2 id="how-it-works-title">How WedPlan Works</h2>
            <p>Three effortless steps from inspiration to your wedding day.</p>
          </div>

          <div className="planning-steps">
            {planningSteps.map(({ number, title, description }) => (
              <article className="planning-step-card" key={number}>
                <span aria-hidden="true" className="planning-step-number">
                  {number}
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
