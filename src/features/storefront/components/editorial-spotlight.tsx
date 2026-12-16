"use client";

import { useCatalog, useCms, useSectionContent } from "../cms-context";
import Image from "next/image";
import Link from "next/link";
import { ParallaxImage } from "./parallax-image";
import { inr, CATALOG } from "../catalog";
import { useShop } from "../shop-provider";

export function EditorialSpotlight() {
  const content = useSectionContent("editorial-spotlight");
  const records = useCms();
  const home = records.find((record) => record.kind === "pages" && record.slug === "home");
  const selection = home?.data["spotlightProductId"];
  const slug =
    selection === undefined
      ? "silk-lip-oil"
      : records.find((record) => record.kind === "products" && record.id === selection)?.slug;
  const product = useCatalog(CATALOG).find((item) => item.id === slug);
  const availableVariant = product?.cmsVariants?.find((variant) => variant.stock > 0);
  const productImage = product?.cmsImages?.[0];
  const { add } = useShop();

  return (
    <section className="relative flex min-h-[22rem] items-end overflow-hidden p-4 sm:block sm:h-[70vh] sm:p-0 lg:h-[85vh]">
      <ParallaxImage className="absolute inset-0 h-full w-full" speed={0.14}>
        <Image
          src={content.image(
            "src-0",
            "https://images.unsplash.com/photo-1654969038161-ebd30ff4f73d?auto=format&fit=crop&w=1920&q=80",
          )}
          alt={content.imageAlt("src-0", content.text("alt-1", "Model applying cream blush"))}
          fill
          sizes="100vw"
          className="object-cover"
        />
      </ParallaxImage>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-foreground/50 to-transparent" />
      {product && (
        <div className="relative ml-auto w-full max-w-80 border bg-card/90 p-4 backdrop-blur-md hairline sm:absolute sm:bottom-10 sm:right-10 sm:w-72 sm:bg-card/70 sm:p-5">
          <div className="flex items-center gap-4">
            {product.image && (
              <Image
                src={product.image}
                alt={productImage?.decorative ? "" : productImage?.alt || product.name}
                width={56}
                height={56}
                loading="lazy"
                className="h-14 w-14 object-cover"
              />
            )}
            <div>
              <p className="text-[10px] text-muted-foreground">{product.name}</p>
              <p className="mt-1 font-display text-2xl">{inr(product.price)}</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link
              href={`/products/${product.id}`}
              className="flex min-h-11 items-center justify-center border py-2 text-center text-xs font-medium hairline hover:bg-accent sm:min-h-0 sm:text-[10px]"
            >
              {content.text("text-5", "Discover")}
            </Link>
            <button
              type="button"
              disabled={Boolean(product.cmsVariants?.length && !availableVariant)}
              onClick={() => add(availableVariant?.sku ?? product.id)}
              className="min-h-11 bg-foreground py-2 text-xs font-medium text-background hover:opacity-85 sm:min-h-0 sm:text-[10px]"
            >
              {content.text("text-6", "Quick add")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
