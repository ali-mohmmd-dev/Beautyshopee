import { reviewNewestFirst } from "./review-date";
import type { Product } from "./catalog";
import type { CmsRecord } from "./cms-context";
import { variantPrimaryImage } from "./product-variants";
type BundleItemData = {
  name: string;
  shade: string;
  price: number;
  image: { url: string; alt?: string; decorative?: boolean };
};
export function toProduct(record: CmsRecord, records: CmsRecord[]): Product {
  const data = record.data,
    brand = records.find((r) => r.id === data["brandId"]),
    variants: NonNullable<Product["cmsVariants"]> = data["variants"] ?? [],
    first = variants[0],
    images: NonNullable<Product["cmsImages"]> = (data["images"] ?? []).filter(
      (image: { url: string }) => image.url,
    ),
    variantImage = variants.map(variantPrimaryImage).find(Boolean);
  return {
    id: record.slug,
    name: data["name"],
    description: data["shortDescription"],
    tag: data["badge"] === "NEW" || data["badge"] === "BESTSELLER" ? data["badge"] : null,
    code: first?.sku ?? record.slug,
    price: first?.price ?? 0,
    image: images[0]?.url ?? variantImage?.url ?? "",
    brand: brand?.data["name"],
    featured: Boolean(data["featured"]),
    qualityType: data["qualityType"] ?? "",
    company:
      records.find((r) => r.id === (data["companyId"] || brand?.data["companyId"]))?.data["name"] ??
      "",
    concerns: records
      .filter(
        (r) =>
          r.kind === "concerns" &&
          r.data["enabled"] !== false &&
          data["concernIds"]?.includes(r.id),
      )
      .map((r) => ({ slug: r.slug, name: r.data["name"] })),
    sampleBrand: brand?.data["sample"],
    sampleProduct: data["sample"],
    categories: records
      .filter((r) => data["categoryIds"]?.includes(r.id))
      .map((r) => r.slug) as Product["categories"],
    reviews: records
      .filter((r) => r.kind === "reviews" && r.data["productId"] === record.id)
      .map((r) => ({
        id: r.id,
        date: r.data["date"] || "",
        author: r.data["author"],
        rating: r.data["rating"],
        text: r.data["text"],
        sample: r.data["sample"],
      }))
      .sort(reviewNewestFirst),
    cmsVariants: variants,
    cmsImages: images.length || !variantImage ? images : [variantImage],
    fullDescription: data["description"],
    specifications: (data["specifications"] ?? []).filter(
      (item: { name: string; value: string }) => item.name.trim() && item.value.trim(),
    ),
    ...(data["bundleItems"]?.length
      ? {
          bundle: {
            compareAt: first?.compareAt ?? first?.price ?? 0,
            items: (data["bundleItems"] as BundleItemData[]).map((item) => ({
              ...item,
              image: item.image.url,
              alt: item.image.decorative ? "" : item.image.alt || item.name,
            })),
          },
        }
      : {}),
  };
}
