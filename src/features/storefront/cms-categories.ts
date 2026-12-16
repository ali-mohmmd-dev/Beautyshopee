import type { CmsRecord } from "./cms-context";

export function categoriesWithProducts(records: CmsRecord[]) {
  const assignedCategoryIds = new Set(
    records.flatMap((record): string[] => {
      const categoryIds = record.data["categoryIds"];
      return record.kind === "products" && Array.isArray(categoryIds) ? categoryIds : [];
    }),
  );

  return records.filter(
    (record) => record.kind === "categories" && assignedCategoryIds.has(record.id),
  );
}
