import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GarageCaseInvoiceStockPickModal } from "./GarageCaseInvoiceStockPickModal";

const items = [
  {
    itemCode: "HD-1",
    itemName: "Lọc gió",
    unit: "Cái",
    qtyOnHand: 5,
    avgCost: 120000,
  },
  {
    itemCode: "HD-2",
    itemName: "Má phanh",
    unit: "Bộ",
    qtyOnHand: 2,
    avgCost: 300000,
  },
];

describe("GarageCaseInvoiceStockPickModal", () => {
  it("liệt kê món còn tồn hóa đơn, bấm Chọn thì trả đúng món", () => {
    const onPick = vi.fn();
    render(
      <GarageCaseInvoiceStockPickModal
        open
        items={items}
        onPick={onPick}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByText(/HD-1 · còn 5 Cái · giá mua 120.000/)).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Chọn HD-2"));
    expect(onPick).toHaveBeenCalledWith(items[1]);
  });

  it("tìm theo mã hoặc tên thì lọc danh sách", () => {
    render(
      <GarageCaseInvoiceStockPickModal
        open
        items={items}
        onPick={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText("Tìm theo mã hoặc tên"), {
      target: { value: "phanh" },
    });
    expect(screen.queryByText("Lọc gió")).toBeNull();
    expect(screen.getByText("Má phanh")).toBeTruthy();
  });

  it("kho hóa đơn trống thì báo rõ; đang tải thì báo đang tải", () => {
    const { rerender } = render(
      <GarageCaseInvoiceStockPickModal
        open
        items={[]}
        onPick={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByText(/không còn món nào/)).toBeTruthy();
    rerender(
      <GarageCaseInvoiceStockPickModal
        open
        loading
        items={[]}
        onPick={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByText("Đang tải kho hóa đơn")).toBeTruthy();
  });
});
