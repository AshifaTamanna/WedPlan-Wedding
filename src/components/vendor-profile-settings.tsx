"use client";

import {
  Camera,
  Check,
  KeyRound,
  Save,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { authClient } from "@/lib/auth";
import { ApiError, apiRequest } from "@/lib/api";
import {
  getVendorProfile,
  uploadVendorAsset,
  type VendorProfile,
} from "@/lib/vendor-api";

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not preview this image."));
    };
    reader.onerror = () => reject(new Error("Could not preview this image."));
    reader.readAsDataURL(file);
  });
}

function validateImage(file: File) {
  return (
    ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
    file.size <= 2 * 1024 * 1024
  );
}

export function VendorProfileSettings() {
  const { data: session } = authClient.useSession();
  const [profile, setProfile] = useState<VendorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    getVendorProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Your vendor profile could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reload]);

  if (isLoading) {
    return (
      <div aria-busy="true" className="vendor-page">
        <div className="vendor-skeleton vendor-skeleton-heading" />
        <div className="vendor-skeleton vendor-skeleton-panel" />
      </div>
    );
  }

  if (!profile) {
    return (
      <section className="vendor-page vendor-error-panel" role="alert">
        <h1>Profile unavailable</h1>
        <p>{error || "We could not load your vendor profile."}</p>
        <button
          className="vendor-button vendor-button-primary"
          onClick={() => {
            setError("");
            setIsLoading(true);
            setReload((count) => count + 1);
          }}
          type="button"
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <VendorProfileForm
      key={profile.vendorId}
      onProfileChange={setProfile}
      profile={profile}
      sessionName={session?.user.name ?? profile.ownerName}
    />
  );
}

function VendorProfileForm({
  profile,
  sessionName,
  onProfileChange,
}: {
  profile: VendorProfile;
  sessionName: string;
  onProfileChange: (profile: VendorProfile) => void;
}) {
  const profilePhotoInput = useRef<HTMLInputElement>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const [ownerName, setOwnerName] = useState(profile.ownerName || sessionName);
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber);
  const [businessName, setBusinessName] = useState(profile.businessName);
  const [category, setCategory] = useState(profile.category);
  const [location, setLocation] = useState(profile.location);
  const [description, setDescription] = useState(profile.description);
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
  const [businessLogo, setBusinessLogo] = useState<File | null>(null);
  const [businessLogoPreview, setBusinessLogoPreview] = useState("");
  const [removeProfilePhoto, setRemoveProfilePhoto] = useState(false);
  const [removeBusinessLogo, setRemoveBusinessLogo] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [passwordFormOpen, setPasswordFormOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(
    () => () => {
      if (profilePhotoPreview) URL.revokeObjectURL(profilePhotoPreview);
      if (businessLogoPreview) URL.revokeObjectURL(businessLogoPreview);
    },
    [businessLogoPreview, profilePhotoPreview],
  );

  async function setImage(
    event: ChangeEvent<HTMLInputElement>,
    kind: "profile" | "logo",
  ) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    setNotice("");
    if (!validateImage(file)) {
      setNoticeIsError(true);
      setNotice("Choose a JPG, PNG, or WebP image up to 2 MB.");
      event.currentTarget.value = "";
      return;
    }

    try {
      const preview = await readImage(file);
      if (kind === "profile") {
        setProfilePhoto(file);
        setProfilePhotoPreview(preview);
        setRemoveProfilePhoto(false);
      } else {
        setBusinessLogo(file);
        setBusinessLogoPreview(preview);
        setRemoveBusinessLogo(false);
      }
    } catch (imageError) {
      setNoticeIsError(true);
      setNotice(
        imageError instanceof Error
          ? imageError.message
          : "Could not preview this image.",
      );
    }
    event.currentTarget.value = "";
  }

  function resetProfile() {
    setOwnerName(profile.ownerName);
    setPhoneNumber(profile.phoneNumber);
    setBusinessName(profile.businessName);
    setCategory(profile.category);
    setLocation(profile.location);
    setDescription(profile.description);
    setProfilePhoto(null);
    setProfilePhotoPreview("");
    setBusinessLogo(null);
    setBusinessLogoPreview("");
    setRemoveProfilePhoto(false);
    setRemoveBusinessLogo(false);
    setNotice("");
    if (profilePhotoInput.current) profilePhotoInput.current.value = "";
    if (logoInput.current) logoInput.current.value = "";
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setNotice("");
    setNoticeIsError(false);

    try {
      const uploadedProfilePhoto = profilePhoto
        ? await uploadVendorAsset(profilePhoto)
        : null;
      const uploadedBusinessLogo = businessLogo
        ? await uploadVendorAsset(businessLogo)
        : null;
      const { error: authError } = await authClient.updateUser({
        name: ownerName.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      if (authError) {
        throw new Error(authError.message ?? "Your account details could not be updated.");
      }

      const updated = await apiRequest<VendorProfile>("/api/vendor/profile", {
        method: "PUT",
        body: JSON.stringify({
          ownerName: ownerName.trim(),
          phoneNumber: phoneNumber.trim(),
          businessName: businessName.trim(),
          category,
          location: location.trim(),
          description: description.trim(),
          profileImageAssetId: removeProfilePhoto
            ? null
            : uploadedProfilePhoto?.assetId ??
              profile.profileImageAssetId ??
              null,
          businessLogoAssetId: removeBusinessLogo
            ? null
            : uploadedBusinessLogo?.assetId ??
              profile.businessLogoAssetId ??
              null,
        }),
      });

      onProfileChange(updated);
      setProfilePhoto(null);
      setBusinessLogo(null);
      setProfilePhotoPreview("");
      setBusinessLogoPreview("");
      setRemoveProfilePhoto(false);
      setRemoveBusinessLogo(false);
      window.dispatchEvent(new Event("vendor-profile-updated"));
      setNotice("Your vendor profile has been updated.");
    } catch (saveError) {
      setNoticeIsError(true);
      setNotice(
        saveError instanceof ApiError || saveError instanceof Error
          ? saveError.message
          : "Your vendor profile could not be saved.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setNoticeIsError(false);
    if (newPassword.length < 8) {
      setNoticeIsError(true);
      setNotice("Your new password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setNoticeIsError(true);
      setNotice("The new passwords do not match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      const { error: passwordError } = await authClient.changePassword({
        currentPassword,
        newPassword,
      });
      if (passwordError) {
        throw new Error(passwordError.message ?? "Your password could not be changed.");
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordFormOpen(false);
      setNotice("Your password has been changed.");
    } catch (passwordError) {
      setNoticeIsError(true);
      setNotice(
        passwordError instanceof Error
          ? passwordError.message
          : "Your password could not be changed.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  }

  const displayedPhoto = profilePhotoPreview || profile.profileImageUrl;
  const displayedLogo = businessLogoPreview || profile.businessLogoUrl;
  const initials = ownerName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="vendor-page vendor-profile-page">
      <section className="vendor-page-heading">
        <div>
          <span className="vendor-eyebrow">YOUR BUSINESS IDENTITY</span>
          <h1>Profile Settings</h1>
          <p>Keep your business information polished and current.</p>
        </div>
      </section>

      {notice && (
        <p
          aria-live="polite"
          className={`vendor-notice${noticeIsError ? " is-error" : " is-success"}`}
          role={noticeIsError ? "alert" : "status"}
        >
          {!noticeIsError && <Check aria-hidden="true" size={17} />}
          {notice}
        </p>
      )}

      <div className="vendor-profile-layout">
        <aside className="vendor-profile-aside">
          <section className="vendor-profile-card">
            <span
              aria-hidden="true"
              className="vendor-profile-photo"
              style={
                displayedPhoto && !removeProfilePhoto
                  ? { backgroundImage: `url("${displayedPhoto}")` }
                  : undefined
              }
            >
              {(!displayedPhoto || removeProfilePhoto) && initials}
            </span>
            <span className="vendor-eyebrow">WEDPLAN PROFESSIONAL</span>
            <h2>{ownerName}</h2>
            <p>{businessName || "Complete your business profile"}</p>
            <button
              className="vendor-button vendor-button-secondary"
              onClick={() => profilePhotoInput.current?.click()}
              type="button"
            >
              <Camera aria-hidden="true" size={16} />
              Change Photo
            </button>
            {profile.profileImageUrl && (
              <button
                className="vendor-remove-image"
                onClick={() => {
                  setRemoveProfilePhoto(true);
                  setProfilePhoto(null);
                  setProfilePhotoPreview("");
                }}
                type="button"
              >
                Remove photo
              </button>
            )}
            <input
              accept="image/jpeg,image/png,image/webp"
              aria-label="Upload profile photo"
              className="vendor-visually-hidden"
              onChange={(event) => setImage(event, "profile")}
              ref={profilePhotoInput}
              type="file"
            />
            <span className="vendor-profile-email">{profile.email}</span>
          </section>
          <section className="vendor-profile-safety">
            <ShieldCheck aria-hidden="true" size={19} />
            <p>Your account and business profile are visible only to you here.</p>
          </section>
        </aside>

        <div className="vendor-profile-main">
          <form className="vendor-panel vendor-profile-form" onSubmit={saveProfile}>
            <div className="vendor-panel-heading">
              <div>
                <span className="vendor-eyebrow">STUDIO DETAILS</span>
                <h2>Personal &amp; Business Information</h2>
              </div>
            </div>
            <div className="vendor-form-grid">
              <label className="vendor-field">
                <span>Owner Name</span>
                <input
                  autoComplete="name"
                  maxLength={120}
                  onChange={(event) => setOwnerName(event.currentTarget.value)}
                  required
                  value={ownerName}
                />
              </label>
              <label className="vendor-field">
                <span>Email Address</span>
                <input readOnly type="email" value={profile.email} />
              </label>
              <label className="vendor-field">
                <span>Phone Number</span>
                <input
                  autoComplete="tel"
                  maxLength={25}
                  onChange={(event) => setPhoneNumber(event.currentTarget.value)}
                  pattern="[+()0-9. -]{7,25}"
                  required
                  value={phoneNumber}
                />
              </label>
              <label className="vendor-field">
                <span>Business Name</span>
                <input
                  maxLength={160}
                  onChange={(event) => setBusinessName(event.currentTarget.value)}
                  required
                  value={businessName}
                />
              </label>
              <label className="vendor-field">
                <span>Business Category</span>
                <select
                  onChange={(event) => setCategory(event.currentTarget.value)}
                  required
                  value={category}
                >
                  <option value="">Choose a category</option>
                  <option value="Photography">Photography &amp; Videography</option>
                  <option value="Venues">Wedding Venues</option>
                  <option value="Decoration">Decoration &amp; Florist</option>
                  <option value="Catering">Catering Services</option>
                  <option value="Makeup">Makeup &amp; Styling</option>
                  <option value="Wedding Fashion">Wedding Fashion</option>
                </select>
              </label>
              <label className="vendor-field">
                <span>Business Location</span>
                <input
                  maxLength={200}
                  onChange={(event) => setLocation(event.currentTarget.value)}
                  required
                  value={location}
                />
              </label>
              <label className="vendor-field vendor-field-wide">
                <span>Business Description</span>
                <textarea
                  maxLength={5000}
                  onChange={(event) => setDescription(event.currentTarget.value)}
                  rows={5}
                  value={description}
                />
              </label>
            </div>

            <div className="vendor-logo-control">
              <span
                aria-hidden="true"
                className="vendor-logo-preview"
                style={
                  displayedLogo && !removeBusinessLogo
                    ? { backgroundImage: `url("${displayedLogo}")` }
                    : undefined
                }
              >
                {(!displayedLogo || removeBusinessLogo) && <Upload size={19} />}
              </span>
              <div>
                <strong>Business Logo</strong>
                <span>JPG, PNG, or WebP up to 2 MB</span>
              </div>
              <button
                className="vendor-button vendor-button-secondary"
                onClick={() => logoInput.current?.click()}
                type="button"
              >
                Change Logo
              </button>
              {profile.businessLogoUrl && (
                <button
                  className="vendor-remove-image"
                  onClick={() => {
                    setRemoveBusinessLogo(true);
                    setBusinessLogo(null);
                    setBusinessLogoPreview("");
                  }}
                  type="button"
                >
                  Remove
                </button>
              )}
              <input
                accept="image/jpeg,image/png,image/webp"
                aria-label="Upload business logo"
                className="vendor-visually-hidden"
                onChange={(event) => setImage(event, "logo")}
                ref={logoInput}
                type="file"
              />
            </div>

            <div className="vendor-form-actions">
              <button
                className="vendor-button vendor-button-secondary"
                onClick={resetProfile}
                type="button"
              >
                Cancel
              </button>
              <button
                className="vendor-button vendor-button-primary"
                disabled={isSaving}
                type="submit"
              >
                <Save aria-hidden="true" size={16} />
                {isSaving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>

          <section className="vendor-panel vendor-password-panel">
            <div>
              <span className="vendor-eyebrow">ACCOUNT SECURITY</span>
              <h2>Change Password</h2>
              <p>Update your password to keep your vendor account secure.</p>
            </div>
            <button
              className="vendor-button vendor-button-secondary"
              onClick={() => setPasswordFormOpen((open) => !open)}
              type="button"
            >
              <KeyRound aria-hidden="true" size={16} />
              {passwordFormOpen ? "Close" : "Change Password"}
            </button>
            {passwordFormOpen && (
              <form className="vendor-password-form" onSubmit={changePassword}>
                <label className="vendor-field">
                  <span>Current Password</span>
                  <input
                    autoComplete="current-password"
                    onChange={(event) =>
                      setCurrentPassword(event.currentTarget.value)
                    }
                    required
                    type="password"
                    value={currentPassword}
                  />
                </label>
                <label className="vendor-field">
                  <span>New Password</span>
                  <input
                    autoComplete="new-password"
                    minLength={8}
                    onChange={(event) => setNewPassword(event.currentTarget.value)}
                    required
                    type="password"
                    value={newPassword}
                  />
                </label>
                <label className="vendor-field">
                  <span>Confirm New Password</span>
                  <input
                    autoComplete="new-password"
                    onChange={(event) =>
                      setConfirmPassword(event.currentTarget.value)
                    }
                    required
                    type="password"
                    value={confirmPassword}
                  />
                </label>
                <button
                  className="vendor-button vendor-button-primary"
                  disabled={isChangingPassword}
                  type="submit"
                >
                  {isChangingPassword ? "Updating…" : "Update Password"}
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
