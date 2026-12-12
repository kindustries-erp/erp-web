import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../cashflowManagement.locale";
import { CashflowManagementActions } from "./CashflowManagementActions";

const setup = (canCreate: boolean) => {
  const handlers = { onManual: vi.fn(), onImport: vi.fn(), onExport: vi.fn() };
  render(<CashflowManagementActions canCreate={canCreate} {...handlers} />);
  return handlers;
};

describe("CashflowManagementActions", () => {
  it("có quyền tạo thì hiện đủ ba nút và gọi đúng callback", () => {
    const h = setup(true);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(3);
    buttons.forEach((b) => fireEvent.click(b));
    expect(h.onExport).toHaveBeenCalledTimes(1);
    expect(h.onImport).toHaveBeenCalledTimes(1);
    expect(h.onManual).toHaveBeenCalledTimes(1);
  });

  it("chỉ có quyền xem thì chỉ còn nút xuất Excel", () => {
    const h = setup(false);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button"));
    expect(h.onExport).toHaveBeenCalledTimes(1);
    expect(h.onImport).not.toHaveBeenCalled();
  });
});
