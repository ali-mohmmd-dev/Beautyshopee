"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Leaf } from "lucide-react";
import { useCms } from "../cms-context";
import { concernSectionSettings, homeConcerns } from "../concerns";
import { HomeCarousel } from "./home-carousel";
export function ShopByConcern() {
  const records = useCms();
  const config = concernSectionSettings(records);
  const concerns = homeConcerns(records);
  if (!concerns.length) return null;
  return (
    <HomeCarousel
      id="shop-by-concern"
      heading={config.heading}
      itemLabel="concern"
      itemCount={concerns.length}
      className="pb-10 sm:pb-20 lg:pb-28"
      trackClassName="mt-5 gap-3 pb-2 sm:mt-10 sm:gap-6"
      list
    >
      {concerns.map((concern) => {
        const image = concern.data["image"];
        return (
          <li
            key={concern.id}
            className="w-[calc((100%-1.5rem)/2.5)] shrink-0 snap-start sm:w-[calc((100%-3rem)/3)] lg:w-[calc((100%-4.5rem)/4)]"
          >
            <Link
              href={"/concerns/" + concern.slug}
              className="group block focus-visible:outline-offset-[-2px]"
            >
              {image?.url ? (
                <div className="overflow-hidden bg-secondary">
                  <Image
                    src={image.url}
                    alt={image.decorative ? "" : image.alt || concern.data["name"]}
                    width={600}
                    height={600}
                    sizes="(min-width: 1280px) 290px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 40vw"
                    className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                </div>
              ) : (
                <div className="flex aspect-square items-center justify-center bg-secondary">
                  <Leaf size={40} strokeWidth={1} aria-hidden="true" />
                </div>
              )}
              <div className="mt-3 flex items-start justify-between gap-2">
                <h3 className="min-w-0 break-words font-display text-base font-medium sm:text-xl">
                  {concern.data["name"]}
                </h3>
                <ArrowUpRight size={16} className="mt-1 shrink-0" aria-hidden="true" />
              </div>
            </Link>
          </li>
        );
      })}
    </HomeCarousel>
  );
}
