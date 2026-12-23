import { describe, expect, it } from "vitest";
import type { GarageCaseDetail } from "../../cases";
import {
  buildGarageExpectedProfitPrint,
  buildGarageRepairQuotePrint,
} from "../garage-case-print/garageCasePrint.helper";
import { createNewGarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import { createNewGarageCaseLineDraft } from "./garageCaseEntryLines.helper";
import { buildGarageCaseDraftPreview } from "./garageCaseEntryPreview.helper";

const NEW_RECORD = {
  origin: "NATIVE",
  overriddenFields: [],
  services: [],
} as unknown as GarageCaseDetail;

function draft() {
  const d = createNewGarageCaseEntryDraft();
  d.header.licensePlate = " 51K-123.45 ";
  d.header.customerName = "Anh Bình";
  d.header.customerPhone = "912345678";
  d.lines = [
    {
      ...createNewGarageCaseLineDraft(1, "DV"),
      productName: "Thay nhớt",
      quantity: 1,
      unitPrice: 500_000,
      taxRate: 10,
    },
    {
      ...createNewGarageCaseLineDraft(2),
      productCode: "HH-1",
      quantity: 2,
      unitPrice: 250_000,
      lineDiscountAmount: 100_000,
      taxRate: 10,
    },
    createNewGarageCaseLineDraft(3),
  ];
  d.quote.discountRate = 10;
  return d;
}

describe("buildGarageCaseDraftPreview", () => {
  it("dựng phiếu in từ nháp chưa lưu: đầu phiếu, dòng (bỏ dòng trống), tổng như server", () => {
    const preview = buildGarageCaseDraftPreview(NEW_RECORD, draft());
    expect(preview.licensePlate).toBe("51K-123.45");
    expect(preview.customerName).toBe("Anh Bình");
    expect(preview.services).toHaveLength(2);
    // Trước thuế 500.000 + (500.000 − 100.000) = 900.000; chiết khấu 10% = 90.000; VAT 10% = 81.000
    expect(preview.quoteDetail?.preTaxAmount).toBe(900_000);
    expect(preview.quoteDetail?.discountAmount).toBe(90_000);
    expect(preview.vatAmount).toBe(81_000);
    expect(preview.totalAmountWithTax).toBe(891_000);
  });

  it("bản in Báo giá sửa chữa đọc được phiếu xem trước", () => {
    const model = buildGarageRepairQuotePrint(
      buildGarageCaseDraftPreview(NEW_RECORD, draft()),
    );
    expect(model.services.rows.map((r) => r.name)).toEqual(["Thay nhớt"]);
    expect(model.parts.rows[0]).toMatchObject({
      code: "HH-1",
      amount: 500_000,
      afterDiscount: 400_000,
    });
    expect(model.party.phone).toContain("912");
    expect(model.totals).toMatchObject({
      subtotal: 900_000,
      discount: 90_000,
      vat: 81_000,
      total: 891_000,
    });
  });

  it("Lợi nhuận dự kiến in từ nháp: lấy giá vốn, tiền GCN và chiết khấu đang nhập", () => {
    const d = draft();
    d.lines[0] = { ...d.lines[0], unitCost: 300_000, isOutsourced: true };
    d.lines[1] = { ...d.lines[1], unitCost: 100_000 };
    const record = {
      ...NEW_RECORD,
      quoteDetail: { goodsTotalAmount: 1, afterPenaltyAmount: 1 },
    } as GarageCaseDetail;
    const { services, totals } = buildGarageExpectedProfitPrint(
      buildGarageCaseDraftPreview(record, d),
    );
    expect(services.rows[0].outsourceCost).toBe(300_000);
    expect(totals.costs).toMatchObject({
      partsInCase: 200_000,
      outsource: 300_000,
    });
    expect(totals.afterDiscount).toBe(810_000);
    expect(totals.profit).toBe(310_000);
  });
});
