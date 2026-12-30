"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth";
import {
  getAdminProfile,
  updateAdminProfile,
  uploadAdminProfileImage,
  type AdminProfile,
} from "@/lib/admin-api";

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AdminProfileSettings() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftPhone, setDraftPhone] = useState("");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    let active = true;
    getAdminProfile()
      .then((nextProfile) => {
        if (!active) return;
        setProfile(nextProfile);
        setDraftName(nextProfile.name);
        setDraftPhone(nextProfile.phoneNumber);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Profile could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function cancelEditing() {
    setDraftName(profile?.name ?? "");
    setDraftPhone(profile?.phoneNumber ?? "");
    setEditing(false);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setError("");
    setNotice("");
    if (!draftName.trim()) {
      setError("Enter a full name.");
      return;
    }
    if (draftName.trim().length > 120) {
      setError("Full name must be 120 characters or fewer.");
      return;
    }
    if (draftPhone.trim().length > 40) {
      setError("Phone number must be 40 characters or fewer.");
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await updateAdminProfile({
        name: draftName.trim(),
        phoneNumber: draftPhone.trim(),
        image: profile.image,
      });
      setProfile(updated);
      setDraftName(updated.name);
      setDraftPhone(updated.phoneNumber);
      setEditing(false);
      setNotice("Profile information updated successfully.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Profile could not be updated.",
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function uploadImage(file: File) {
    setError("");
    setNotice("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Profile image must be 5 MB or smaller.");
      return;
    }
    setUploadingImage(true);
    try {
      const uploaded = await uploadAdminProfileImage(file);
      setProfile((current) =>
        current ? { ...current, image: uploaded.url } : current,
      );
      setNotice("Profile image updated successfully.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Profile image could not be uploaded.",
      );
    } finally {
      setUploadingImage(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!currentPassword) {
      setError("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation password do not match.");
      return;
    }
    setChangingPassword(true);
    try {
      const { error: passwordError } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });
      if (passwordError) {
        setError(passwordError.message ?? "Password could not be changed.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNotice("Password changed successfully.");
    } catch (passwordLoadError) {
      setError(
        passwordLoadError instanceof Error
          ? passwordLoadError.message
          : "Password could not be changed.",
      );
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading) {
    return (
      <div aria-busy="true" className="admin-profile-loading">
        <div className="admin-profile-heading-skeleton" />
        <div className="admin-profile-layout-skeleton">
          <div />
          <div />
        </div>
      </div>
    );
  }

  return (
    <div className="admin-profile-page">
      <section className="admin-profile-heading">
        <div>
          <span className="admin-eyebrow">ACCOUNT SETTINGS</span>
          <h1>Profile Settings</h1>
          <p>Manage your administrator profile and account security.</p>
        </div>
        <span className="admin-administrator-badge">
          <CheckCircle2 aria-hidden="true" size={15} />
          Administrator
        </span>
      </section>

      {(notice || error) && (
        <div
          aria-live="polite"
          className={`admin-profile-notice${error ? " is-error" : ""}`}
          role={error ? "alert" : "status"}
        >
          <span>{error || notice}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => {
              setError("");
              setNotice("");
            }}
            type="button"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="admin-profile-layout">
        <section className="admin-profile-card">
          <span
            aria-label={`${profile?.name ?? "Administrator"} profile image`}
            className="admin-profile-avatar"
            style={
              profile?.image
                ? { backgroundImage: `url("${profile.image}")` }
                : undefined
            }
          >
            {!profile?.image && initials(profile?.name ?? "Administrator")}
          </span>
          <h2>{profile?.name ?? "Administrator"}</h2>
          <p>{profile?.email}</p>
          <span className="admin-profile-role">
            <ShieldCheck aria-hidden="true" size={13} />
            Administrator
          </span>
          <button
            className="admin-profile-upload"
            disabled={uploadingImage}
            onClick={() => fileRef.current?.click()}
            type="button"
          >
            <Upload aria-hidden="true" size={14} />
            {uploadingImage ? "Uploading..." : "Change Photo"}
          </button>
          <input
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadImage(file);
            }}
            ref={fileRef}
            type="file"
          />
        </section>

        <section className="admin-profile-personal">
          <div className="admin-profile-section-heading">
            <div>
              <span className="admin-eyebrow">PERSONAL INFORMATION</span>
              <h2>Profile Details</h2>
            </div>
            {!editing && (
              <button
                className="admin-button admin-button-secondary"
                onClick={() => setEditing(true)}
                type="button"
              >
                Edit Profile
              </button>
            )}
          </div>
          {editing ? (
            <form className="admin-profile-form" onSubmit={saveProfile}>
              <label>
                <span>Full Name</span>
                <input
                  maxLength={120}
                  onChange={(event) => setDraftName(event.target.value)}
                  required
                  value={draftName}
                />
              </label>
              <label>
                <span>Email Address</span>
                <input readOnly value={profile?.email ?? ""} />
              </label>
              <label>
                <span>Phone Number</span>
                <input
                  maxLength={40}
                  onChange={(event) => setDraftPhone(event.target.value)}
                  placeholder="Enter phone number"
                  value={draftPhone}
                />
              </label>
              <label>
                <span>Account Role</span>
                <input readOnly value="Admin" />
              </label>
              <label>
                <span>Account Created</span>
                <input readOnly value={formatDate(profile?.createdAt ?? null)} />
              </label>
              <div className="admin-profile-form-actions">
                <button
                  className="admin-button admin-button-secondary"
                  disabled={savingProfile}
                  onClick={cancelEditing}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="admin-button admin-button-primary"
                  disabled={savingProfile}
                  type="submit"
                >
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <dl className="admin-profile-details-grid">
              <div>
                <dt>Full Name</dt>
                <dd>{profile?.name}</dd>
              </div>
              <div>
                <dt>Email Address</dt>
                <dd>{profile?.email}</dd>
              </div>
              <div>
                <dt>Phone Number</dt>
                <dd>{profile?.phoneNumber || "Not provided"}</dd>
              </div>
              <div>
                <dt>Account Role</dt>
                <dd>Admin</dd>
              </div>
              <div>
                <dt>Account Created</dt>
                <dd>{formatDate(profile?.createdAt ?? null)}</dd>
              </div>
            </dl>
          )}
        </section>
      </div>

      <section className="admin-profile-security">
        <div className="admin-profile-section-heading">
          <div>
            <span className="admin-eyebrow">SECURITY</span>
            <h2>Change Password</h2>
          </div>
          <LockKeyhole aria-hidden="true" size={20} />
        </div>
        <form className="admin-password-form" onSubmit={submitPassword}>
          <label>
            <span>Current Password</span>
            <span className="admin-password-input">
              <input
                autoComplete="current-password"
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
              />
              <button
                aria-label={showCurrent ? "Hide current password" : "Show current password"}
                onClick={() => setShowCurrent((visible) => !visible)}
                type="button"
              >
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </span>
          </label>
          <label>
            <span>New Password</span>
            <span className="admin-password-input">
              <input
                autoComplete="new-password"
                minLength={8}
                onChange={(event) => setNewPassword(event.target.value)}
                required
                type={showNew ? "text" : "password"}
                value={newPassword}
              />
              <button
                aria-label={showNew ? "Hide new password" : "Show new password"}
                onClick={() => setShowNew((visible) => !visible)}
                type="button"
              >
                {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </span>
          </label>
          <label>
            <span>Confirm New Password</span>
            <span className="admin-password-input">
              <input
                autoComplete="new-password"
                minLength={8}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
              />
              <button
                aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"}
                onClick={() => setShowConfirm((visible) => !visible)}
                type="button"
              >
                {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </span>
          </label>
          <button
            className="admin-button admin-button-primary"
            disabled={changingPassword}
            type="submit"
          >
            {changingPassword ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>
    </div>
  );
}
