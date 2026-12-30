"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  CircleHelp,
  Crown,
  Sparkles,
} from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import { getVendorSubscription, type VendorSubscription } from "@/lib/vendor-api";

export function VendorSubscriptionPage() {
  const [subscription, setSubscription] = useState<VendorSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDowngrading, setIsDowngrading] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    getVendorSubscription()
      .then((data) => {
        if (active) setSubscription(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Subscription information could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function upgrade() {
    setIsUpgrading(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/checkout_sessions", {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Premium checkout could not be started.");
        return;
      }
      if (!data.url) {
        setError("Stripe did not return a checkout URL.");
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("Premium checkout could not be started.");
    } finally {
      setIsUpgrading(false);
    }
  }

  async function downgrade() {
    if (
      !window.confirm(
        "Switch to the Free plan? This change will take effect immediately.",
      )
    ) {
      return;
    }
    setIsDowngrading(true);
    setError("");
    setNotice("");
    try {
      const next = await apiRequest<VendorSubscription>(
        "/api/vendor/subscription",
        { method: "PATCH", body: JSON.stringify({ plan: "free" }) },
      );
      setSubscription(next);
      setNotice("Your account is now on the Free plan.");
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : requestError instanceof Error
            ? requestError.message
            : "The plan could not be changed.",
      );
    } finally {
      setIsDowngrading(false);
    }
  }

  if (isLoading) {
    return (
      <div aria-busy="true" className="vendor-page">
        <div className="vendor-skeleton vendor-skeleton-heading" />
        <div className="vendor-skeleton vendor-skeleton-panel" />
      </div>
    );
  }

  if (!subscription) {
    return (
      <section className="vendor-page vendor-error-panel" role="alert">
        <h1>Subscription unavailable</h1>
        <p>{error || "We could not load your subscription."}</p>
      </section>
    );
  }

  const free = subscription.plans.find((plan) => plan.id === "free");
  const premium = subscription.plans.find((plan) => plan.id === "premium");

  return (
    <div className="vendor-page vendor-subscription-page">
      <section className="vendor-page-heading">
        <div>
          <span className="vendor-eyebrow">GROW AT YOUR OWN PACE</span>
          <h1>Subscription</h1>
          <p>See your service slots and choose the plan that fits your studio.</p>
        </div>
      </section>

      {(error || notice) && (
        <p
          aria-live="polite"
          className={`vendor-notice${error ? " is-error" : " is-success"}`}
          role={error ? "alert" : "status"}
        >
          {error || notice}
        </p>
      )}

      <section className="vendor-current-plan">
        <div className="vendor-current-plan-icon">
          <BadgeCheck aria-hidden="true" size={25} />
        </div>
        <div>
          <span className="vendor-eyebrow">CURRENT PLAN</span>
          <h2>{subscription.currentPlan === "free" ? "Free Plan" : "Premium Plan"}</h2>
          <p>
            {subscription.currentPlan === "premium"
              ? `${subscription.serviceSlotsUsed} published service slots · Unlimited Premium`
              : `${subscription.serviceSlotsUsed} of ${subscription.serviceLimit} service slots used · ${subscription.serviceSlotsRemaining ?? 0} remaining`}
          </p>
        </div>
        <div className="vendor-current-plan-validity">
          <span>Validity</span>
          <strong>{subscription.planValidity}</strong>
        </div>
      </section>

      <section aria-label="Available plans" className="vendor-plan-grid">
        {free && (
          <article className={`vendor-plan-option${subscription.currentPlan === "free" ? " is-current" : ""}`}>
            {subscription.currentPlan === "free" && (
              <span className="vendor-current-plan-badge">Current Plan</span>
            )}
            <span className="vendor-plan-option-icon"><Sparkles aria-hidden="true" size={21} /></span>
            <h2>Free</h2>
            <p className="vendor-plan-price">BDT 0 <span>/ forever</span></p>
            <p className="vendor-plan-description">A simple place to begin showcasing your work.</p>
            <ul>
              <li><Check aria-hidden="true" size={16} /> Up to {free.serviceLimit} service listings</li>
              <li><Check aria-hidden="true" size={16} /> Booking request management</li>
              <li><Check aria-hidden="true" size={16} /> Vendor profile</li>
            </ul>
            {subscription.currentPlan === "free" ? (
              <button className="vendor-button vendor-button-secondary" disabled type="button">
                Your Current Plan
              </button>
            ) : (
              <button
                className="vendor-button vendor-button-secondary"
                disabled={isDowngrading}
                onClick={downgrade}
                type="button"
              >
                {isDowngrading ? "Changing…" : "Downgrade to Free"}
              </button>
            )}
          </article>
        )}

        {premium && (
          <article className={`vendor-plan-option is-premium${subscription.currentPlan === "premium" ? " is-current" : ""}`}>
            {subscription.currentPlan === "premium" ? (
              <span className="vendor-current-plan-badge">Current Plan</span>
            ) : (
              <span className="vendor-plan-recommended">For growing studios</span>
            )}
            <span className="vendor-plan-option-icon"><Crown aria-hidden="true" size={21} /></span>
            <h2>Premium</h2>
            <p className="vendor-plan-price">
              {premium.priceBdt === null
                ? "Pricing to be announced"
                : `${subscription.premiumCurrency || "USD"} ${premium.priceBdt.toLocaleString("en-BD", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
            </p>
            <p className="vendor-plan-description">More room to feature your business and services.</p>
            <ul>
              <li><Check aria-hidden="true" size={16} /> Unlimited active service listings</li>
              <li><Check aria-hidden="true" size={16} /> Booking request management</li>
              <li><Check aria-hidden="true" size={16} /> Expanded portfolio slots</li>
            </ul>
            {subscription.currentPlan === "premium" ? (
              <button className="vendor-button vendor-button-primary" disabled type="button">
                Your Current Plan
              </button>
            ) : subscription.paymentAvailable ? (
              <button
                className="vendor-button vendor-button-primary"
                disabled={isUpgrading}
                onClick={upgrade}
                type="button"
              >
                {isUpgrading ? "Opening checkout…" : "Upgrade to Premium"}
              </button>
            ) : (
              <button className="vendor-button vendor-button-primary" disabled type="button">
                Upgrade unavailable
              </button>
            )}
          </article>
        )}
      </section>

      {!subscription.paymentAvailable && (
        <aside className="vendor-payment-note">
          <CircleHelp aria-hidden="true" size={18} />
          <p>
            Premium checkout is not configured yet. No payment will be accepted
            or marked successful from this page.
          </p>
        </aside>
      )}

      <Link className="vendor-text-link" href="/vendor/services">
        Manage your services
      </Link>
    </div>
  );
}
