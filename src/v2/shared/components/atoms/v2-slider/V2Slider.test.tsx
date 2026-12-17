import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2Slider } from "./V2Slider";

describe("V2Slider Atom", () => {
  it("renders slider with accessible ARIA attributes and min-h-[44px] touch target", () => {
    render(
      <V2Slider
        value={2}
        min={0}
        max={6}
        step={1}
        aria-label="Cỡ chữ"
        valueText="Mặc định (13px)"
      />,
    );

    const slider = screen.getByRole("slider", { name: "Cỡ chữ" });
    expect(slider).toHaveAttribute("aria-valuemin", "0");
    expect(slider).toHaveAttribute("aria-valuemax", "6");
    expect(slider).toHaveAttribute("aria-valuenow", "2");
    expect(slider).toHaveAttribute("aria-valuetext", "Mặc định (13px)");
    expect(slider.className).toContain("min-h-[44px]");
    expect(slider.className).toContain("touch-none");
  });

  it("supports keyboard navigation (ArrowRight, ArrowLeft, Home, End)", () => {
    const handleChange = vi.fn();
    render(
      <V2Slider
        value={2}
        min={0}
        max={6}
        step={1}
        aria-label="Cỡ chữ"
        onValueChange={handleChange}
      />,
    );

    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(handleChange).toHaveBeenLastCalledWith(3);

    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(handleChange).toHaveBeenLastCalledWith(1);

    fireEvent.keyDown(slider, { key: "Home" });
    expect(handleChange).toHaveBeenLastCalledWith(0);

    fireEvent.keyDown(slider, { key: "End" });
    expect(handleChange).toHaveBeenLastCalledWith(6);
  });

  it("updates value on pointer down and swipe move", () => {
    const handleChange = vi.fn();
    render(
      <V2Slider
        value={2}
        min={0}
        max={6}
        step={1}
        aria-label="Cỡ chữ"
        onValueChange={handleChange}
      />,
    );

    const slider = screen.getByRole("slider");
    vi.spyOn(slider, "getBoundingClientRect").mockReturnValue({
      left: 0,
      right: 120,
      width: 120,
      top: 0,
      bottom: 44,
      height: 44,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(slider, { clientX: 100, pointerId: 1 });
    expect(handleChange).toHaveBeenLastCalledWith(5);

    fireEvent.pointerMove(slider, { clientX: 20, pointerId: 1 });
    expect(handleChange).toHaveBeenLastCalledWith(1);

    fireEvent.pointerUp(slider, { clientX: 20, pointerId: 1 });
  });

  it("does not emit changes when disabled", () => {
    const handleChange = vi.fn();
    render(
      <V2Slider
        value={2}
        min={0}
        max={6}
        disabled
        aria-label="Cỡ chữ"
        onValueChange={handleChange}
      />,
    );

    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    fireEvent.pointerDown(slider, { clientX: 100, pointerId: 1 });
    expect(handleChange).not.toHaveBeenCalled();
  });
});
