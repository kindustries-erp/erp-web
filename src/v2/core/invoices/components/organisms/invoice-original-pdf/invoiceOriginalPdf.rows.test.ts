import { describe, expect, it } from "vitest";
import {
  buildOriginalPdfLookupRows,
  invoicePdfStatusOf,
  originalPdfStatus,
} from "./invoiceOriginalPdf.rows";

const t = (_k: string, fallback: string) => fallback;

describe("originalPdfStatus", () => {
  it("phân biệt nguồn PDF, có file không rõ nguồn, lỗi và chưa có", () => {
    expect(
      originalPdfStatus({ pdfSource: "provider_original", pdfFileKey: "k" }),
    ).toBe("provider_original");
    expect(
      originalPdfStatus({ pdfSource: "manual_upload", pdfFileKey: "k" }),
    ).toBe("manual_upload");
    expect(originalPdfStatus({ pdfSource: null, pdfFileKey: "k" })).toBe(
      "attached",
    );
    expect(originalPdfStatus({ pdfSource: "failed", pdfFileKey: null })).toBe(
      "failed",
    );
    expect(originalPdfStatus({})).toBe("none");
  });
});

describe("invoicePdfStatusOf", () => {
  it("API báo có file thì không ghi là chưa có hay tải lỗi", () => {
    expect(invoicePdfStatusOf({ pdfStatus: "AVAILABLE" })).toBe("attached");
    expect(
      invoicePdfStatusOf({ pdfSource: "failed", pdfStatus: "AVAILABLE" }),
    ).toBe("attached");
    expect(invoicePdfStatusOf({ pdfSource: "failed" })).toBe("failed");
    expect(invoicePdfStatusOf({})).toBe("none");
  });
});

describe("buildOriginalPdfLookupRows", () => {
  it("chỉ hiện trường có giá trị, bỏ gợi ý trùng mã tra cứu", () => {
    const rows = buildOriginalPdfLookupRows(
      {
        providerCode: "MISA",
        providerName: "MISA meInvoice",
        msttcgp: "0101243150",
        lookupCode: "ABC",
        lookupUrl: null,
        hints: [
          { label: "Mã bí mật", value: "ABC" },
          { label: "Mã khác", value: "XYZ" },
        ],
      },
      t,
    );
    expect(rows.map((r) => r.value)).toEqual([
      "MISA meInvoice",
      "0101243150",
      "ABC",
      "XYZ",
    ]);
    expect(buildOriginalPdfLookupRows(null, t)).toEqual([]);
  });
});
