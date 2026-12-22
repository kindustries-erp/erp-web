import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { V2CreatableField } from "./V2CreatableField";

describe("V2CreatableField", () => {
  it("nút + đứng trước ô chọn, bấm thì gọi onCreate", () => {
    const onCreate = vi.fn();
    const { container } = render(
      <V2CreatableField createLabel="Thêm khách hàng" onCreate={onCreate}>
        <input aria-label="Khách hàng" />
      </V2CreatableField>,
    );
    const plus = screen.getByRole("button", { name: "Thêm khách hàng" });
    const input = screen.getByLabelText("Khách hàng");
    expect(
      plus.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    fireEvent.click(plus);
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(container.firstChild).toBeTruthy();
  });

  it("không có onCreate thì chỉ hiện ô chọn", () => {
    render(
      <V2CreatableField createLabel="Thêm khách hàng">
        <input aria-label="Khách hàng" />
      </V2CreatableField>,
    );
    expect(
      screen.queryByRole("button", { name: "Thêm khách hàng" }),
    ).toBeNull();
    expect(screen.getByLabelText("Khách hàng")).toBeTruthy();
  });

  it("createDisabled thì khóa nút +", () => {
    render(
      <V2CreatableField createLabel="Thêm" onCreate={vi.fn()} createDisabled>
        <input aria-label="Ô" />
      </V2CreatableField>,
    );
    expect(screen.getByRole("button", { name: "Thêm" })).toBeDisabled();
  });
});
