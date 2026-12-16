import type { Product } from "./catalog";

export type ProductVariant = NonNullable<Product["cmsVariants"]>[number];

function variantImages(variant: ProductVariant): NonNullable<Product["cmsImages"]> {
  const images = variant.images?.filter((image) => image.url);
  if (images?.length) return images;
  return variant.image?.url
    ? [{ caption: "", imageText: "", ...variant.image, decorative: !!variant.image.decorative }]
    : [];
}

export function variantPrimaryImage(variant: ProductVariant) {
  return variantImages(variant)[0];
}

export function variantName(variant: ProductVariant) {
  return (
    variant.name?.trim() ||
    [
      ...(variant.options ?? []).map(({ value }) => value),
      variant.netQuantity && variant.unit !== "none"
        ? `${variant.netQuantity} ${variant.unit}`
        : "",
    ]
      .filter(Boolean)
      .join(" / ")
  );
}

export function productVariantImages(product: Product, variant: ProductVariant | undefined) {
  const [primary, ...legacy] = product.cmsImages ?? [];
  const images = [
    ...(primary ? [primary] : []),
    ...(variant ? variantImages(variant) : []),
    ...legacy,
  ];
  const seen = new Set<string>();
  return images.filter(({ url }) => {
    if (!url || seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}
