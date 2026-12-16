"use client";

import { useCms, useSectionContent } from "../cms-context";
import { categoriesWithProducts } from "../cms-categories";
import Image from "next/image";
import { HomeCarousel } from "./home-carousel";

export function CategoryGrid() {
  const content = useSectionContent("category-grid");
  const categories = categoriesWithProducts(useCms())
    .filter((record) => record.data["image"]?.url)
    .map((record) => ({
      name: record.data["name"] as string,
      image: record.data["image"].url as string,
      slug: record.slug,
      alt: record.data["image"].decorative ? "" : (record.data["image"].alt as string),
    }));
  if (!categories.length) return null;

  return (
    <HomeCarousel
      id="categories"
      heading={content.text("text-0", "Shop by category")}
      itemLabel="category"
      itemCount={categories.length}
      className="py-10 sm:py-20 lg:py-28"
      trackClassName="mt-5 gap-3 sm:mt-12 sm:gap-4"
    >
      {categories.map((category) => (
        <a
          key={category.slug}
          href={"/categories/" + category.slug}
          className="group relative w-[calc((100%-1.5rem)/2.2)] shrink-0 snap-start overflow-hidden focus-visible:outline-offset-[-2px] sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-4rem)/5)]"
        >
          <Image
            src={category.image}
            width={800}
            height={800}
            alt={category.alt}
            sizes="(min-width: 1280px) 234px, (min-width: 1024px) 20vw, (min-width: 640px) 33vw, 45vw"
            className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:aspect-[3/4]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent" />
          <p className="absolute inset-x-3 bottom-3 text-center font-display text-2xl text-background sm:inset-x-5 sm:bottom-5 sm:text-3xl">
            {category.name}
          </p>
        </a>
      ))}
    </HomeCarousel>
  );
}
