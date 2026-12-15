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
  it("có quyền tạo thì gom đủ hành động vào dropdown menu và gọi đúng callback", () => {
    const h = setup(true);
    const trigger = screen.getByRole("button", { name: "Thao tác" });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByText("Tạo giao dịch"));
    expect(h.onManual).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText("Import sao kê"));
    expect(h.onImport).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByText("Xuất Excel"));
    expect(h.onExport).toHaveBeenCalledTimes(1);
  });

  it("chỉ có quyền xem thì dropdown chỉ có Xuất Excel", () => {
    const h = setup(false);
    fireEvent.click(screen.getByRole("button", { name: "Thao tác" }));
    expect(screen.queryByText("Tạo giao dịch")).not.toBeInTheDocument();
    expect(screen.queryByText("Import sao kê")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("Xuất Excel"));
    expect(h.onExport).toHaveBeenCalledTimes(1);
    expect(h.onImport).not.toHaveBeenCalled();
  });
});
