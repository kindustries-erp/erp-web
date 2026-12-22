import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2CheckboxRow } from "./V2CheckboxRow";

describe("V2CheckboxRow", () => {
  it("bấm nhãn hay bấm ô tick đều gọi onToggle đúng một lần", () => {
    const onToggle = vi.fn();
    render(
      <V2CheckboxRow checked={false} onToggle={onToggle} ariaLabel="Chưa thu">
        <span>Chưa thu</span>
      </V2CheckboxRow>,
    );
    fireEvent.click(screen.getByText("Chưa thu"));
    expect(onToggle).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("checkbox", { name: "Chưa thu" }));
    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  it("hiện trạng thái tick và chặn bấm khi disabled", () => {
    const onToggle = vi.fn();
    render(
      <V2CheckboxRow checked onToggle={onToggle} ariaLabel="Đã thu" disabled>
        <span>Đã thu</span>
      </V2CheckboxRow>,
    );
    expect(screen.getByRole("checkbox", { name: "Đã thu" })).toBeChecked();
    fireEvent.click(screen.getByText("Đã thu"));
    expect(onToggle).not.toHaveBeenCalled();
  });
});
