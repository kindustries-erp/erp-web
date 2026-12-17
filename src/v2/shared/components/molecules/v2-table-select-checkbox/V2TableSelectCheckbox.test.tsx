import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2TableSelectCheckbox } from "./V2TableSelectCheckbox";

describe("V2TableSelectCheckbox", () => {
  it("reports a boolean value when toggled", () => {
    const onCheckedChange = vi.fn();
    render(
      <V2TableSelectCheckbox
        aria-label="Chọn dòng"
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Chọn dòng" }));

    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.any(Object));
  });

  it("forwards click event metadata (e.g. shiftKey) to onCheckedChange", () => {
    const onCheckedChange = vi.fn();
    render(
      <V2TableSelectCheckbox
        aria-label="Chọn dòng"
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Chọn dòng" }), {
      shiftKey: true,
    });

    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    expect(onCheckedChange.mock.calls[0][0]).toBe(true);
    expect(onCheckedChange.mock.calls[0][1]?.shiftKey).toBe(true);
  });

  it("accepts the indeterminate state for partial page selection", () => {
    render(
      <V2TableSelectCheckbox
        aria-label="Chọn tất cả"
        checked="indeterminate"
        onCheckedChange={() => {}}
      />,
    );

    expect(
      screen.getByRole("checkbox", { name: "Chọn tất cả" }),
    ).toHaveAttribute("data-state", "indeterminate");
  });
});
