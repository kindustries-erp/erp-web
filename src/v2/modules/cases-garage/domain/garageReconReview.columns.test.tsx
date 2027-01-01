import { describe, expect, it } from "vitest";
import {
  buildGarageReconReviewColumns,
  buildGarageReconReviewView,
  formatGarageReconCell,
} from "./garageReconReview.columns";

const row = (cells: Record<string, string | number | null>) => ({
  id: "x",
  sheet: "INVOICE",
  rowNumber: 5,
  status: "LINK" as const,
  changeIds: [],
  cells,
  current: null,
  messages: [],
});

describe("garageReconReview.columns", () => {
  it("định dạng tiền, ngày ISO; rỗng thành chuỗi rỗng", () => {
    expect(formatGarageReconCell("amount", 1500000)).toBe(
      formatGarageReconCell("amount", "1500000"),
    );
    expect(formatGarageReconCell("date", "2026-12-01")).toBe("01/12/2026");
    expect(formatGarageReconCell("note", null)).toBe("");
    expect(formatGarageReconCell("note", "Tiền mặt")).toBe("Tiền mặt");
  });

  it("hàng của sheet Đối soát có Hạng mục và số phải thu/trả", () => {
    const columns = buildGarageReconReviewColumns((k) => k);
    const cell = (key: string) =>
      columns
        .find((c) => c.key === key)!
        .cell(row({ category: "Thu bảo hiểm", debtAmount: 6000000 }), 0);
    expect(cell("category")).toBe("Thu bảo hiểm");
    expect(cell("debtAmount")).toBe(formatGarageReconCell("amount", 6000000));
  });

  it("cột Hóa đơn gộp chiều, ký hiệu số, MST", () => {
    const invoice = buildGarageReconReviewColumns((k) => k).find(
      (c) => c.key === "invoice",
    )!;
    expect(
      invoice.cell(
        row({
          direction: "Vào",
          serialNo: "K26",
          invoiceNo: "7",
          sellerTaxCode: "0301",
        }),
        0,
      ),
    ).toBe("Vào · K26 7 · 0301");
  });

  it("view: nhãn ô theo scope, ẩn khóa dòng, ô rỗng trả null", () => {
    const t = (key: string, o?: Record<string, unknown>) =>
      key.endsWith("cells.amount") ? "Số tiền" : String(o?.defaultValue ?? key);
    const view = buildGarageReconReviewView(t, "s");
    expect(view.cellLabel?.("amount", row({}))).toBe("Số tiền");
    expect(view.hiddenCells).toEqual(["rowKey"]);
    expect(view.formatCell?.("note", "", row({}))).toBeNull();
    expect(view.sheetLabel?.("RECON")).toBe("RECON");
  });
});
