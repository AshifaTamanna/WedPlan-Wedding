"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ImagePlus, Plus, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { ApiError, apiRequest } from "@/lib/api";
import {
  getVendorSubscription,
  uploadVendorAsset,
  type VendorService,
  type VendorSubscription,
} from "@/lib/vendor-api";

const categories = [
  { value: "Photography", label: "Photography & Videography" },
  { value: "Venues", label: "Wedding Venues" },
  { value: "Decoration", label: "Decoration & Florist" },
  { value: "Catering", label: "Catering Services" },
  { value: "Makeup", label: "Makeup & Styling" },
  { value: "Wedding Fashion", label: "Wedding Fashion" },
];

type LocalImage = {
  file: File;
  previewUrl: string;
};

type ExistingImage = {
  assetId: string;
  url: string;
};

function isAvailability(
  value: string,
): value is VendorService["availability"] {
  return value === "active" || value === "paused" || value === "hidden";
}

export function VendorServiceForm({ serviceId }: { serviceId?: string }) {
  const router = useRouter();
  const params = useParams<{ serviceId?: string }>();
  const id = serviceId ?? params?.serviceId;
  const fileInput = useRef<HTMLInputElement>(null);
  const localImagesRef = useRef<LocalImage[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [priceBdt, setPriceBdt] = useState("");
  const [availability, setAvailability] = useState<VendorService["availability"]>("active");
  const [existingImages, setExistingImages] = useState<ExistingImage[]>([]);
  const [localImages, setLocalImages] = useState<LocalImage[]>([]);
  const [primaryImageKey, setPrimaryImageKey] = useState("");
  const [subscription, setSubscription] = useState<VendorSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(id));
  const [isSaving, setIsSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    localImagesRef.current = localImages;
  }, [localImages]);

  useEffect(
    () => () => {
      localImagesRef.current.forEach((image) =>
        URL.revokeObjectURL(image.previewUrl),
      );
    },
    [],
  );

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
      });

    if (id) {
      apiRequest<VendorService>(
        `/api/vendor/services/${encodeURIComponent(id)}`,
      )
        .then((service) => {
          if (!active) return;
          setName(service.name);
          setCategory(service.category);
          setDescription(service.description);
          setLocation(service.location);
          setPriceBdt(String(service.priceBdt));
          setAvailability(service.availability);
          const urls = [service.image, ...service.gallery];
          const images = service.imageAssetIds.map((assetId, index) => ({
            assetId,
            url: urls[index] ?? service.image,
          }));
          setExistingImages(images);
          if (images[0]) setPrimaryImageKey(`asset:${images[0].assetId}`);
        })
        .catch((requestError: unknown) => {
          if (active) {
            setError(
              requestError instanceof Error
                ? requestError.message
                : "This service could not be loaded.",
            );
          }
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [id]);

  function addImages(files: FileList | File[]) {
    const selected = Array.from(files);
    const remaining = 6 - existingImages.length - localImages.length;
    if (selected.length > remaining) {
      setError("A service can have up to six images.");
      return;
    }

    const invalid = selected.find(
      (file) =>
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 5 * 1024 * 1024,
    );
    if (invalid) {
      setError("Use JPG, PNG, or WebP images up to 5 MB each.");
      return;
    }

    setError("");
    const addedImages = selected.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    if (!primaryImageKey && existingImages.length === 0 && addedImages[0]) {
      setPrimaryImageKey(`file:${addedImages[0].previewUrl}`);
    }
    setLocalImages((current) => [...current, ...addedImages]);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.currentTarget.files) addImages(event.currentTarget.files);
    event.currentTarget.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    addImages(event.dataTransfer.files);
  }

  function removeLocalImage(index: number) {
    const removed = localImages[index];
    if (!removed) return;
    const removedKey = `file:${removed.previewUrl}`;
    const nextImages = localImages.filter(
      (_, currentIndex) => currentIndex !== index,
    );
    if (primaryImageKey === removedKey) {
      setPrimaryImageKey(
        existingImages[0]
          ? `asset:${existingImages[0].assetId}`
          : nextImages[0]
            ? `file:${nextImages[0].previewUrl}`
            : "",
      );
    }
    URL.revokeObjectURL(removed.previewUrl);
    setLocalImages(nextImages);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (existingImages.length + localImages.length < 1) {
      setError("Add at least one service image.");
      return;
    }
    if (!id && subscription?.serviceSlotsRemaining === 0) {
      setError("You have used all service slots on your current plan.");
      return;
    }

    setIsSaving(true);
    try {
      const uploadedImages = await Promise.all(
        localImages.map((image) => uploadVendorAsset(image.file)),
      );
      const orderedImages = [
        ...existingImages.map((image) => ({
          key: `asset:${image.assetId}`,
          assetId: image.assetId,
        })),
        ...uploadedImages.map((image, index) => ({
          key: `file:${localImages[index].previewUrl}`,
          assetId: image.assetId,
        })),
      ];
      const selectedPrimaryKey =
        primaryImageKey || orderedImages[0]?.key || "";
      const imageAssetIds = orderedImages
        .sort((left, right) => {
          if (left.key === selectedPrimaryKey) return -1;
          if (right.key === selectedPrimaryKey) return 1;
          return 0;
        })
        .map((image) => image.assetId);
      const body = {
        name: name.trim(),
        category,
        description: description.trim(),
        location: location.trim(),
        priceBdt: Number(priceBdt),
        availability,
        imageAssetIds,
      };
      await apiRequest<VendorService>(
        id
          ? `/api/vendor/services/${encodeURIComponent(id)}`
          : "/api/vendor/services",
        {
          method: id ? "PUT" : "POST",
          body: JSON.stringify(body),
        },
      );
      router.push("/vendor/services");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : requestError instanceof Error
            ? requestError.message
            : "The service could not be saved.",
      );
    } finally {
      setIsSaving(false);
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

  return (
    <div className="vendor-page vendor-service-editor-page">
      <section className="vendor-page-heading">
        <div>
          <span className="vendor-eyebrow">YOUR WEDPLAN PORTFOLIO</span>
          <h1>{id ? "Edit Service" : "Add New Service"}</h1>
          <p>
            {id
              ? "Update your listing details and keep your portfolio current."
              : "Introduce your work to couples planning their celebration."}
          </p>
        </div>
        <Link className="vendor-button vendor-button-secondary" href="/vendor/services">
          Cancel
        </Link>
      </section>

      <section className="vendor-slot-notice">
        <div>
          <strong>Service slots</strong>
          <span>
            {subscription
              ? subscription.currentPlan === "premium"
                ? `${subscription.serviceSlotsUsed} published · Unlimited Premium plan`
                : `${subscription.serviceSlotsUsed} of ${subscription.serviceLimit} used · Free plan`
              : "Loading subscription information…"}
          </span>
        </div>
        <Link href="/vendor/subscription">Manage subscription</Link>
      </section>

      <p className="vendor-review-notice">
        Your service will be reviewed before appearing publicly. Pending and rejected services remain hidden from customers.
      </p>

      {error && (
        <p aria-live="polite" className="vendor-notice is-error" role="alert">
          {error}
        </p>
      )}

      <form className="vendor-form" onSubmit={handleSubmit}>
        <section className="vendor-panel">
          <div className="vendor-form-section-heading">
            <span>01</span>
            <div>
              <h2>Basic Information</h2>
              <p>Tell couples what you offer and what makes it special.</p>
            </div>
          </div>
          <div className="vendor-form-grid">
            <label className="vendor-field">
              <span>Service Name</span>
              <input
                maxLength={140}
                onChange={(event) => setName(event.currentTarget.value)}
                placeholder="e.g. Garden Ceremony Photography"
                required
                value={name}
              />
            </label>
            <label className="vendor-field">
              <span>Service Category</span>
              <select
                onChange={(event) => setCategory(event.currentTarget.value)}
                required
                value={category}
              >
                <option value="">Choose a category</option>
                {categories.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
            <label className="vendor-field vendor-field-wide">
              <span>Description</span>
              <textarea
                maxLength={5000}
                onChange={(event) => setDescription(event.currentTarget.value)}
                placeholder="Describe your experience, packages, and what couples can expect."
                required
                rows={5}
                value={description}
              />
            </label>
          </div>
        </section>

        <section className="vendor-panel">
          <div className="vendor-form-section-heading">
            <span>02</span>
            <div>
              <h2>Pricing &amp; Location</h2>
              <p>Help couples understand your starting price and service area.</p>
            </div>
          </div>
          <div className="vendor-form-grid">
            <label className="vendor-field">
              <span>Starting Price (BDT)</span>
              <input
                inputMode="decimal"
                min="1"
                onChange={(event) => setPriceBdt(event.currentTarget.value)}
                placeholder="35000"
                required
                type="number"
                value={priceBdt}
              />
            </label>
            <label className="vendor-field">
              <span>Service Location</span>
              <input
                maxLength={200}
                onChange={(event) => setLocation(event.currentTarget.value)}
                placeholder="Dhaka, Bangladesh"
                required
                value={location}
              />
            </label>
            <label className="vendor-field">
              <span>Availability</span>
              <select onChange={(event) => {
                const value = event.currentTarget.value;
                if (isAvailability(value)) setAvailability(value);
              }} value={availability}>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="hidden">Hidden</option>
              </select>
            </label>
          </div>
        </section>

        <section className="vendor-panel">
          <div className="vendor-form-section-heading">
            <span>03</span>
            <div>
              <h2>Service Gallery</h2>
              <p>Add one to six JPG, PNG, or WebP images, up to 5 MB each.</p>
            </div>
          </div>
          <div
            className={`vendor-upload-zone${isDragging ? " is-dragging" : ""}`}
            onDragEnter={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(event) => {
              const target = event.relatedTarget;
              if (!(target instanceof Node) || !event.currentTarget.contains(target)) {
                setIsDragging(false);
              }
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
          >
            <ImagePlus aria-hidden="true" size={25} />
            <strong>Drop your images here</strong>
            <span>or choose from your device</span>
            <button
              className="vendor-button vendor-button-secondary"
              onClick={() => fileInput.current?.click()}
              type="button"
            >
              <Plus aria-hidden="true" size={16} />
              Select images
            </button>
            <input
              accept="image/jpeg,image/png,image/webp"
              aria-label="Upload service gallery images"
              className="vendor-visually-hidden"
              multiple
              onChange={handleFileChange}
              ref={fileInput}
              type="file"
            />
          </div>
          {(existingImages.length > 0 || localImages.length > 0) && (
            <div className="vendor-image-grid">
              {existingImages.map((image) => (
                <div className="vendor-image-preview" key={image.assetId}>
                  <span
                    aria-hidden="true"
                    style={{ backgroundImage: `url("${image.url}")` }}
                  />
                  {primaryImageKey === `asset:${image.assetId}` ? (
                    <small>Primary image</small>
                  ) : (
                    <button
                      className="vendor-set-primary"
                      onClick={() => setPrimaryImageKey(`asset:${image.assetId}`)}
                      type="button"
                    >
                      Set as cover
                    </button>
                  )}
                  <button
                    aria-label="Remove existing image"
                    onClick={() => {
                      const next = existingImages.filter(
                        (item) => item.assetId !== image.assetId,
                      );
                      if (primaryImageKey === `asset:${image.assetId}`) {
                        setPrimaryImageKey(
                          next[0]
                            ? `asset:${next[0].assetId}`
                            : localImages[0]
                              ? `file:${localImages[0].previewUrl}`
                              : "",
                        );
                      }
                      setExistingImages(next);
                    }}
                    type="button"
                  >
                    <X aria-hidden="true" size={15} />
                  </button>
                </div>
              ))}
              {localImages.map((image, index) => (
                <div className="vendor-image-preview" key={`${image.file.name}-${index}`}>
                  <span
                    aria-hidden="true"
                    style={{ backgroundImage: `url("${image.previewUrl}")` }}
                  />
                  {primaryImageKey === `file:${image.previewUrl}` ? (
                    <small>Primary image</small>
                  ) : (
                    <button
                      className="vendor-set-primary"
                      onClick={() =>
                        setPrimaryImageKey(`file:${image.previewUrl}`)
                      }
                      type="button"
                    >
                      Set as cover
                    </button>
                  )}
                  <button
                    aria-label={`Remove ${image.file.name}`}
                    onClick={() => removeLocalImage(index)}
                    type="button"
                  >
                    <X aria-hidden="true" size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="vendor-primary-image-help">
            The first image will be shown as your service cover.
          </p>
        </section>

        <div className="vendor-form-actions">
          <Link className="vendor-button vendor-button-secondary" href="/vendor/services">
            Cancel
          </Link>
          <button
            className="vendor-button vendor-button-primary"
            disabled={isSaving || (!id && subscription?.serviceSlotsRemaining === 0)}
            type="submit"
          >
            {isSaving
              ? "Submitting…"
              : id
                ? "Save Changes"
                : "Submit for Approval"}
          </button>
        </div>
      </form>
    </div>
  );
}
