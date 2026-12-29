import { describe, expect, it } from "vitest";
import {
  GarageCaseEinvoiceRole,
  GarageCaseEinvoiceStatus,
  isGarageCaseEinvoiceEligible,
  liveGarageCaseEinvoiceDraft,
  type GarageCaseEinvoiceDraft,
} from "./garageCaseEinvoice.type";

const draft = (o: Partial<GarageCaseEinvoiceDraft>): GarageCaseEinvoiceDraft =>
  ({
    id: "d",
    buyerRole: GarageCaseEinvoiceRole.CUSTOMER,
    status: GarageCaseEinvoiceStatus.SENT,
    ...o,
  }) as GarageCaseEinvoiceDraft;

describe("isGarageCaseEinvoiceEligible", () => {
  it("chỉ cần muốn xuất hóa đơn, trạng thái nào cũng được trừ đã hủy", () => {
    const quoteDetail = { wantsInvoice: true };
    expect(
      isGarageCaseEinvoiceEligible({ status: "COMPLETED", quoteDetail }),
    ).toBe(true);
    expect(
      isGarageCaseEinvoiceEligible({ status: "IN_PROGRESS", quoteDetail }),
    ).toBe(true);
    expect(
      isGarageCaseEinvoiceEligible({ status: "CANCELLED", quoteDetail }),
    ).toBe(false);
    expect(
      isGarageCaseEinvoiceEligible({
        status: "COMPLETED",
        quoteDetail: { wantsInvoice: null },
      }),
    ).toBe(false);
    expect(
      isGarageCaseEinvoiceEligible({ status: "COMPLETED", quoteDetail: null }),
    ).toBe(false);
    expect(
      isGarageCaseEinvoiceEligible({ status: "COMPLETED", wantsInvoice: true }),
    ).toBe(true);
    expect(
      isGarageCaseEinvoiceEligible({
        status: "COMPLETED",
        wantsInvoice: false,
      }),
    ).toBe(false);
  });
});

describe("liveGarageCaseEinvoiceDraft", () => {
  it("bỏ nháp lỗi, lấy nháp mới nhất đúng bên", () => {
    const items = [
      draft({ id: "f", status: GarageCaseEinvoiceStatus.FAILED }),
      draft({ id: "bh", buyerRole: GarageCaseEinvoiceRole.INSURER }),
      draft({ id: "kh" }),
    ];
    expect(
      liveGarageCaseEinvoiceDraft(items, GarageCaseEinvoiceRole.CUSTOMER)?.id,
    ).toBe("kh");
    expect(
      liveGarageCaseEinvoiceDraft(items, GarageCaseEinvoiceRole.INSURER)?.id,
    ).toBe("bh");
    expect(
      liveGarageCaseEinvoiceDraft(
        items.slice(0, 1),
        GarageCaseEinvoiceRole.CUSTOMER,
      ),
    ).toBeUndefined();
  });
});
