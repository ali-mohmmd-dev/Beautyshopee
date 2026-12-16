"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Product } from "../catalog";
import { variantName, variantPrimaryImage, type ProductVariant } from "../product-variants";
import { useShop } from "../shop-provider";

export function VariantPicker({ product, variant }: { product: Product; variant: ProductVariant }) {
  const variants = product.cmsVariants ?? [];
  const track = useRef<HTMLUListElement>(null);
  const current = useRef<HTMLLIElement>(null);
  const { add, openCart } = useShop();

  useEffect(() => {
    const row = track.current;
    const card = current.current;
    if (!row || !card) return;
    const rowBounds = row.getBoundingClientRect();
    const cardBounds = card.getBoundingClientRect();
    if (cardBounds.left < rowBounds.left) row.scrollLeft += cardBounds.left - rowBounds.left;
    const rightEdge = rowBounds.left + row.clientWidth;
    if (cardBounds.right > rightEdge) row.scrollLeft += cardBounds.right - rightEdge;
  }, [variant.sku]);

  function scroll(direction: number) {
    const row = track.current;
    const item = row?.firstElementChild;
    if (!row || !item) return;
    row.scrollBy({
      left:
        direction *
        (item.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap)),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <div>
      <button
        type="button"
        disabled={variant.stock <= 0}
        onClick={() => {
          add(variant.sku);
          openCart();
        }}
        className="min-h-11 w-full bg-foreground px-6 py-4 text-sm text-background disabled:opacity-50"
      >
        {variant.stock > 0 ? "Add to cart" : "Out of stock"}
      </button>
      {variants.length > 1 && (
        <section className="mt-4 min-w-0" aria-labelledby="product-variants-title">
          <div className="flex items-center justify-between">
            <h2 id="product-variants-title" className="text-sm font-medium">
              Variants
            </h2>
            {variants.length > 5 && (
              <div className="flex">
                <button
                  type="button"
                  className="touch-target"
                  aria-label="Previous variant"
                  aria-controls="product-variants"
                  onClick={() => scroll(-1)}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="touch-target"
                  aria-label="Next variant"
                  aria-controls="product-variants"
                  onClick={() => scroll(1)}
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
          <ul
            id="product-variants"
            ref={track}
            className="mt-2 flex w-full min-w-0 snap-x snap-mandatory gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain"
          >
            {variants.map((item, index) => {
              const selected = variant.sku === item.sku;
              const label = variantName(item) || `Variant ${index + 1}`;
              const image = variantPrimaryImage(item)?.url || product.image;
              return (
                <li
                  key={item.sku}
                  ref={selected ? current : undefined}
                  className="w-[calc((100%-2rem)/5)] shrink-0 snap-start"
                >
                  <Link
                    aria-current={selected ? "page" : undefined}
                    href={{ pathname: "/products/" + product.id, query: { variant: item.sku } }}
                    scroll={false}
                    prefetch={false}
                    className="block text-center text-xs focus-visible:outline-2 focus-visible:-outline-offset-2"
                  >
                    <div
                      className={`relative aspect-square bg-secondary ${selected ? "ring-2 ring-inset ring-foreground" : ""}`}
                    >
                      {image && (
                        <Image
                          src={image}
                          alt=""
                          fill
                          sizes="(min-width: 1280px) 112px, (min-width: 1024px) 10vw, 20vw"
                          className="object-cover p-0.5"
                        />
                      )}
                    </div>
                    <span className="mt-1 block break-words">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
