import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import ProductsPage from "@/app/products/page";
import ProductPage from "@/app/products/[slug]/page";
import CategoryPage from "@/app/categories/[slug]/page";
import { CmsProvider, type CmsRecord } from "@/features/storefront/cms-context";
import { StorefrontShell } from "@/features/storefront/components/storefront-shell";
import { getCms } from "@/lib/cms";
import { toProduct } from "@/features/storefront/cms-product";
import { productVariantImages } from "@/features/storefront/product-variants";

// Vitest loads JPEGs as URLs. Next.js supplies dimensions and image optimization.
vi.mock("@/lib/cms", () => ({
  getCms: vi.fn(async () => []),
  cmsMetadata: async (_slug: string, fallback: unknown) => fallback,
}));
vi.mock("next/image", () => ({
  default: () => null,
  getImageProps: ({ src, ...props }: any) => ({
    props: { ...props, src: typeof src === "string" ? src : src.src },
  }),
}));

const categoryRecords: CmsRecord[] = [
  { id: "face", kind: "categories", slug: "face", data: { name: "Face" } },
  { id: "lips", kind: "categories", slug: "lips", data: { name: "Lips" } },
  {
    id: "blush",
    kind: "products",
    slug: "blush-collection",
    data: { name: "Blush Collection", categoryIds: ["face"], featured: true },
  },
  {
    id: "lip-oil",
    kind: "products",
    slug: "silk-lip-oil",
    data: { name: "Silk Lip Oil", categoryIds: ["lips"], featured: true },
  },
];

describe("Storefront home page", () => {
  it("renders the storefront and adds a featured product to the cart", () => {
    render(
      <StorefrontShell>
        <HomePage />
      </StorefrontShell>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Beauty Shoppee Tirur");
    const product = screen.getByRole("heading", { name: "Blush Collection" }).closest("article");
    if (!product) throw new Error("Expected a product card for Blush Collection");
    fireEvent.click(within(product).getByRole("button", { name: "Quick add" }));
    fireEvent.click(screen.getByRole("button", { name: "Cart" }));

    const cart = within(screen.getByRole("dialog", { name: "Cart" }));
    expect(cart.getByText("Blush Collection")).toBeInTheDocument();
    expect(cart.getByText("Cart (1)")).toBeInTheDocument();
  });
});

describe("Product pages", () => {
  it("filters the catalog and keeps the cart when moving to a product detail page", async () => {
    const detailPage = await ProductPage({
      params: Promise.resolve({ slug: "silk-lip-oil" }),
      searchParams: Promise.resolve({}),
    });
    const { rerender } = render(
      <StorefrontShell>
        <ProductsPage />
      </StorefrontShell>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("8 products");
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter products" }), {
      target: { value: "silk lip oil" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("1 product");
    expect(
      within(screen.getByRole("main")).getByRole("link", { name: "Silk Lip Oil" }),
    ).toHaveAttribute("href", "/products/silk-lip-oil");
    fireEvent.click(screen.getByRole("button", { name: "Quick add" }));

    rerender(<StorefrontShell>{detailPage}</StorefrontShell>);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Silk Lip Oil");
    expect(screen.queryByRole("link", { name: "Back to products" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));

    const cart = within(screen.getByRole("dialog", { name: "Cart" }));
    expect(cart.getByText("Cart (2)")).toBeInTheDocument();
  });

  it("opens a variant link with its own photos and adds the selected variant to the cart", async () => {
    const photo = (url: string) => ({
      url,
      alt: url,
      caption: "",
      imageText: "",
      decorative: false,
    });
    const primary = photo("/lip-oil.webp");
    const variants = ["Clear", "Pink", "Mauve", "Berry", "Rose", "Cherry"].map((name, index) => ({
      sku: name.toLowerCase(),
      name,
      options: [],
      price: 500 + index * 10,
      stock: 1,
      images: [photo(`/${name.toLowerCase()}.webp`), photo(`/${name.toLowerCase()}-detail.webp`)],
    }));
    const record: CmsRecord = {
      id: "lip-oil-record",
      kind: "products",
      slug: "lip-oil",
      data: { name: "Lip Oil", images: [primary], variants },
    };

    const product = toProduct(record, []);
    expect(productVariantImages(product, product.cmsVariants?.[5]).map(({ url }) => url)).toEqual([
      "/lip-oil.webp",
      "/cherry.webp",
      "/cherry-detail.webp",
    ]);

    vi.mocked(getCms).mockResolvedValueOnce([record]);
    const detailPage = await ProductPage({
      params: Promise.resolve({ slug: "lip-oil" }),
      searchParams: Promise.resolve({ variant: "cherry" }),
    });
    render(
      <CmsProvider records={[record]}>
        <StorefrontShell>{detailPage}</StorefrontShell>
      </CmsProvider>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Cherry");
    expect(
      within(screen.getByRole("region", { name: "Product images" })).getByText("1 / 3"),
    ).toBeInTheDocument();
    const slider = within(screen.getByRole("region", { name: "Variants" }));
    expect(slider.queryByRole("heading", { name: "Variants" })).not.toBeInTheDocument();
    expect(slider.getAllByRole("link")).toHaveLength(6);
    expect(slider.getByRole("link", { name: "Cherry" })).toHaveAttribute("aria-current", "page");
    expect(slider.getByRole("link", { name: "Pink" })).toHaveAttribute(
      "href",
      "/products/lip-oil?variant=pink",
    );
    expect(slider.getByRole("button", { name: "Next variant" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    expect(
      within(screen.getByRole("dialog", { name: "Cart" })).getByText("Lip Oil · Cherry"),
    ).toBeInTheDocument();
  });

  it("links the header categories to their own pages alongside the featured section", () => {
    render(
      <CmsProvider records={categoryRecords}>
        <StorefrontShell>
          <HomePage />
        </StorefrontShell>
      </CmsProvider>,
    );

    const nav = screen.getByRole("navigation", { name: "Category navigation slider" });
    expect(within(nav).getByRole("link", { name: "Lips" })).toHaveAttribute(
      "href",
      "/categories/lips",
    );

    const featured = document.getElementById("featured");
    if (!featured) throw new Error("Expected #featured section on home page");
    expect(
      within(featured).getByRole("heading", { name: "Featured this week" }),
    ).toBeInTheDocument();
    expect(within(featured).getByRole("heading", { name: "Blush Collection" })).toBeInTheDocument();
    expect(within(featured).getByRole("heading", { name: "Silk Lip Oil" })).toBeInTheDocument();
  });

  it("shows assigned products at the destination of each category slider link", async () => {
    vi.mocked(getCms).mockResolvedValueOnce(categoryRecords);
    const categoryPage = await CategoryPage({ params: Promise.resolve({ slug: "face" }) });
    render(
      <CmsProvider records={categoryRecords}>
        <StorefrontShell>{categoryPage}</StorefrontShell>
      </CmsProvider>,
    );

    const nav = screen.getByRole("navigation", { name: "Category navigation slider" });
    expect(within(nav).getByRole("link", { name: "Face" })).toHaveAttribute(
      "href",
      "/categories/face",
    );
    const category = within(screen.getByRole("main"));
    expect(category.getByRole("heading", { name: "Face" })).toBeInTheDocument();
    expect(category.getByRole("link", { name: "Blush Collection" })).toBeInTheDocument();
    expect(category.queryByRole("link", { name: "Silk Lip Oil" })).not.toBeInTheDocument();
  });
});
