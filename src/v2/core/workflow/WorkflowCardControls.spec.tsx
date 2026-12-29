import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { WorkflowCardControls } from "./WorkflowCardControls";

const setup = (locked = false) => {
  const onSelect = vi.fn();
  const onActivate = vi.fn();
  render(
    // Thay cho node của sơ đồ, nơi nhận cú bấm nổi lên từ thân thẻ.
    <div onClick={onSelect}>
      <WorkflowCardControls
        title="Hóa đơn"
        action={{
          href: "/erp-invoices",
          openLabel: "Mở Hóa đơn",
          onActivate,
          ...(locked && { locked, lockedReason: "Chưa có quyền" }),
        }}
      />
    </div>,
  );
  return { onSelect, onActivate };
};

describe("WorkflowCardControls", () => {
  it("bấm thân thẻ chỉ chọn thẻ, không mở trang", () => {
    const { onSelect, onActivate } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Hóa đơn" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onActivate).not.toHaveBeenCalled();
  });

  it("bấm nút mở trang không chọn thẻ; Ctrl + bấm để trình duyệt xử lý", () => {
    const { onSelect, onActivate } = setup();
    const link = screen.getByRole("link", { name: "Mở Hóa đơn" });
    expect(link).toHaveAttribute("href", "/erp-invoices");
    expect(fireEvent.click(link)).toBe(false);
    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("thẻ khóa không bấm được: không nút chọn, không liên kết, vẫn đọc được lý do", () => {
    const { onSelect, onActivate } = setup(true);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    const lock = screen.getByRole("img", { name: "Hóa đơn. Chưa có quyền" });
    fireEvent.click(lock);
    expect(onSelect).not.toHaveBeenCalled();
    expect(onActivate).not.toHaveBeenCalled();
  });
});
