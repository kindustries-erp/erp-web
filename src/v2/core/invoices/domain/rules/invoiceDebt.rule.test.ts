import { describe, expect, it } from "vitest";
import { mockInvoice } from "../../components/organisms/invoice-items-section/InvoiceItemsSection.mock";
import {
  formatSignedAmount,
  hasOwnDebt,
  isAdjustmentUnmatched,
  matchedOriginalOf,
  replacedInvoiceOf,
  replacementOf,
  resolveInvoiceDebt,
} from "./invoiceDebt.rule";

const row = { ...mockInvoice, total: 1000, paid: 0 };

describe("invoiceDebt.rule", () => {
  it("dùng số của server khi có", () => {
    expect(
      resolveInvoiceDebt({
        ...row,
        totalAmount: 1000,
        adjustmentAmount: -1000,
        effectiveAmount: 0,
        netOffAmount: 400,
        remainingAmount: 0,
        overpaidAmount: 400,
      }),
    ).toEqual({
      total: 1000,
      adjustment: -1000,
      effective: 0,
      paid: 400,
      remaining: 0,
      overpaid: 400,
    });
  });

  it("thiếu số thì suy ra: tăng làm còn lại tăng, thu dư không thành nợ âm", () => {
    expect(
      resolveInvoiceDebt({ ...row, adjustmentAmount: 200, paid: 1000 }),
    ).toMatchObject({ effective: 1200, remaining: 200, overpaid: 0 });
    expect(
      resolveInvoiceDebt({ ...row, adjustmentAmount: -600, paid: 1000 }),
    ).toMatchObject({ effective: 400, remaining: 0, overpaid: 600 });
  });

  it("hóa đơn giảm chưa ghép giữ số âm, không báo thu vượt", () => {
    expect(resolveInvoiceDebt({ ...row, total: -300 })).toMatchObject({
      remaining: -300,
      overpaid: 0,
    });
  });

  it("chỉ coi là đã ghép khi quan hệ có matchId", () => {
    const relation = { role: "ADJUSTS" as const, id: "o", invoiceNo: "1827" };
    const adjusting = { ...row, total: -300, taxInvoiceStatus: 3 };
    expect(matchedOriginalOf({ relations: [relation] })).toBeUndefined();
    expect(isAdjustmentUnmatched({ ...adjusting, relations: [relation] })).toBe(
      true,
    );
    const matched = [{ ...relation, matchId: "m" }];
    expect(matchedOriginalOf({ relations: matched })?.invoiceNo).toBe("1827");
    expect(isAdjustmentUnmatched({ ...adjusting, relations: matched })).toBe(
      false,
    );
  });

  it("điều chỉnh thông tin (0đ), hóa đơn thường và hóa đơn đã hủy không cần ghép", () => {
    expect(
      isAdjustmentUnmatched({ ...row, total: 0, taxInvoiceStatus: 3 }),
    ).toBe(false);
    expect(isAdjustmentUnmatched({ ...row, taxInvoiceStatus: 1 })).toBe(false);
    expect(
      isAdjustmentUnmatched({ ...row, total: -5, taxInvoiceStatus: 6 }),
    ).toBe(false);
  });

  it("thay thế: chênh so với giá trị cũ; chiều ngược phải có id", () => {
    expect(
      replacedInvoiceOf({
        total: 1_171_122,
        relations: [
          { role: "REPLACES", invoiceNo: "134", totalAmount: 1_157_055 },
        ],
      }),
    ).toEqual({ invoiceNo: "134", difference: 14_067 });
    expect(
      replacedInvoiceOf({
        total: 1,
        relations: [{ role: "REPLACES", invoiceNo: "9" }],
      })?.difference,
    ).toBeNull();
    expect(
      replacementOf({ relations: [{ role: "REPLACED_BY", invoiceNo: "21" }] }),
    ).toBeUndefined();
  });

  it("số có dấu", () => {
    expect(formatSignedAmount(14067)).toBe("+14.067");
    expect(formatSignedAmount(-5)).toBe("-5");
    expect(formatSignedAmount(0)).toBe("0");
  });

  it("công nợ riêng: bỏ hóa đơn đã bị thay thế và bản điều chỉnh đã ghép", () => {
    const relation = { id: "o1", role: "ADJUSTS" };
    const withRelation = (over: object) =>
      ({ ...row, relations: [{ ...relation, ...over }] }) as typeof row;

    expect(hasOwnDebt({ ...row, isCounted: true })).toBe(true);
    expect(hasOwnDebt({ ...row, isCounted: false })).toBe(false);
    expect(hasOwnDebt(withRelation({ matchId: null }))).toBe(true);
    expect(hasOwnDebt(withRelation({ matchId: "m1" }))).toBe(false);
  });
});
