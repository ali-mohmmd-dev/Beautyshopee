"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Product } from "../catalog";

const slideInterval = 5000;
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

export function ProductImageSlider({
  image,
  images,
  name,
}: {
  image: Product["image"];
  images?: Product["cmsImages"];
  name: string;
}) {
  const slides = images?.length
    ? images
    : [{ url: image, alt: name, caption: "", imageText: "", decorative: false }];
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    prefersReducedMotion,
    () => false,
  );
  const count = slides.length;
  const activeIndex = index % count;
  const activeSlide = slides[activeIndex];
  const playing = autoplay ?? !reducedMotion;

  useEffect(() => {
    if (count < 2 || !playing || hovered) return;
    const timer = window.setTimeout(
      () => setIndex((current) => (current + 1) % count),
      slideInterval,
    );
    return () => window.clearTimeout(timer);
  }, [count, hovered, index, playing]);

  const controlClass =
    "inline-flex size-11 items-center justify-center rounded-full hover:bg-secondary";

  return (
    <div
      className="min-w-0"
      role={count > 1 ? "region" : undefined}
      aria-label={count > 1 ? "Product images" : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="overflow-hidden bg-secondary">
        <div
          className="flex transition-transform duration-500 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides.map((slide, slideIndex) => (
            <div
              key={slideIndex}
              className="w-full shrink-0"
              aria-hidden={slideIndex !== activeIndex}
            >
              <Image
                src={slide.url}
                alt={slide.decorative ? "" : slide.alt || name}
                width={1200}
                height={1200}
                sizes="(min-width: 1280px) 585px, (min-width: 1024px) 50vw, 100vw"
                loading={slideIndex === 0 ? "eager" : "lazy"}
                fetchPriority={slideIndex === 0 ? "high" : undefined}
                className="aspect-[5/4] w-full object-cover sm:aspect-square"
              />
            </div>
          ))}
        </div>
      </div>
      {count > 1 && (
        <div className="mt-2 flex items-center justify-center gap-2">
          <button
            type="button"
            className={controlClass}
            aria-label={playing ? "Pause image slideshow" : "Play image slideshow"}
            onClick={() => setAutoplay(!playing)}
          >
            {playing ? (
              <Pause size={16} aria-hidden="true" />
            ) : (
              <Play size={16} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className={controlClass}
            aria-label="Previous image"
            onClick={() => setIndex((current) => (current + count - 1) % count)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span
            className="min-w-12 text-center text-sm tabular-nums"
            aria-live={playing && !hovered ? "off" : "polite"}
          >
            <span className="sr-only">Image </span>
            {activeIndex + 1} / {count}
          </span>
          <button
            type="button"
            className={controlClass}
            aria-label="Next image"
            onClick={() => setIndex((current) => (current + 1) % count)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      )}
      {activeSlide?.caption && <p className="mt-2 text-sm">{activeSlide.caption}</p>}
      {activeSlide?.imageText && (
        <p className="mt-2 text-sm text-muted-foreground">{activeSlide.imageText}</p>
      )}
    </div>
  );
}
