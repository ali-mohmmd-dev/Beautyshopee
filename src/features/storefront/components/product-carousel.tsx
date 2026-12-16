"use client";

import { useCatalog, useCms, useSectionContent } from "../cms-context";
import Link from "next/link";
import { PRODUCTS } from "../catalog";
import { HomeCarousel } from "./home-carousel";
import { ProductSlides } from "./product-slider";

export function ProductCarousel() {
  const content = useSectionContent("product-carousel");

  const records = useCms();
  const catalog = useCatalog(PRODUCTS);
  const featuredIds = records
    .filter((record) => record.kind === "products" && record.data["featured"])
    .map((record) => record.slug);
  const featured = records.length
    ? catalog.filter((product) => featuredIds.includes(product.id))
    : catalog;
  return (
    <HomeCarousel
      id="featured"
      heading={content.text("text-0", "Featured this week")}
      itemLabel="product"
      itemCount={featured.length}
      className="pb-10 sm:pb-20 lg:pb-28"
      trackClassName="mt-5 gap-3 sm:mt-12 sm:gap-6"
      actions={
        <Link
          href={content.text("href-1", "/products")}
          className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 sm:min-h-0 sm:text-xs"
        >
          {content.text("text-2", "View all products")}
        </Link>
      }
    >
      <ProductSlides
        products={featured}
        className="lg:w-[calc((100%-4.5rem)/4)]"
        sizes="(min-width: 1280px) 290px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
      />
    </HomeCarousel>
  );
}
