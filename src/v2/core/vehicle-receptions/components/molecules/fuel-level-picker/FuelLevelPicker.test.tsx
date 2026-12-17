import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FuelLevelPicker } from "./FuelLevelPicker";

describe("FuelLevelPicker", () => {
  it("chọn mức và bấm lại để bỏ chọn", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <FuelLevelPicker label="Nhiên liệu" value={null} onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "1/2" }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    rerender(
      <FuelLevelPicker label="Nhiên liệu" value={2} onChange={onChange} />,
    );
    expect(screen.getByRole("radio", { name: "1/2" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    fireEvent.click(screen.getByRole("radio", { name: "1/2" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});
