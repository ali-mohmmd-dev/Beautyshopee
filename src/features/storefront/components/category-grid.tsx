"use client";

import { useCms, useSectionContent } from "../cms-context";
import Image from "next/image";

export function CategoryGrid() {
  const content = useSectionContent("category-grid");
  const records = useCms();
  const assignedCategoryIds = new Set(
    records.flatMap((record): string[] => {
      const categoryIds = record.data["categoryIds"];
      return record.kind === "products" && Array.isArray(categoryIds) ? categoryIds : [];
    }),
  );
  const categories = records
    .filter(
      (record) =>
        record.kind === "categories" &&
        assignedCategoryIds.has(record.id) &&
        record.data["image"]?.url,
    )
    .map((record) => ({
      name: record.data["name"] as string,
      image: record.data["image"].url as string,
      slug: record.slug,
      alt: record.data["image"].decorative ? "" : (record.data["image"].alt as string),
    }));
  if (!categories.length) return null;

  return (
    <section
      id="categories"
      className="mx-auto max-w-7xl overflow-x-clip px-4 py-10 sm:px-6 sm:py-20 lg:py-28"
    >
      <h2 className="font-display text-3xl font-medium sm:text-5xl">
        {content.text("text-0", "Shop by category")}
      </h2>

      <div className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-pl-4 px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-6 sm:mt-12 sm:gap-4 sm:scroll-pl-6 sm:px-6 lg:mx-0 lg:overflow-visible lg:scroll-pl-0 lg:px-0">
        {categories.map((category) => (
          <a
            key={category.slug}
            href={"/categories/" + category.slug}
            className="group relative w-[calc((100%-1.5rem)/2.2)] shrink-0 snap-start overflow-hidden sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-4rem)/5)]"
          >
            <Image
              src={category.image}
              width={800}
              height={800}
              alt={category.alt}
              sizes="(min-width: 1280px) 240px, (min-width: 1024px) 20vw, (min-width: 640px) 33vw, 45vw"
              className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:aspect-[3/4]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent" />
            <p className="absolute inset-x-3 bottom-3 text-center font-display text-2xl text-background sm:inset-x-5 sm:bottom-5 sm:text-3xl">
              {category.name}
            </p>
          </a>
        ))}
      </div>
    </section>
  );
}
