import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Camera,
  Compass,
  Flower2,
  Heart,
  MessageCircle,
  Shirt,
  Sparkles,
  ShieldCheck,
  Utensils,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FeaturedServices } from "@/components/featured-services";
import { GuestHomepageSections } from "@/components/guest-homepage-sections";
import { HomeHero } from "@/components/home-hero";
import {
  featuredServices,
  serviceCategoryFilters,
} from "@/lib/services";

const categoryIcons: Record<string, LucideIcon> = {
  Photography: Camera,
  Venues: Building2,
  Decoration: Flower2,
  Catering: Utensils,
  Makeup: Sparkles,
  "Wedding Fashion": Shirt,
};

const serviceCategories = serviceCategoryFilters.map((category) => ({
  name: category.label,
  value: category.value,
  Icon: categoryIcons[category.value] ?? Sparkles,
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
    Icon: Compass,
  },
  {
    number: "2",
    title: "Connect",
    description:
      "Submit a booking request with your celebration date, location, and notes.",
    Icon: MessageCircle,
  },
  {
    number: "3",
    title: "Celebrate",
    description:
      "Connect with your selected vendor, finalize your timeline, and enjoy your day.",
    Icon: Heart,
  },
];

export default function Home() {
  return (
    <main className="home-page">
      <HomeHero />
      <section
        aria-labelledby="featured-services-title"
        className="featured-section"
        id="featured-services"
      >
        <div className="featured-inner">
          <div className="featured-heading">
            <div>
              <h2 id="featured-services-title">
                Discover Our Featured Services
              </h2>
              <p>
                Find the perfect professionals to make every wedding moment
                unforgettable.
              </p>
            </div>
            <Link className="featured-all-link" href="/services">
              View All Services
              <ArrowRight aria-hidden="true" size={15} />
            </Link>
          </div>

          <FeaturedServices services={featuredServices} />
        </div>
      </section>

      <section
        aria-labelledby="categories-title"
        className="categories-section"
        id="wedding-categories"
      >
        <span
          aria-hidden="true"
          className="category-lantern category-lantern-left"
        />
        <span
          aria-hidden="true"
          className="category-lantern category-lantern-right"
        />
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
            {serviceCategories.map(({ name, value, Icon }) => (
              <Link
                aria-label={`Explore ${name}`}
                className="category-card"
                href={`/services?category=${encodeURIComponent(value)}`}
                key={name}
              >
                <Icon
                  aria-hidden="true"
                  className="category-card-icon"
                  size={38}
                  strokeWidth={1.6}
                />
                <span className="category-card-copy">
                  <strong>{name}</strong>
                  <span className="category-explore">
                    Explore <ArrowRight aria-hidden="true" size={14} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <GuestHomepageSections>
        <>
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
                <p>
                  Three effortless steps from inspiration to your wedding day.
                </p>
              </div>

              <div className="planning-steps">
                {planningSteps.map(({ number, title, description, Icon }) => (
                  <article className="planning-step-card" key={number}>
                    <div className="planning-step-visual">
                      <span aria-hidden="true" className="planning-step-icon">
                        <Icon size={34} strokeWidth={1.6} />
                      </span>
                      <span aria-hidden="true" className="planning-step-number">
                        {number}
                      </span>
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </>
      </GuestHomepageSections>
    </main>
  );
}
