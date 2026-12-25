import { describe, expect, it } from "vitest";
import {
  formatReceiptDay,
  matchSelectionError,
  pairKeyOf,
  receiptInvoiceStatusOf,
  receiptLineInvoiceStatus,
  suggestMatchQty,
  toMatchInputs,
  type ReceiptInvoiceCandidate,
} from "./receiptInvoice";

const row = (over: Partial<ReceiptInvoiceCandidate> = {}) =>
  ({
    linkId: "k1",
    receiptLineId: "l1",
    openQty: 6,
    matchedQty: 0,
    ...over,
  }) as ReceiptInvoiceCandidate;

describe("receiptInvoice", () => {
  it("dòng chưa có trạng thái từ API: mặc định chờ, khai không thì là không có hóa đơn", () => {
    expect(receiptLineInvoiceStatus({})).toBe("PENDING");
    expect(receiptLineInvoiceStatus({ hasInvoice: false })).toBe("NO_INVOICE");
    expect(
      receiptLineInvoiceStatus({
        hasInvoice: false,
        invoiceStatus: "INVOICED",
      }),
    ).toBe("INVOICED");
  });

  it("phiếu còn một dòng chờ thì cả phiếu chờ", () => {
    expect(receiptInvoiceStatusOf([{ invoiceStatus: "INVOICED" }, {}])).toBe(
      "PENDING",
    );
    expect(
      receiptInvoiceStatusOf([
        { invoiceStatus: "INVOICED" },
        { invoiceStatus: "NO_INVOICE" },
      ]),
    ).toBe("INVOICED");
    expect(receiptInvoiceStatusOf([])).toBeNull();
  });

  it("số điền sẵn lấy phần còn lại, không quá số còn của dòng gợi ý", () => {
    expect(suggestMatchQty(10, {}, row())).toBe(6);
    expect(suggestMatchQty(10, { other: 7 }, row())).toBe(3);
    expect(suggestMatchQty(10, { other: 10 }, row())).toBe(0);
  });

  it("chặn chưa chọn, vượt dòng và vượt tổng", () => {
    const a = row();
    const b = row({ receiptLineId: "l2" });
    const pick = (x: number, y: number) => ({
      [pairKeyOf(a)]: x,
      [pairKeyOf(b)]: y,
    });
    expect(matchSelectionError(10, {}, [a, b])).toBe("EMPTY");
    expect(matchSelectionError(10, pick(4, 0), [a, b])).toBe("EMPTY");
    expect(matchSelectionError(10, pick(7, 1), [a, b])).toBe("OVER_LINE");
    expect(matchSelectionError(10, pick(6, 6), [a, b])).toBe("OVER_TOTAL");
    expect(matchSelectionError(10, pick(6, 4), [a, b])).toBeNull();
  });

  it("cặp đã khớp từ trước gửi tổng cũ cộng mới", () => {
    const a = row({ matchedQty: 4 });
    expect(
      toMatchInputs({ [pairKeyOf(a)]: 2 }, [a, row({ linkId: "k2" })]),
    ).toEqual([{ linkId: "k1", receiptLineId: "l1", qty: 6 }]);
  });

  it("định dạng ngày không phụ thuộc múi giờ", () => {
    expect(formatReceiptDay("2026-12-25")).toBe("25/12/2026");
    expect(formatReceiptDay(null)).toBe("—");
  });
});
