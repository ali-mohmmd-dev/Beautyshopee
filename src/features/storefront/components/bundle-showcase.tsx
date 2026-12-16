"use client";
import { useCms, useCatalog, useSectionContent } from "../cms-context";
import Image from "next/image";
import Link from "next/link";
import { ParallaxImage } from "./parallax-image";
import { BUNDLE as FALLBACK_BUNDLE, CATALOG, inr, type Product } from "../catalog";
import { useShop } from "../shop-provider";

type KitItem = NonNullable<Product["bundle"]>["items"][number] & { slug?: string };

export function BundleShowcase() {
  const content = useSectionContent("bundle-showcase");

  const { add } = useShop();
  const records = useCms();
  const catalog = useCatalog(CATALOG);
  const kit = catalog.find((product) => product.id === FALLBACK_BUNDLE.id);
  if (!kit) return null;

  const home = records.find((record) => record.kind === "pages" && record.slug === "home");
  const productIds = home?.data["bundleProductIds"] as string[] | undefined;
  const items: KitItem[] = productIds
    ? productIds.flatMap((id) => {
        const record = records.find((item) => item.kind === "products" && item.id === id);
        const product = catalog.find((item) => item.id === record?.slug);
        if (!product || product.id === kit.id) return [];
        const image = product.cmsImages?.[0];
        return [
          {
            slug: product.id,
            name: product.name,
            image: product.image,
            alt: image?.decorative ? "" : image?.alt || product.name,
            shade:
              product.cmsVariants?.[0]?.options?.find(
                (option) => option.name.toLowerCase() === "shade",
              )?.value ?? "",
            price: product.price,
          },
        ];
      })
    : (kit.bundle?.items ?? []);
  const kitImage = content.image("image-5", kit.image);
  const kitAlt = kit.cmsImages?.[0]?.decorative ? "" : kit.cmsImages?.[0]?.alt || kit.name;
  const compareAt = productIds
    ? items.reduce((total, item) => total + item.price, 0)
    : (kit.bundle?.compareAt ?? kit.cmsVariants?.[0]?.compareAt ?? kit.price);

  return (
    <section id="bundle" className="grid lg:grid-cols-2">
      {kitImage && (
        <div className="relative min-h-[16rem] sm:min-h-[50vh] overflow-hidden bg-secondary lg:min-h-[80vh]">
          <ParallaxImage className="absolute inset-0 h-full w-full" speed={0.12}>
            <Image
              src={kitImage}
              alt={content.imageAlt("image-5", kitAlt)}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </ParallaxImage>
        </div>
      )}
      <div className="flex flex-col justify-center bg-background px-4 py-10 sm:px-12 sm:py-16 lg:px-16">
        <h2 className="font-display text-3xl font-medium sm:text-5xl">
          <Link href={`/products/${kit.id}`} className="hover:underline hover:underline-offset-4">
            {kit.name}
          </Link>
        </h2>
        <p className="mt-4 text-sm font-light text-muted-foreground">
          {content.text(
            "text-0",
            "Four everyday icons in one box — our most-loved shades, paired for a complete look.",
          )}
        </p>

        {items.length > 0 && (
          <ul className="mt-6 divide-y sm:mt-10 hairline border-y hairline">
            {items.map((item) => (
              <li key={item.slug ?? item.name} className="flex items-center gap-4 py-4">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.alt ?? item.name}
                    width={48}
                    height={48}
                    loading="lazy"
                    className="h-12 w-12 object-cover"
                  />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {item.slug ? (
                      <Link href={`/products/${item.slug}`} className="hover:underline">
                        {item.name}
                      </Link>
                    ) : (
                      item.name
                    )}
                  </p>
                  {item.shade && (
                    <p className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="inline-block h-2 w-2 bg-accent" />
                      {item.shade}
                    </p>
                  )}
                </div>
                <p className="text-sm">{inr(item.price)}</p>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 flex items-end justify-between">
          {(!productIds || items.length > 0) && (
            <div>
              <p className="text-[10px] text-muted-foreground">
                {content.text("text-1", "Total value")}
              </p>
              <p className="text-sm text-muted-foreground line-through">{inr(compareAt)}</p>
            </div>
          )}
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground">
              {content.text("text-2", "Kit price")}
            </p>
            <p className="font-display text-4xl">{inr(kit.price)}</p>
          </div>
        </div>

        <button
          onClick={() => add(kit.id)}
          className="mt-6 min-h-11 w-full sm:mt-8 bg-foreground py-3.5 text-xs font-medium text-background transition-opacity hover:opacity-85 sm:w-auto sm:px-12"
        >
          {content.text("text-3", "Add to cart")}
        </button>
        <p className="mt-4 text-[11px] text-muted-foreground">
          {content.text("text-4", "Free delivery above ₹999 · Testers available in store at Tirur")}
        </p>
      </div>
    </section>
  );
}
