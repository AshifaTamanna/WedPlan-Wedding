"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

export function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Sign in will be available after Better Auth is connected.");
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
        <h1>Welcome Back</h1>
        <p>
          Sign in to manage your wedding bookings, vendor inquiries, and saved
          services.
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
              setNotice("Password recovery will be available after auth setup.")
            }
            type="button"
          >
            Forgot Password?
          </button>
        </div>

        <button className="signin-submit-button" type="submit">
          Sign In
        </button>

        <div aria-hidden="true" className="signin-divider">
          <span />
          <span>or</span>
          <span />
        </div>

        <button
          className="google-signin-button"
          onClick={() =>
            setNotice("Google sign in will be available after auth setup.")
          }
          type="button"
        >
          <span aria-hidden="true" className="google-mark">
            G
          </span>
          Continue with Google
        </button>

        {notice && (
          <p aria-live="polite" className="signin-notice" role="status">
            {notice}
          </p>
        )}
      </form>

      <p className="signup-prompt">
        New to WedPlan? <Link href="/signup">Create an Account</Link>
      </p>
    </div>
  );
}
