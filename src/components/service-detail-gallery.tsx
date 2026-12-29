"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type ServiceDetailGalleryProps = {
  images: string[];
  serviceName: string;
};

export function ServiceDetailGallery({
  images,
  serviceName,
}: ServiceDetailGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex];
  const thumbnailIndices = Array.from(
    { length: Math.min(3, Math.max(images.length - 1, 0)) },
    (_, index) => (activeIndex + index + 1) % images.length,
  );

  function showPreviousImage() {
    setActiveIndex((index) => (index - 1 + images.length) % images.length);
  }

  function showNextImage() {
    setActiveIndex((index) => (index + 1) % images.length);
  }

  return (
    <section
      aria-label={`${serviceName} photo gallery`}
      className="service-gallery"
    >
      <div className="service-gallery-main">
        <div
          aria-label={`${serviceName}, photo ${activeIndex + 1}`}
          className="service-gallery-main-image"
          role="img"
          style={{
            backgroundImage: activeImage ? `url("${activeImage}")` : undefined,
          }}
        />
        <button
          aria-label="Previous photo"
          className="service-gallery-arrow service-gallery-arrow-previous"
          onClick={showPreviousImage}
          type="button"
        >
          <ChevronLeft aria-hidden="true" size={20} />
        </button>
        <button
          aria-label="Next photo"
          className="service-gallery-arrow service-gallery-arrow-next"
          onClick={showNextImage}
          type="button"
        >
          <ChevronRight aria-hidden="true" size={20} />
        </button>
        <span aria-live="polite" className="service-gallery-counter">
          {activeIndex + 1} / {images.length}
        </span>
      </div>

      <div aria-label="More service photos" className="service-gallery-side">
        {thumbnailIndices.map((imageIndex) => (
          <button
            aria-label={`Show photo ${imageIndex + 1}`}
            className="service-gallery-thumbnail"
            key={imageIndex}
            onClick={() => setActiveIndex(imageIndex)}
            style={{ backgroundImage: `url("${images[imageIndex]}")` }}
            type="button"
          />
        ))}
      </div>
    </section>
  );
}
