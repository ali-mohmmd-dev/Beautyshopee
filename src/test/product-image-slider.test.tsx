import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ProductImageSlider } from "@/features/storefront/components/product-image-slider";

afterEach(() => {
  vi.useRealTimers();
});

const images = [
  { url: "/front.webp", alt: "Front", caption: "", imageText: "", decorative: false },
  {
    url: "/back.webp",
    alt: "Back",
    caption: "Back of the box",
    imageText: "Packaging details",
    decorative: false,
  },
];

it("rotates and loops through product photos, with manual navigation while paused", () => {
  vi.useFakeTimers();
  render(<ProductImageSlider image="/front.webp" images={images} name="Lip tint" />);
  expect(screen.getByRole("img", { name: "Front" })).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(5000));
  expect(screen.getByRole("img", { name: "Back" })).toBeInTheDocument();
  expect(screen.queryByText("Back of the box")).not.toBeInTheDocument();
  expect(screen.queryByText("Packaging details")).not.toBeInTheDocument();
  act(() => vi.advanceTimersByTime(5000));
  expect(screen.getByRole("img", { name: "Front" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Pause image slideshow" }));
  fireEvent.click(screen.getByRole("button", { name: "Next image" }));
  act(() => vi.advanceTimersByTime(5000));
  expect(screen.getByRole("img", { name: "Back" })).toBeInTheDocument();
});

it("shows a single photo without slideshow controls", () => {
  render(<ProductImageSlider image="/front.webp" name="Lip tint" />);
  expect(screen.getByRole("img", { name: "Lip tint" })).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
