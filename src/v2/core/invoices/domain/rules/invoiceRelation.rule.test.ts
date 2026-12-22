import { describe, expect, it } from "vitest";
import {
  isOriginalInvoiceUnknown,
  resolveTaxStatusKind,
} from "./invoiceRelation.rule";

const row = (taxInvoiceStatus: number | null, total = 100) => ({
  taxInvoiceStatus,
  taxTab: "new" as const,
  total,
});

describe("invoiceRelation.rule", () => {
  it.each([
    [row(1), "new"],
    [row(null), "new"],
    [row(2), "replacement"],
    [row(3, -946_980), "adjustmentDecrease"],
    [row(3, 5), "adjustmentIncrease"],
    [row(3, 0), "adjustmentInfo"],
    [row(4), "replaced"],
    [row(5), "adjusted"],
    [row(6), "cancelled"],
  ] as const)("%o là %s", (input, kind) => {
    expect(resolveTaxStatusKind(input)).toBe(kind);
  });

  it("chỉ báo chưa rõ hóa đơn gốc với HĐ điều chỉnh/thay thế thiếu liên kết", () => {
    expect(isOriginalInvoiceUnknown({ taxInvoiceStatus: 3 })).toBe(true);
    expect(
      isOriginalInvoiceUnknown({
        taxInvoiceStatus: 3,
        relations: [{ role: "ADJUSTS", invoiceNo: "1474" }],
      }),
    ).toBe(false);
    expect(isOriginalInvoiceUnknown({ taxInvoiceStatus: 5 })).toBe(false);
    // Vừa thay thế vừa bị điều chỉnh: chiều ngược không nói được hóa đơn gốc.
    expect(
      isOriginalInvoiceUnknown({
        taxInvoiceStatus: 2,
        relations: [{ role: "ADJUSTED_BY", invoiceNo: "9" }],
      }),
    ).toBe(true);
  });
});
