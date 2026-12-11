import { describe, expect, it } from "vitest";
import {
  buildGarageCaseDocumentRows,
  formatShare,
  settlementCategoryLabel,
  settlementSourceLabel,
} from "./garageCaseDocument.helper";
import { GarageCaseSide } from "./garageCaseFinancials.type";
import {
  linkedInvoice,
  settlement,
} from "./mocks/garageCaseFinancials.fixture";

const t = (key: string) => key;

describe("garageCaseDocument.helper", () => {
  it("chia chứng từ theo phía; hóa đơn không được tính vào số đã thu, đã chi", () => {
    const settlements = [
      settlement(),
      settlement({ id: "st-2", settlementType: "PAYMENT", payerType: "BH" }),
    ];
    const invoices = [
      linkedInvoice(),
      linkedInvoice({ id: "link-2", linkType: "IN" }),
    ];
    const receivable = buildGarageCaseDocumentRows(
      GarageCaseSide.RECEIVABLE,
      settlements,
      invoices,
      t,
    );
    expect(receivable.map((r) => [r.key, r.counted])).toEqual([
      ["settlement-st-1", true],
      ["invoice-link-1", false],
    ]);
    const payable = buildGarageCaseDocumentRows(
      GarageCaseSide.PAYABLE,
      settlements,
      invoices,
      t,
    );
    expect(payable.map((r) => r.key)).toEqual([
      "settlement-st-2",
      "invoice-link-2",
    ]);
    // Khoản chi không gắn nhãn người trả.
    expect(payable[0].insurerPaid).toBe(false);
  });

  it("nhãn bảo hiểm chỉ theo người trả đã ghi, không đoán từ tên bên mua", () => {
    const [receipt, invoice] = buildGarageCaseDocumentRows(
      GarageCaseSide.RECEIVABLE,
      [settlement({ payerType: "BH" })],
      [linkedInvoice({ buyerName: "Bảo hiểm Bảo Việt" })],
      t,
    );
    expect(receipt.insurerPaid).toBe(true);
    expect(invoice.insurerPaid).toBe(false);
  });

  it("tỷ trọng bỏ trống khi không có tổng hoặc không có số", () => {
    expect(formatShare(1_000_000, 3_000_000)).toBe("33,3%");
    expect(formatShare(1_000_000, null)).toBe("—");
    expect(formatShare(1_000_000, 0)).toBe("—");
    expect(formatShare(null, 100)).toBe("—");
  });

  it("nguồn ghi nhận và loại khoản", () => {
    const key = (name: string) => `v2.garageCaseFinancials.source.${name}`;
    expect(
      settlementSourceLabel(
        settlement({ sourceChannel: "OFF_SYSTEM_MANUAL" }),
        t,
      ),
    ).toBe(key("manual"));
    expect(
      settlementSourceLabel(settlement({ cashflowVoucherId: "v1" }), t),
    ).toBe(key("cashBook"));
    expect(settlementSourceLabel(settlement(), t)).toBe(key("bank"));
    expect(
      settlementSourceLabel(settlement({ bankTransactionId: null }), t),
    ).toBe(key("system"));
    expect(settlementCategoryLabel("MA_LA", t)).toBe("MA_LA");
    expect(settlementCategoryLabel(null, t)).toBeNull();
  });
});
