"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Heart,
} from "lucide-react";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth";

const heroSlides = [
  {
    image:
      "https://images.unsplash.com/photo-1764010498927-d13431ba9b79?auto=format&fit=crop&w=1600&q=80",
    description: "Bride and groom beneath a floral wedding arch",
  },
  {
    image:
      "https://images.unsplash.com/photo-1793708363038-d9b5c978bb39?auto=format&fit=crop&w=1600&q=80",
    description: "A candlelit courtyard wedding venue",
  },
  {
    image:
      "https://images.unsplash.com/photo-1793112064917-294870a96205?auto=format&fit=crop&w=1600&q=80",
    description: "A historic stone courtyard celebration",
  },
  {
    image:
      "https://images.unsplash.com/photo-1782955733729-89d5a4fa5932?auto=format&fit=crop&w=1600&q=80",
    description: "An elegant outdoor wedding venue",
  },
  {
    image:
      "https://images.unsplash.com/photo-1534429005880-27f51d95d8ff?auto=format&fit=crop&w=1600&q=80",
    description: "A fresh outdoor floral ceremony arch",
  },
] as const;

const heroStatistics = [
  { value: "1,400+", label: "Verified Vendors", Icon: BadgeCheck },
  { value: "28,500", label: "Celebrations Planned", Icon: CalendarCheck },
  { value: "4.9 / 5", label: "Couple Satisfaction", Icon: Heart },
] as const;

export function HomeHero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const { data: session, isPending } = authClient.useSession();
  const showHowItWorksLink =
    !isPending && session?.user.role !== "customer";

  useEffect(() => {
    const slideInterval = window.setInterval(() => {
      setActiveSlide((currentSlide) => (currentSlide + 1) % heroSlides.length);
    }, 5000);

    return () => window.clearInterval(slideInterval);
  }, []);

  const showPreviousSlide = () => {
    setActiveSlide(
      (currentSlide) =>
        (currentSlide - 1 + heroSlides.length) % heroSlides.length,
    );
  };

  const showNextSlide = () => {
    setActiveSlide((currentSlide) => (currentSlide + 1) % heroSlides.length);
  };

  return (
    <section
      aria-label="Wedding inspiration"
      aria-roledescription="carousel"
      className="home-hero"
    >
      <div aria-hidden="true" className="home-hero-slides">
        {heroSlides.map((slide, index) => (
          <div
            className={`home-hero-slide${index === activeSlide ? " is-active" : ""}`}
            key={slide.image}
            style={{ backgroundImage: `url("${slide.image}")` }}
          />
        ))}
      </div>
      <div aria-hidden="true" className="home-hero-overlay" />

      <div className="home-hero-content">
        <div className="home-hero-badge">
          <BadgeCheck aria-hidden="true" size={15} />
          Curated Luxury Wedding Marketplace
        </div>
        <h1 className="home-hero-title" id="hero-title">
          Your Dream
          <br />
          Wedding Starts Here
        </h1>
        <p className="home-hero-description">
          Discover exceptional wedding professionals, explore beautiful
          venues, and bring your perfect wedding vision to life — all in one
          place.
        </p>
        <div className="home-hero-actions">
          <Link className="home-hero-primary" href="/services">
            Explore Wedding Services
            <ArrowRight aria-hidden="true" size={17} />
          </Link>
          {showHowItWorksLink && (
            <Link className="home-hero-secondary" href="/#how-it-works">
              Discover How It Works
            </Link>
          )}
        </div>

        <div
          aria-label="WedPlan statistics"
          className="home-hero-stats"
          role="group"
        >
          {heroStatistics.map(({ value, label, Icon }) => (
            <div className="home-hero-stat" key={label}>
              <Icon aria-hidden="true" size={20} strokeWidth={1.6} />
              <div>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        aria-label="Previous wedding image"
        className="home-hero-arrow home-hero-arrow-previous"
        onClick={showPreviousSlide}
        type="button"
      >
        <ArrowLeft aria-hidden="true" size={22} />
      </button>
      <button
        aria-label="Next wedding image"
        className="home-hero-arrow home-hero-arrow-next"
        onClick={showNextSlide}
        type="button"
      >
        <ArrowRight aria-hidden="true" size={22} />
      </button>

      <div
        aria-label="Choose a wedding image"
        className="home-hero-indicators"
        role="group"
      >
        {heroSlides.map((slide, index) => (
          <button
            aria-current={index === activeSlide ? "true" : undefined}
            aria-label={`Show image ${index + 1}: ${slide.description}`}
            className={`home-hero-indicator${index === activeSlide ? " is-active" : ""}`}
            key={slide.image}
            onClick={() => setActiveSlide(index)}
            type="button"
          />
        ))}
      </div>
    </section>
  );
}
