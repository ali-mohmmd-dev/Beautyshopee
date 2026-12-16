"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export function HomeCarousel({
  id,
  heading,
  itemLabel,
  itemCount,
  className,
  trackClassName,
  actions,
  list = false,
  children,
}: {
  id: string;
  heading: string;
  itemLabel: string;
  itemCount: number;
  className: string;
  trackClassName: string;
  actions?: ReactNode;
  list?: boolean;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement | HTMLUListElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: false });
  const updateEdges = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const previous = element.scrollLeft > 1;
    const next = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
    setEdges((current) =>
      current.previous === previous && current.next === next ? current : { previous, next },
    );
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    updateEdges();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateEdges);
      return () => window.removeEventListener("resize", updateEdges);
    }
    const observer = new ResizeObserver(updateEdges);
    observer.observe(element);
    return () => observer.disconnect();
  }, [itemCount, updateEdges]);

  function scroll(direction: -1 | 1) {
    const element = track.current;
    const first = element?.firstElementChild;
    if (!element || !first) return;
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({
      left: direction * (first.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  const headingId = id + "-title";
  const trackId = id + "-slides";
  const Track = list ? "ul" : "div";

  return (
    <section id={id} aria-labelledby={headingId} className={className}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 sm:px-6">
        <h2 id={headingId} className="font-display text-3xl font-medium sm:text-5xl">
          {heading}
        </h2>
        <div className="ml-auto flex items-center gap-4">
          {actions}
          {itemCount > 1 && (
            <div className="flex shrink-0 gap-1">
              <button
                type="button"
                aria-label={"Previous " + itemLabel}
                aria-controls={trackId}
                disabled={!edges.previous}
                onClick={() => scroll(-1)}
                className="touch-target hover:bg-accent disabled:opacity-30"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={"Next " + itemLabel}
                aria-controls={trackId}
                disabled={!edges.next}
                onClick={() => scroll(1)}
                className="touch-target hover:bg-accent disabled:opacity-30"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
      <Track
        id={trackId}
        ref={(element: HTMLDivElement | HTMLUListElement | null) => {
          track.current = element;
        }}
        onScroll={updateEdges}
        className={`home-carousel-track flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${trackClassName}`}
      >
        {children}
      </Track>
    </section>
  );
}
