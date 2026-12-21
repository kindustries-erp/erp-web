import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { GoodsReceiptLinesTable } from "./GoodsReceiptLinesTable";
import type { GoodsReceiptFormLine } from "@/v2/core/goods-receipts";

describe("GoodsReceiptLinesTable", () => {
  const dummyLines: GoodsReceiptFormLine[] = [
    {
      itemCode: "PART-001",
      itemName: "Má phanh Brembo",
      unit: "Bộ",
      qtyReceived: "2",
      unitCost: "500000",
      amount: "1000000",
      notes: "",
    },
  ];

  const t = (k: string, fb?: string) => fb || k;

  it("renders table header and rows using column config in viewing mode", () => {
    render(
      <GoodsReceiptLinesTable
        lines={dummyLines}
        viewing={true}
        t={t}
        onChangeLines={vi.fn()}
      />,
    );

    expect(screen.getByText("Mã PT")).toBeDefined();
    expect(screen.getByText("Tên phụ tùng")).toBeDefined();
    expect(screen.getByText("PART-001")).toBeDefined();
    expect(screen.getByText("Má phanh Brembo")).toBeDefined();
    expect(screen.getByText("Bộ")).toBeDefined();
    expect(screen.getAllByText("1.000.000").length).toBe(2);
    // Ở chế độ xem, cột thao tác bị ẩn
    expect(screen.queryByLabelText("Xóa")).toBeNull();
  });

  it("renders inputs in edit mode and updates line value", () => {
    const onChangeLines = vi.fn();
    render(
      <GoodsReceiptLinesTable
        lines={dummyLines}
        viewing={false}
        t={t}
        onChangeLines={onChangeLines}
      />,
    );

    expect(screen.getByLabelText("Xóa")).toBeDefined();

    const itemCodeInput = screen.getByDisplayValue("PART-001");
    fireEvent.change(itemCodeInput, { target: { value: "PART-002" } });

    expect(onChangeLines).toHaveBeenCalledWith([
      expect.objectContaining({ itemCode: "PART-002" }),
    ]);
  });

  it("adds a line with default unit and a stable client key", () => {
    const onChangeLines = vi.fn();
    render(
      <GoodsReceiptLinesTable
        lines={[]}
        viewing={false}
        t={t}
        onChangeLines={onChangeLines}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Thêm phụ tùng/i }));

    const [next] = onChangeLines.mock.calls[0][0] as GoodsReceiptFormLine[];
    expect(next.unit).toBe("Cái");
    expect(next.clientKey).toBeTruthy();
  });

  it("chặn số nhận vượt phần còn lại của đơn mua (maxQty)", () => {
    const onChangeLines = vi.fn();
    render(
      <GoodsReceiptLinesTable
        lines={[{ ...dummyLines[0], qtyReceived: "3", maxQty: 3 }]}
        viewing={false}
        t={t}
        onChangeLines={onChangeLines}
      />,
    );

    const qtyInput = screen.getByDisplayValue("3");
    fireEvent.change(qtyInput, { target: { value: "9" } });
    fireEvent.blur(qtyInput);

    const calls = onChangeLines.mock.calls;
    expect(calls.length).toBeGreaterThan(0);
    const last = calls[calls.length - 1][0] as GoodsReceiptFormLine[];
    expect(Number(last[0].qtyReceived)).toBeLessThanOrEqual(3);
  });

  it("chỉ hiện cột Hóa đơn khi họ phiếu bật lineInvoice; dòng trống coi là Có", () => {
    const view = (lineInvoice: boolean) => (
      <GoodsReceiptLinesTable
        lines={[dummyLines[0], { ...dummyLines[0], hasInvoice: false }]}
        viewing
        t={t}
        lineInvoice={lineInvoice}
        onChangeLines={vi.fn()}
      />
    );
    const { rerender } = render(view(false));
    expect(screen.queryByText("Hóa đơn")).toBeNull();
    rerender(view(true));
    expect(screen.getByText("Hóa đơn")).toBeDefined();
    expect(screen.getByText("Có")).toBeDefined();
    expect(screen.getByText("Không")).toBeDefined();
  });

  it("áp Không hóa đơn cho tất cả dòng", () => {
    const onChangeLines = vi.fn();
    render(
      <GoodsReceiptLinesTable
        lines={[dummyLines[0], { ...dummyLines[0], hasInvoice: false }]}
        viewing={false}
        t={t}
        lineInvoice
        onChangeLines={onChangeLines}
      />,
    );
    fireEvent.click(screen.getByText("Tất cả không hóa đơn"));
    expect(
      onChangeLines.mock.calls[0][0].map(
        (l: GoodsReceiptFormLine) => l.hasInvoice,
      ),
    ).toEqual([false, false]);
  });
});
