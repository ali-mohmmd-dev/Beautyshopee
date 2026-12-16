"use client";

import { useSectionContent } from "../cms-context";

const PILLARS = [
  {
    title: "Authentic brands",
    text: "Direct brand sourcing with GST invoice on every purchase. 100% original cosmetics.",
  },
  {
    title: "In-store shade testing",
    text: "Visit our shop at New Bus Stand, Tirur to test shades in natural light before buying.",
  },
  {
    title: "Expert advice",
    text: "Friendly beauty advisors in store to curate routines for your specific skin type.",
  },
  {
    title: "Local express delivery",
    text: "Same-day delivery options across Tirur and nearby areas with free delivery above ₹999.",
  },
];

export function BrandPillars() {
  const content = useSectionContent("brand-pillars");

  return (
    <section className="bg-background py-10 sm:pt-6 sm:pt-20 lg:pt-28">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 px-4 sm:gap-0 sm:p-0 lg:grid-cols-4">
        {(
          content.items(
            "items",
            PILLARS.map((item) => ({ title: item.title, text: item.text })),
          ) as { title: string; text: string }[]
        ).map((pillar) => (
          <div key={pillar.title} className="">
            <div className="border-l pl-3 hairline sm:px-8">
              <h3 className="text-sm font-semibold sm:mt-4 sm:text-xs">{pillar.title}</h3>
              <p className="mt-2 text-sm font-light leading-[1.4] text-muted-foreground sm:mt-3">
                {pillar.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
