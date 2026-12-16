import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { CmsProvider, type CmsRecord } from "@/features/storefront/cms-context";
import { CategoryGrid } from "@/features/storefront/components/category-grid";
import { CategorySlider } from "@/features/storefront/components/category-slider";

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

it("shows only top-bar categories with published assignments, even without an image", () => {
  const categories: CmsRecord[] = [
    { id: "sets", kind: "categories", slug: "sets", data: { name: "Sets" } },
    { id: "eyes", kind: "categories", slug: "eyes", data: { name: "Eyes" } },
  ];
  const product: CmsRecord = {
    id: "product",
    kind: "products",
    slug: "kit",
    data: { categoryIds: ["sets"] },
  };
  const header = (records: CmsRecord[]) => (
    <CmsProvider records={records}>
      <CategorySlider />
    </CmsProvider>
  );
  const { rerender } = render(header([...categories, product]));
  expect(screen.getByRole("link", { name: "Sets" })).toHaveAttribute("href", "/categories/sets");
  expect(screen.queryByRole("link", { name: "Eyes" })).not.toBeInTheDocument();

  rerender(header([...categories, { ...product, data: { categoryIds: ["eyes"] } }]));
  expect(screen.queryByRole("link", { name: "Sets" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Eyes" })).toHaveAttribute("href", "/categories/eyes");

  rerender(header(categories));
  expect(
    screen.queryByRole("navigation", { name: "Category navigation slider" }),
  ).not.toBeInTheDocument();
});
