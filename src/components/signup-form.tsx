"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  ImagePlus,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth";
import { getPostAuthPath } from "@/lib/auth-redirect";

type AccountRole = "customer" | "vendor";

export function SignUpForm() {
  const router = useRouter();
  const [role, setRole] = useState<AccountRole | "">("");
  const [photoName, setPhotoName] = useState("");
  const [notice, setNotice] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const photo = event.currentTarget.files?.[0];
    if (!photo) return;

    if (!["image/jpeg", "image/png"].includes(photo.type)) {
      setPhotoName("");
      setNotice("Choose a JPG or PNG image.");
      event.currentTarget.value = "";
      return;
    }

    if (photo.size > 2 * 1024 * 1024) {
      setPhotoName("");
      setNotice("Profile photos must be 2 MB or smaller.");
      event.currentTarget.value = "";
      return;
    }

    setPhotoName(photo.name);
    setNotice("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    if (!role) {
      setNotice("Choose an account role.");
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      const { error } = await authClient.signUp.email({
        name: String(formData.get("fullName")),
        email: String(formData.get("email")),
        password: String(formData.get("password")),
        role,
      });

      if (error) {
        setNotice(error.message ?? "Account creation failed. Please try again.");
        return;
      }

      router.replace(getPostAuthPath(role));
      router.refresh();
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Account creation failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="signup-content">
      <header className="signup-heading">
        <h1>Create Your Account</h1>
        <p>
          Choose whether you are planning your wedding or showcasing your
          services.
        </p>
      </header>

      <form className="signup-form" onSubmit={handleSubmit}>
        <fieldset className="signup-role-fieldset">
          <legend>Account Role</legend>
          <div className="signup-role-options">
            <label
              className={`signup-role-card${role === "customer" ? " is-selected" : ""}`}
            >
              <input
                checked={role === "customer"}
                name="role"
                onChange={() => setRole("customer")}
                required
                type="radio"
                value="customer"
              />
              <span aria-hidden="true" className="signup-role-icon">
                <Heart size={15} />
              </span>
              <span className="signup-role-copy">
                <strong>Customer</strong>
                <span>Discover venues &amp; send booking requests</span>
              </span>
            </label>

            <label
              className={`signup-role-card${role === "vendor" ? " is-selected" : ""}`}
            >
              <input
                checked={role === "vendor"}
                name="role"
                onChange={() => setRole("vendor")}
                required
                type="radio"
                value="vendor"
              />
              <span aria-hidden="true" className="signup-role-icon">
                <Building2 size={15} />
              </span>
              <span className="signup-role-copy">
                <strong>Vendor</strong>
                <span>List wedding services &amp; manage bookings</span>
              </span>
            </label>
          </div>
        </fieldset>

        <div className="signup-photo-row">
          <span aria-hidden="true" className="signup-photo-icon">
            <ImagePlus size={16} />
          </span>
          <span className="signup-photo-copy">
            <strong>Profile Photo (Optional)</strong>
            <span>JPG or PNG up to 2 MB</span>
            {photoName && <span className="signup-photo-name">{photoName}</span>}
          </span>
          <label className="signup-upload-button">
            Upload
            <input
              accept="image/jpeg,image/png"
              aria-label="Upload profile photo"
              name="profilePhoto"
              onChange={handlePhotoChange}
              type="file"
            />
          </label>
        </div>

        <div className="signup-field-grid">
          <label className="signup-field">
            <span>Full Name</span>
            <input
              autoComplete="name"
              name="fullName"
              placeholder="Sophia Rahman"
              required
            />
          </label>
          <label className="signup-field">
            <span>Email Address</span>
            <input
              autoComplete="email"
              name="email"
              placeholder="sophia@example.com"
              required
              type="email"
            />
          </label>
        </div>

        <div className="signup-field">
          <label htmlFor="signup-password">Password</label>
          <span className="signup-password-wrap">
            <input
              autoComplete="new-password"
              id="signup-password"
              minLength={8}
              name="password"
              onChange={(event) => setPassword(event.currentTarget.value)}
              pattern="(?=.*[0-9]|.*[^A-Za-z0-9]).{8,}"
              placeholder="Create a strong password"
              required
              type={showPassword ? "text" : "password"}
              value={password}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="password-visibility-button"
              onClick={() => setShowPassword((visible) => !visible)}
              type="button"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" size={16} />
              ) : (
                <Eye aria-hidden="true" size={16} />
              )}
            </button>
          </span>
        </div>

        <div className="signup-password-rules">
          <span className={password.length >= 8 ? "is-valid" : ""}>
            <CheckCircle2 aria-hidden="true" size={11} />
            At least 8 characters
          </span>
          <span
            className={/[0-9]|[^A-Za-z0-9]/.test(password) ? "is-valid" : ""}
          >
            <CheckCircle2 aria-hidden="true" size={11} />
            One number or symbol
          </span>
        </div>

        <button className="signup-submit-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Creating Account..." : "Create Account"}
        </button>

        <div aria-hidden="true" className="signup-divider">
          <span />
          <span>or</span>
          <span />
        </div>

        <button
          className="signup-google-button"
          onClick={() =>
            setNotice("Google sign up is not configured yet.")
          }
          type="button"
        >
          <span aria-hidden="true" className="google-mark">
            G
          </span>
          Continue with Google
        </button>

        {notice && (
          <p aria-live="polite" className="signup-notice" role="status">
            {notice}
          </p>
        )}
      </form>

      <p className="signup-signin-prompt">
        Already have an account? <Link href="/signin">Sign In</Link>
      </p>
    </div>
  );
}
