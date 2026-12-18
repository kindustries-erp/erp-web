import { describe, expect, it } from "vitest";
import {
  buildGdtResultRows,
  buildXmlResultRows,
} from "./invoiceSyncResult.rows";

const t = (_k: string, fallback: string) => fallback;

describe("invoiceSyncResult.rows", () => {
  it("tổng kết Cổng Thuế, chỉ tô màu khi số > 0", () => {
    const rows = buildGdtResultRows(
      {
        totalItemsFetched: 1200,
        totalFromPortal: 1200,
        pagesFetched: 3,
        imported: 5,
        skipped: 1195,
        direction: "IN",
        errors: [],
        xmlDownloadQueued: 5,
      },
      t,
    );
    expect(rows.map((r) => [r.label, r.value])).toEqual([
      ["Lấy từ Cổng", (1200).toLocaleString("vi-VN")],
      ["Thêm mới", "5"],
      ["Đã có", (1195).toLocaleString("vi-VN")],
      ["XML chờ tải", "5"],
      ["Lỗi", "0"],
    ]);
    expect(rows[1].valueClassName).toBe("text-success");
    expect(rows[4].valueClassName).toBeUndefined();
  });

  it("tổng kết nhập XML đếm theo danh sách", () => {
    const rows = buildXmlResultRows(
      {
        importId: "i",
        runId: "r",
        direction: "OUT",
        total: 3,
        created: 1,
        skipped: [
          {
            filename: "a.xml",
            invoiceNo: "1",
            sellerName: null,
            sellerTaxCode: null,
            reason: "DUPLICATE",
          },
        ],
        errors: [{ filename: "b.xml", reason: "parse" }],
        pdfAttached: [],
        pdfOrphans: [{ filename: "c.pdf", reason: "no match" }],
        pdfSkipped: [
          {
            filename: "d.pdf",
            invoiceNo: "4",
            invoiceId: "inv-4",
            reason: "HAS_PDF",
          },
        ],
      },
      t,
    );
    expect(rows.map((r) => r.value)).toEqual([
      "3",
      "1",
      "1",
      "1",
      "0",
      "1",
      "1",
    ]);
    expect(rows[rows.length - 1].key).toBe("pdfSkipped");
    expect(rows[3].valueClassName).toBe("text-destructive");
  });

  it("API cũ không trả pdfSkipped thì dòng bỏ qua là 0", () => {
    const rows = buildXmlResultRows(
      {
        importId: "i",
        runId: "r",
        direction: "IN",
        total: 0,
        created: 0,
        skipped: [],
        errors: [],
        pdfAttached: [],
        pdfOrphans: [],
      },
      t,
    );
    expect(rows.find((r) => r.key === "pdfSkipped")?.value).toBe("0");
  });
});
