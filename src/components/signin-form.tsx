"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { authClient } from "@/lib/auth";
import { getPostAuthPath } from "@/lib/auth-redirect";

type SignInFormProps = {
  vendorOnly?: boolean;
  adminOnly?: boolean;
};

export function SignInForm({ vendorOnly = false, adminOnly = false }: SignInFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const { data, error } = await authClient.signIn.email({
        email: String(formData.get("email")),
        password: String(formData.get("password")),
        rememberMe: formData.get("remember") === "on",
      });

      if (error) {
        setNotice(error.message ?? "Sign in failed. Please check your details.");
        return;
      }

      if (data?.user.isBlocked) {
        await authClient.signOut();
        setNotice("This account has been blocked.");
        return;
      }

      if (vendorOnly && data?.user.role !== "vendor") {
        const { error: signOutError } = await authClient.signOut();
        setNotice(
          signOutError?.message ??
            "This account is not registered as a vendor.",
        );
        return;
      }

      if (adminOnly && data?.user.role !== "admin") {
        const { error: signOutError } = await authClient.signOut();
        setNotice(
          signOutError?.message ??
            "This account is not registered as an administrator.",
        );
        return;
      }

      router.replace(getPostAuthPath(data?.user.role));
      router.refresh();
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Sign in failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="signin-content">
      <div aria-hidden="true" className="signin-emblem">
        <svg fill="none" viewBox="0 0 48 36">
          <circle cx="18" cy="19" r="13" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="30" cy="19" r="13" stroke="currentColor" strokeWidth="1.5" />
          <path d="m23 4 2-3 2 3-2 3-2-3Z" fill="currentColor" />
        </svg>
      </div>
      <header className="signin-heading">
        <h1>
          {adminOnly
            ? "Administrator Sign In"
            : vendorOnly
              ? "Vendor Sign In"
              : "Welcome Back"}
        </h1>
        <p>
          {adminOnly
            ? "Secure access for authorized WedPlan platform administrators."
            : vendorOnly
              ? "Sign in to manage your wedding business and booking requests."
              : "Sign in to manage your wedding bookings, vendor inquiries, and saved services."}
        </p>
      </header>

      <form className="signin-form" onSubmit={handleSubmit}>
        <div className="signin-field">
          <label htmlFor="signin-email">Email Address</label>
          <span className="signin-input-wrap">
            <Mail aria-hidden="true" size={14} />
            <input
              autoComplete="email"
              id="signin-email"
              name="email"
              placeholder="claire@wedplan.com"
              required
              type="email"
            />
          </span>
        </div>

        <div className="signin-field">
          <label htmlFor="signin-password">Password</label>
          <span className="signin-input-wrap">
            <LockKeyhole aria-hidden="true" size={14} />
            <input
              autoComplete="current-password"
              id="signin-password"
              name="password"
              placeholder="Enter your password"
              required
              type={showPassword ? "text" : "password"}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="password-visibility-button"
              onClick={() => setShowPassword((visible) => !visible)}
              type="button"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" size={14} />
              ) : (
                <Eye aria-hidden="true" size={14} />
              )}
            </button>
          </span>
        </div>

        <div className="signin-options">
          <label className="remember-me">
            <input name="remember" type="checkbox" />
            <span>Remember Me</span>
          </label>
          <button
            className="forgot-password-button"
            onClick={() =>
              setNotice("Password recovery is not configured yet.")
            }
            type="button"
          >
            Forgot Password?
          </button>
        </div>

        <button className="signin-submit-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Signing In..." : "Sign In"}
        </button>

        {!vendorOnly && !adminOnly && (
          <>
            <div aria-hidden="true" className="signin-divider">
              <span />
              <span>or</span>
              <span />
            </div>
            <button
              className="google-signin-button"
              onClick={() =>
                setNotice("Google sign in is not configured yet.")
              }
              type="button"
            >
              <span aria-hidden="true" className="google-mark">
                G
              </span>
              Continue with Google
            </button>
          </>
        )}

        {notice && (
          <p aria-live="polite" className="signin-notice" role="status">
            {notice}
          </p>
        )}
      </form>

      {!adminOnly && (
        <p className="signup-prompt">
          New to WedPlan?{" "}
          <Link href={vendorOnly ? "/vendor/signup" : "/signup"}>
            {vendorOnly ? "Register as a Vendor" : "Create an Account"}
          </Link>
        </p>
      )}
    </div>
  );
}
