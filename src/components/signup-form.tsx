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
import { ApiError, apiRequest } from "@/lib/api";
import { uploadVendorAsset } from "@/lib/vendor-api";
import { getPostAuthPath } from "@/lib/auth-redirect";

type AccountRole = "customer" | "vendor";

type SignUpFormProps = {
  vendorOnly?: boolean;
};

export function SignUpForm({ vendorOnly = false }: SignUpFormProps) {
  const router = useRouter();
  const [role, setRole] = useState<AccountRole | "">(vendorOnly ? "vendor" : "");
  const [photoName, setPhotoName] = useState("");
  const [logoName, setLogoName] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [businessLogo, setBusinessLogo] = useState<File | null>(null);
  const [notice, setNotice] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);

  function handlePhotoChange(
    event: ChangeEvent<HTMLInputElement>,
    kind: "profile" | "logo",
  ) {
    const photo = event.currentTarget.files?.[0];
    if (!photo) return;

    if (!["image/jpeg", "image/png"].includes(photo.type)) {
      if (kind === "profile") {
        setPhotoName("");
        setProfilePhoto(null);
      } else {
        setLogoName("");
        setBusinessLogo(null);
      }
      setNotice("Choose a JPG or PNG image.");
      event.currentTarget.value = "";
      return;
    }

    if (photo.size > 2 * 1024 * 1024) {
      if (kind === "profile") {
        setPhotoName("");
        setProfilePhoto(null);
      } else {
        setLogoName("");
        setBusinessLogo(null);
      }
      setNotice("Images must be 2 MB or smaller.");
      event.currentTarget.value = "";
      return;
    }

    if (kind === "profile") {
      setProfilePhoto(photo);
      setPhotoName(photo.name);
    } else {
      setBusinessLogo(photo);
      setLogoName(photo.name);
    }
    setNotice("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    if (!role) {
      setNotice("Choose an account role.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    if (
      role === "vendor" &&
      formData.get("password") !== formData.get("confirmPassword")
    ) {
      setNotice("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    let accountWasCreated = false;
    try {
      const { error } = await authClient.signUp.email({
        name: String(formData.get("fullName")),
        email: String(formData.get("email")),
        password: String(formData.get("password")),
        role,
        ...(role === "vendor"
          ? { phoneNumber: String(formData.get("phoneNumber")) }
          : {}),
      });

      if (error) {
        setNotice(error.message ?? "Account creation failed. Please try again.");
        return;
      }

      accountWasCreated = true;
      if (role === "vendor") {
        const profileImage = profilePhoto
          ? await uploadVendorAsset(profilePhoto)
          : null;
        const logoImage = businessLogo
          ? await uploadVendorAsset(businessLogo)
          : null;

        await apiRequest("/api/vendor/profile", {
          method: "PUT",
          body: JSON.stringify({
            ownerName: String(formData.get("fullName")).trim(),
            phoneNumber: String(formData.get("phoneNumber")).trim(),
            businessName: String(formData.get("businessName")).trim(),
            category: String(formData.get("businessCategory")),
            location: String(formData.get("businessLocation")).trim(),
            description: String(formData.get("businessDescription")).trim(),
            profileImageAssetId: profileImage?.assetId ?? null,
            businessLogoAssetId: logoImage?.assetId ?? null,
          }),
        });
      }

      router.replace(getPostAuthPath(role));
      router.refresh();
    } catch (error) {
      if (accountWasCreated && role === "vendor") {
        setAccountCreated(true);
        setNotice(
          `Your vendor account was created, but profile setup did not finish. ${
            error instanceof ApiError || error instanceof Error
              ? error.message
              : "Please complete your business profile."
          }`,
        );
      } else {
        setNotice(
          error instanceof Error
            ? error.message
            : "Account creation failed. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const isVendor = role === "vendor";

  return (
    <div className="signup-content">
      <header className="signup-heading">
        <h1>{isVendor ? "Create Your Vendor Account" : "Create Your Account"}</h1>
        <p>
          {isVendor
            ? "Share your business details and start connecting with couples."
            : "Choose whether you are planning your wedding or showcasing your services."}
        </p>
      </header>

      <form className="signup-form" onSubmit={handleSubmit}>
        {!vendorOnly && (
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
        )}

        <div className="signup-field-grid">
          <label className="signup-field">
            <span>Owner Full Name</span>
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

        {isVendor && (
          <>
            <div className="signup-vendor-fields">
              <label className="signup-field">
                <span>Phone Number</span>
                <input
                  autoComplete="tel"
                  name="phoneNumber"
                  pattern="[+()0-9. -]{7,25}"
                  placeholder="+880 1312 205353"
                  required
                />
              </label>
              <label className="signup-field">
                <span>Business Name</span>
                <input
                  autoComplete="organization"
                  maxLength={160}
                  name="businessName"
                  placeholder="Your wedding business"
                  required
                />
              </label>
              <label className="signup-field">
                <span>Business Category</span>
                <select defaultValue="" name="businessCategory" required>
                  <option disabled value="">Choose a category</option>
                  <option value="Photography">Photography &amp; Videography</option>
                  <option value="Venues">Wedding Venues</option>
                  <option value="Decoration">Decoration &amp; Florist</option>
                  <option value="Catering">Catering Services</option>
                  <option value="Makeup">Makeup &amp; Styling</option>
                  <option value="Wedding Fashion">Wedding Fashion</option>
                </select>
              </label>
              <label className="signup-field">
                <span>Business Location</span>
                <input
                  autoComplete="address-level2"
                  maxLength={200}
                  name="businessLocation"
                  placeholder="Dhaka, Bangladesh"
                  required
                />
              </label>
              <label className="signup-field signup-vendor-description">
                <span>Business Description</span>
                <textarea
                  maxLength={5000}
                  name="businessDescription"
                  placeholder="Tell couples what makes your services special."
                  rows={3}
                />
              </label>
            </div>

            <div className="signup-photo-row">
              <span aria-hidden="true" className="signup-photo-icon">
                <ImagePlus size={16} />
              </span>
              <span className="signup-photo-copy">
                <strong>Business Logo (Optional)</strong>
                <span>JPG or PNG up to 2 MB</span>
                {logoName && <span className="signup-photo-name">{logoName}</span>}
              </span>
              <label className="signup-upload-button">
                Upload
                <input
                  accept="image/jpeg,image/png"
                  aria-label="Upload business logo"
                  name="businessLogo"
                  onChange={(event) => handlePhotoChange(event, "logo")}
                  type="file"
                />
              </label>
            </div>
          </>
        )}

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
              onChange={(event) => handlePhotoChange(event, "profile")}
              type="file"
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

        {isVendor && (
          <label className="signup-field">
            <span>Confirm Password</span>
            <input
              autoComplete="new-password"
              name="confirmPassword"
              placeholder="Re-enter your password"
              required
              type="password"
            />
          </label>
        )}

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

        <button
          className="signup-submit-button"
          disabled={isSubmitting || accountCreated}
          type="submit"
        >
          {isSubmitting
            ? "Creating Account..."
            : isVendor
              ? "Create Vendor Account"
              : "Create Account"}
        </button>

        {!isVendor && (
          <>
            <div aria-hidden="true" className="signup-divider">
              <span />
              <span>or</span>
              <span />
            </div>
            <button
              className="signup-google-button"
              onClick={() => setNotice("Google sign up is not configured yet.")}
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
          <p aria-live="polite" className="signup-notice" role="status">
            {notice}
          </p>
        )}
        {accountCreated && (
          <Link className="vendor-complete-profile-link" href="/vendor/profile">
            Continue to Vendor Profile
          </Link>
        )}
      </form>

      <p className="signup-signin-prompt">
        Already have an account?{" "}
        <Link href={vendorOnly ? "/vendor/signin" : "/signin"}>
          Sign In
        </Link>
      </p>
      {!vendorOnly && !isVendor && (
        <p className="vendor-register-prompt">
          Want to list your business?{" "}
          <Link href="/vendor/signup">Register as a Vendor</Link>
        </p>
      )}
    </div>
  );
}
