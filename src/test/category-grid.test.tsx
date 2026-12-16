import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { CmsProvider, type CmsRecord } from "@/features/storefront/cms-context";
import { CategoryGrid } from "@/features/storefront/components/category-grid";

vi.mock("next/image", () => ({ default: () => null }));

it("updates the homepage category cards when published product assignments change", () => {
  const categories: CmsRecord[] = [
    {
      id: "category-face",
      kind: "categories",
      slug: "face",
      data: { name: "Face", image: { url: "/face.webp" } },
    },
    {
      id: "category-lips",
      kind: "categories",
      slug: "lips",
      data: { name: "Lips", image: { url: "/lips.webp" } },
    },
  ];
  const product: CmsRecord = {
    id: "product",
    kind: "products",
    slug: "balm",
    data: { categoryIds: ["category-face"] },
  };
  const homepage = (records: CmsRecord[]) => (
    <CmsProvider records={records}>
      <CategoryGrid />
    </CmsProvider>
  );
  const { rerender } = render(homepage([...categories, product]));
  expect(screen.getByRole("link", { name: "Face" })).toHaveAttribute("href", "/categories/face");
  expect(screen.queryByRole("link", { name: "Lips" })).not.toBeInTheDocument();

  rerender(homepage([...categories, { ...product, data: { categoryIds: ["category-lips"] } }]));
  expect(screen.queryByRole("link", { name: "Face" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Lips" })).toHaveAttribute("href", "/categories/lips");

  rerender(homepage(categories));
  expect(screen.queryByRole("heading", { name: "Shop by category" })).not.toBeInTheDocument();

  rerender(homepage([]));
  expect(screen.queryByRole("heading", { name: "Shop by category" })).not.toBeInTheDocument();
});
