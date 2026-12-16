import { fireEvent, render, screen, within } from "@testing-library/react";
import Image from "next/image";
import { describe, expect, it, vi } from "vitest";
import { CmsProvider, type CmsRecord } from "@/features/storefront/cms-context";
import { toProduct } from "@/features/storefront/cms-product";
import { reviewDate, reviewNewestFirst } from "@/features/storefront/review-date";
import { ProductReviews } from "@/features/storefront/components/product-reviews";
import { EditorialSpotlight } from "@/features/storefront/components/editorial-spotlight";
import { BundleShowcase } from "@/features/storefront/components/bundle-showcase";
import { PopularBrands } from "@/features/storefront/components/popular-brands";
import { StorefrontShell } from "@/features/storefront/components/storefront-shell";
import { ShopProvider } from "@/features/storefront/shop-provider";
vi.mock("next/image", () => ({ default: vi.fn(() => null) }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => "/",
}));
const settings: CmsRecord = { id: "site", kind: "settings", slug: "site", data: { storeName: "Test Beauty Store", headerLinks: [{ label: "Our collection", href: "/products" }] } };
describe("Published CMS fields", () => {
  it("uses the homepage heading for the brand carousel", () => {
    const home: CmsRecord = {
      id: "home",
      kind: "pages",
      slug: "home",
      data: { path: "/", blocks: [{ key: "popular-brands.text-0", text: "Brands we love" }] },
    };
    render(<CmsProvider records={[home]}><PopularBrands /></CmsProvider>);
    expect(screen.getByRole("heading", { name: "Brands we love" })).toBeInTheDocument();
  });

  it("uses selected published products in the kit and keeps the kit price", () => {
    const home: CmsRecord = {
      id: "home",
      kind: "pages",
      slug: "home",
      data: {
        path: "/",
        blocks: [{ key: "bundle-showcase.image-5", image: { url: "/homepage-kit.webp", alt: "Kit artwork" } }],
        bundleProductIds: ["lip-oil", "unpublished", "essentials"],
      },
    };
    const kit: CmsRecord = {
      id: "essentials",
      kind: "products",
      slug: "essentials-kit",
      data: {
        name: "Essentials Kit",
        variants: [{ sku: "KIT-001", price: 599, stock: 5 }],
        bundleItems: [{ name: "Old kit item", price: 700, image: { url: "/old.webp" } }],
      },
    };
    const product: CmsRecord = {
      id: "lip-oil",
      kind: "products",
      slug: "silk-lip-oil",
      data: {
        name: "Silk Lip Oil",
        variants: [{ sku: "LIP-001", price: 799, stock: 5 }],
      },
    };
    render(
      <CmsProvider records={[home, kit, product]}>
        <ShopProvider><BundleShowcase /></ShopProvider>
      </CmsProvider>,
    );
    const items = within(screen.getByRole("list"));
    expect(items.getAllByRole("listitem")).toHaveLength(1);
    expect(items.getByRole("link", { name: "Silk Lip Oil" })).toHaveAttribute("href", "/products/silk-lip-oil");
    expect(items.getByText("₹799")).toBeInTheDocument();
    expect(screen.getByText("₹599")).toBeInTheDocument();
    expect(screen.queryByText("Old kit item")).not.toBeInTheDocument();
    expect(vi.mocked(Image).mock.calls.map(([props]) => props)).toContainEqual(
      expect.objectContaining({ src: "/homepage-kit.webp", alt: "Kit artwork" }),
    );
  });

  it("uses the selected catalog product and the spotlight background alt text", () => {
    const home: CmsRecord = {
      id: "home",
      kind: "pages",
      slug: "home",
      data: {
        path: "/",
        spotlightProductId: "rose-balm",
        blocks: [
          { key: "editorial-spotlight.text-4", text: "Old homepage name" },
          { key: "editorial-spotlight.src-0", image: { url: "/spotlight.webp", alt: "Rose balm backdrop" } },
        ],
      },
    };
    const product: CmsRecord = {
      id: "rose-balm",
      kind: "products",
      slug: "rose-balm",
      data: {
        name: "Rose Balm",
        variants: [{ sku: "BALM-001", price: 799, stock: 5 }],
        images: [{ url: "/rose-balm.webp", alt: "Rose balm" }],
      },
    };
    render(
      <CmsProvider records={[home, product]}>
        <ShopProvider>
          <EditorialSpotlight />
        </ShopProvider>
      </CmsProvider>,
    );
    expect(screen.getByText("Rose Balm")).toBeInTheDocument();
    expect(screen.getByText("₹799")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Discover" })).toHaveAttribute("href", "/products/rose-balm");
    expect(vi.mocked(Image).mock.calls.map(([props]) => props)).toContainEqual(
      expect.objectContaining({ src: "/spotlight.webp", alt: "Rose balm backdrop" }),
    );
    expect(screen.queryByText("Old homepage name")).not.toBeInTheDocument();
  });
  it("maps complete specifications and review dates from published records", () => {
    const product: CmsRecord = { id: "p", kind: "products", slug: "dryer", data: { name: "Dryer", specifications: [{name: "Power", value: "1800 W"}, {name: "", value: "Incomplete"}] } };
    const review = (id: string, date: string): CmsRecord => ({id, kind: "reviews", slug: id, data: {productId: "p", author: id, text: "Good", rating: 5, date}});
    const result = toProduct(product, [product, review("old", "2026-01-01"), review("undated", ""), review("new", "2026-11-01")]);
    expect(result.specifications).toEqual([{ name: "Power", value: "1800 W" }]);
    expect(result.reviews?.map(r => r.id)).toEqual(["new", "old", "undated"]);
    expect(result.reviews?.[0]?.date).toBe("2026-11-01");
  });
  it("formats calendar dates consistently and omits invalid dates", () => {
    expect(reviewDate("2026-11-01T23:30:00Z")).toMatchObject({day: "2026-11-01", label: "1 Nov 2026"});
    for (const value of ["", "not a date", "2026-02-30"]) expect(reviewDate(value)).toBeNull();
    expect([{date: ""}, {date: "2026-01-01"}].sort(reviewNewestFirst)[0]?.date).toBe("2026-01-01");
  });
  it("shows supplied review dates without inventing missing dates", () => {
    const {container} = render(<ProductReviews reviews={[
      {id: "a", author: "A", text: "Good", rating: 5, date: "2026-11-01"},
      {id: "b", author: "B", text: "Fine", rating: 4}
    ]}/>);
    expect(container.querySelectorAll("time")).toHaveLength(1);
    expect(screen.getByText("1 Nov 2026")).toHaveAttribute("datetime", "2026-11-01");
  });
  it("uses the CMS store name and the same links in desktop and mobile navigation", () => {
    render(<CmsProvider records={[settings]}><StorefrontShell><p>Page</p></StorefrontShell></CmsProvider>);
    expect(screen.getByRole("link", {name: "Test Beauty Store"})).toHaveAttribute("href", "/");
    expect(within(screen.getByRole("navigation", {name: "Main navigation"})).getByRole("link", {name: "Our collection"})).toHaveAttribute("href", "/products");
    fireEvent.click(screen.getByRole("button", {name: "Menu"}));
    expect(within(screen.getByRole("navigation", {name: "Mobile navigation"})).getByRole("link", {name: "Our collection"})).toHaveAttribute("href", "/products");
    expect(screen.getByText("Test Beauty Store", {selector: "p"})).toBeInTheDocument();
  });
});
