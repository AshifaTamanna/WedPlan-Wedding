"use client";

import {
  Camera,
  Check,
  LockKeyhole,
  Save,
  UserRound,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { authClient } from "@/lib/auth";

function readPhoto(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read this photo."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read this photo."));
    reader.readAsDataURL(file);
  });
}

export function CustomerProfileSettings() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  if (!user) {
    return (
      <div aria-busy="true" className="customer-dashboard-content">
        <div className="customer-dashboard-skeleton customer-skeleton-heading" />
        <div className="customer-dashboard-skeleton customer-profile-skeleton" />
      </div>
    );
  }

  return <CustomerProfileForm key={user.id} user={user} />;
}

function CustomerProfileForm({
  user,
}: {
  user: NonNullable<ReturnType<typeof authClient.useSession>["data"]>["user"];
}) {
  const photoInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user.name);
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [photo, setPhoto] = useState<string | null | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeIsError, setNoticeIsError] = useState(false);
  const [passwordFormOpen, setPasswordFormOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const displayedPhoto = photo === undefined ? user?.image : photo;

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    setNotice("");
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setNoticeIsError(true);
      setNotice("Choose a JPG or PNG image.");
      event.currentTarget.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setNoticeIsError(true);
      setNotice("Profile photos must be 2 MB or smaller.");
      event.currentTarget.value = "";
      return;
    }
    readPhoto(file)
      .then(setPhoto)
      .catch((error) => {
        setNoticeIsError(true);
        setNotice(error instanceof Error ? error.message : "Could not read this photo.");
      });
  }

  function resetProfile() {
    setName(user.name);
    setPhoneNumber(user.phoneNumber ?? "");
    setAddress(user.address ?? "");
    setPhoto(undefined);
    setNotice("");
    if (photoInput.current) photoInput.current.value = "";
  }

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setNotice("");
    setNoticeIsError(false);
    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        address: address.trim(),
        ...(photo !== undefined ? { image: photo } : {}),
      });
      if (error) {
        setNoticeIsError(true);
        setNotice(error.message ?? "Your profile could not be saved.");
        return;
      }
      setNotice("Your profile has been updated.");
      setPhoto(undefined);
    } catch (error) {
      setNoticeIsError(true);
      setNotice(
        error instanceof Error ? error.message : "Your profile could not be saved.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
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
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
      });
      if (error) {
        setNoticeIsError(true);
        setNotice(error.message ?? "Your password could not be changed.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordFormOpen(false);
      setNotice("Your password has been changed.");
    } catch (error) {
      setNoticeIsError(true);
      setNotice(
        error instanceof Error ? error.message : "Your password could not be changed.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  }

  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="customer-dashboard-content customer-profile-page">
      <section className="customer-page-heading">
        <div>
          <span className="customer-section-kicker">YOUR ACCOUNT</span>
          <h1>Profile Settings</h1>
          <p>Keep your contact details up to date for your wedding vendors.</p>
        </div>
      </section>

      {notice && (
        <p
          aria-live="polite"
          className={`customer-notice ${noticeIsError ? "is-error" : "is-success"}`}
          role={noticeIsError ? "alert" : "status"}
        >
          {noticeIsError ? null : <Check aria-hidden="true" size={17} />}
          {notice}
        </p>
      )}

      <div className="customer-profile-layout">
        <section
          aria-label="Customer profile photo"
          className="customer-profile-photo-card"
        >
          <span
            aria-hidden="true"
            className="customer-profile-photo"
            style={
              displayedPhoto
                ? { backgroundImage: `url("${displayedPhoto}")` }
                : undefined
            }
          >
            {!displayedPhoto && initials}
          </span>
          <span className="customer-profile-card-eyebrow">WEDPLAN MEMBER</span>
          <h2>{user.name}</h2>
          <p className="customer-profile-role">
            {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Account
          </p>
          <div className="customer-photo-actions">
            <button
              className="customer-secondary-button"
              onClick={() => photoInput.current?.click()}
              type="button"
            >
              <Camera aria-hidden="true" size={15} />
              Change Photo
            </button>
            {displayedPhoto && (
              <button
                className="customer-filter-clear"
                onClick={() => setPhoto(null)}
                type="button"
              >
                Remove
              </button>
            )}
          </div>
          <p className="customer-profile-photo-help">JPG or PNG, up to 2 MB.</p>
          <input
            accept="image/jpeg,image/png"
            aria-label="Choose profile photo"
            className="customer-photo-input"
            onChange={handlePhotoChange}
            ref={photoInput}
            type="file"
          />
          <span aria-hidden="true" className="customer-profile-flower">
            ✳
          </span>
        </section>

        <div className="customer-profile-main">
          <section
            aria-labelledby="profile-details-heading"
            className="customer-profile-card"
          >
            <div className="customer-profile-card-heading">
              <span className="customer-profile-heading-icon">
                <UserRound aria-hidden="true" size={19} />
              </span>
              <div>
                <h2 id="profile-details-heading">Personal Information</h2>
                <p>Your profile is only editable by you.</p>
              </div>
            </div>

            <form
              className="customer-profile-form"
              onSubmit={handleProfileSave}
            >
              <div className="customer-profile-fields">
                <label>
                  Full Name
                  <input
                    autoComplete="name"
                    onChange={(event) => setName(event.target.value)}
                    required
                    value={name}
                  />
                </label>
                <label>
                  Email Address
                  <input autoComplete="email" readOnly value={user.email} />
                  <span className="customer-field-help">
                    Email changes require verification and are not available here.
                  </span>
                </label>
                <label>
                  Phone Number
                  <input
                    autoComplete="tel"
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    placeholder="Add your phone number"
                    type="tel"
                    value={phoneNumber}
                  />
                </label>
                <label className="customer-profile-address">
                  Address
                  <textarea
                    autoComplete="street-address"
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Add your address"
                    rows={3}
                    value={address}
                  />
                </label>
              </div>

              <div className="customer-profile-form-actions">
                <button
                  className="customer-secondary-button"
                  disabled={isSaving}
                  onClick={resetProfile}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="customer-primary-button"
                  disabled={isSaving || !name.trim()}
                  type="submit"
                >
                  <Save aria-hidden="true" size={16} />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>

          <section
            aria-labelledby="change-password-heading"
            className="customer-profile-card"
          >
            <div className="customer-profile-card-heading">
              <span className="customer-profile-heading-icon">
                <LockKeyhole aria-hidden="true" size={19} />
              </span>
              <div>
                <h2 id="change-password-heading">Password &amp; Security</h2>
                <p>Choose a strong password to protect your account.</p>
              </div>
            </div>
            {!passwordFormOpen ? (
              <button
                className="customer-secondary-button"
                onClick={() => setPasswordFormOpen(true)}
                type="button"
              >
                Change Password
              </button>
            ) : (
              <form
                className="customer-password-form"
                onSubmit={handlePasswordChange}
              >
                <label>
                  Current Password
                  <input
                    autoComplete="current-password"
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    required
                    type="password"
                    value={currentPassword}
                  />
                </label>
                <label>
                  New Password
                  <input
                    autoComplete="new-password"
                    minLength={8}
                    onChange={(event) => setNewPassword(event.target.value)}
                    required
                    type="password"
                    value={newPassword}
                  />
                </label>
                <label>
                  Confirm New Password
                  <input
                    autoComplete="new-password"
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    type="password"
                    value={confirmPassword}
                  />
                </label>
                <div className="customer-profile-form-actions">
                  <button
                    className="customer-secondary-button"
                    disabled={isChangingPassword}
                    onClick={() => setPasswordFormOpen(false)}
                    type="button"
                  >
                    Cancel
                  </button>
                  <button
                    className="customer-primary-button"
                    disabled={isChangingPassword}
                    type="submit"
                  >
                    {isChangingPassword ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
