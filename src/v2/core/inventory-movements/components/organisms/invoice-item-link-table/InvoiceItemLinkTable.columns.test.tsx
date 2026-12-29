import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InvoiceItemLinkRow } from "../../../domain/invoiceStock";
import { buildInvoiceItemLinkColumns } from "./InvoiceItemLinkTable.columns";
import {
  invoiceItemLinkFilterOptions,
  invoiceItemLinkStatusLabel,
} from "./invoiceItemLinkLabels";

const row: InvoiceItemLinkRow = {
  id: "line-1",
  invoiceId: "inv-1",
  invoiceNo: "0001234",
  serialNo: "K26TAA",
  invoiceDate: "2026-12-20",
  direction: "IN",
  partnerName: "Công ty phụ tùng A",
  lineNo: 1,
  description: "Má phanh trước",
  sourceItemCode: "PT-CHUNG",
  unit: "Bộ",
  qty: 4,
  unitPrice: 250000,
  status: "SHORT",
  itemCode: "PT-001",
  itemName: "Má phanh trước Vios",
  matchedBy: "MANUAL",
  note: "Tồn kho hóa đơn không đủ",
};
const t = (_key: string, fallback?: string) => fallback ?? _key;
const cellOf = (key: string, onMatch?: (r: InvoiceItemLinkRow) => void) =>
  buildInvoiceItemLinkColumns(t, onMatch)
    .find((c) => c.key === key)!
    .cell(row, 0);

describe("buildInvoiceItemLinkColumns", () => {
  it("có cột lọc ngày, loại hóa đơn, trạng thái và thay thế", () => {
    const filtered = buildInvoiceItemLinkColumns(t)
      .filter((c) => c.filter)
      .map((c) => c.key);
    expect(filtered).toEqual([
      "invoiceDate",
      "direction",
      "status",
      "substitute",
    ]);
  });

  it("trạng thái và loại hóa đơn hiện nhãn tiếng Việt", () => {
    render(
      <>
        {cellOf("status")}
        {cellOf("direction")}
      </>,
    );
    expect(screen.getByText("Thiếu tồn hóa đơn")).toBeTruthy();
    expect(screen.getByText("Mua vào")).toBeTruthy();
    expect(invoiceItemLinkStatusLabel(t, "PENDING")).toBe("Chờ ghép");
  });

  it("bấm số hóa đơn thì mở ghép tay cho đúng dòng", () => {
    const onMatch = vi.fn();
    render(<>{cellOf("invoiceNo", onMatch)}</>);
    fireEvent.click(screen.getByText("0001234"));
    expect(onMatch).toHaveBeenCalledWith(row);
  });

  it("dòng chưa ghép hiện gạch ở cột mã hàng", () => {
    const column = buildInvoiceItemLinkColumns(t).find(
      (c) => c.key === "itemCode",
    )!;
    expect(column.cell({ ...row, itemCode: null }, 0)).toBe("—");
  });

  it("lựa chọn lọc: đủ 5 trạng thái, 2 loại hóa đơn, cột khác rỗng", () => {
    expect(invoiceItemLinkFilterOptions(t, "status")).toHaveLength(5);
    expect(invoiceItemLinkFilterOptions(t, "direction")).toEqual([
      { value: "IN", label: "Mua vào" },
      { value: "OUT", label: "Bán ra" },
    ]);
    expect(invoiceItemLinkFilterOptions(t, "note")).toEqual([]);
    expect(
      invoiceItemLinkFilterOptions(t, "substitute").map((o) => o.value),
    ).toEqual(["1", "0"]);
  });

  it("cột Thay thế và Bù phiếu nhập: có thì hiện nhãn và số phiếu kèm số lượng, không thì gạch", () => {
    const columns = buildInvoiceItemLinkColumns(t);
    const substitute = columns.find((c) => c.key === "substitute")!;
    const offset = columns.find((c) => c.key === "offsetReceiptNo")!;
    expect(substitute.cell(row, 0)).toBe("—");
    expect(offset.cell(row, 0)).toBe("—");
    render(
      <>
        {substitute.cell({ ...row, isSubstitute: true }, 0)}
        {offset.cell({ ...row, offsetReceiptNo: "PNK-1", offsetQty: 3 }, 0)}
      </>,
    );
    expect(screen.getByText("Thay thế")).toBeTruthy();
    expect(screen.getByText("PNK-1 · 3")).toBeTruthy();
  });
});
