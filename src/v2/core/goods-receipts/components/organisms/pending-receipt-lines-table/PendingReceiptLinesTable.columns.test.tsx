import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PendingReceiptLine } from "../../../domain/receiptInvoice";
import { buildPendingReceiptLineColumns } from "./PendingReceiptLinesTable.columns";

const row: PendingReceiptLine = {
  lineId: "l1",
  receiptId: "r1",
  receiptNo: "PNK-1",
  receiptDate: "2026-12-01",
  supplierName: "Công ty A",
  branchName: null,
  orderNo: "PO-1",
  itemCode: "PT-1",
  itemName: "Lọc dầu",
  unit: "Cái",
  qty: 10,
  openQty: 4,
  unitCost: 50000,
  openAmount: 200000,
  daysWaiting: 45,
  suggestionCount: 1,
};
const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("buildPendingReceiptLineColumns", () => {
  it("bấm số phiếu mở phiếu, bấm gợi ý mở chọn hóa đơn", () => {
    const onView = vi.fn();
    const onPick = vi.fn();
    const columns = buildPendingReceiptLineColumns(t, onView, onPick);
    const cell = (key: string, value = row) =>
      columns.find((c) => c.key === key)!.cell(value, 0);
    render(
      <>
        {cell("receiptNo")}
        {cell("suggestionCount")}
        {cell("daysWaiting")}
      </>,
    );
    fireEvent.click(screen.getByText("PNK-1"));
    expect(onView).toHaveBeenCalledWith(row);
    fireEvent.click(screen.getByText("Có gợi ý (1)"));
    expect(onPick).toHaveBeenCalledWith(row);
    expect(screen.getByText("45")).toBeTruthy();
    expect(cell("openQty")).toBe("4 Cái");
  });

  it("chưa thấy hóa đơn thì chỉ hiện chữ", () => {
    const columns = buildPendingReceiptLineColumns(t, vi.fn(), vi.fn());
    render(
      <>
        {columns
          .find((c) => c.key === "suggestionCount")!
          .cell({ ...row, suggestionCount: 0 }, 0)}
      </>,
    );
    expect(screen.getByText("Chưa thấy hóa đơn")).toBeTruthy();
  });
});
