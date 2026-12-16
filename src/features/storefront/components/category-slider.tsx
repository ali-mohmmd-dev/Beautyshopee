"use client";

import { useCms, useSectionContent } from "../cms-context";
import { categoriesWithProducts } from "../cms-categories";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function CategorySlider() {
  const content = useSectionContent("category-slider");
  const categories = categoriesWithProducts(useCms());
  const pathname = usePathname();
  if (!categories.length) return null;

  return (
    <nav
      aria-label={content.text("aria-label-0", "Category navigation slider")}
      className="relative z-20 w-full border-y border-white/10 bg-black text-white"
    >
      <div className="mx-auto flex max-w-7xl items-center px-2 py-1 sm:px-4">
        <div className="flex flex-1 items-center gap-2 overflow-x-auto scroll-smooth px-1 py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((category) => {
            const href = "/categories/" + category.slug;
            const isActive = pathname === href;

            return (
              <Link
                key={category.id}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`shrink-0 border px-3.5 py-1 text-[11px] font-medium transition-colors duration-200 ${
                  isActive
                    ? "border-white bg-white text-black"
                    : "border-white/15 text-white/85 hover:border-white/40 hover:bg-white/10 hover:text-white"
                }`}
              >
                {category.data["name"]}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
