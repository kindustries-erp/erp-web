import { describe, expect, it } from "vitest";
import { createGarageVoucherDraft } from "@/v2/core/cases-garage";
import { statementLine } from "../../test/statementLink.fixture";
import {
  asksForStatement,
  draftFromStatementLine,
  draftVoucherRef,
  isOverStatementLine,
} from "./garageCashflowStatementField.rule";

const draft = createGarageVoucherDraft(
  { caseCode: "" },
  "RECEIPT",
  "2026-12-20",
);
const item = { key: "1", caseId: "c1", amount: 1, licensePlate: "30A-1" };
const cash = { ...draft, paymentMethod: "Tiền mặt" };

describe("garageCashflowStatementField.rule", () => {
  it("hỏi sao kê khi tiền qua tài khoản hoặc phiếu DV có hóa đơn", () => {
    expect(asksForStatement(draft, [])).toBe(true);
    expect(asksForStatement(cash, [item])).toBe(false);
    expect(asksForStatement(cash, [{ ...item, hasInvoice: true }])).toBe(true);
    expect(asksForStatement({ ...draft, expected: true }, [])).toBe(false);
  });

  it("tham số tìm lấy biển số của phiếu DV, bỏ số tiền trống", () => {
    expect(draftVoucherRef({ ...draft, amount: 0 }, [item], "v1")).toEqual({
      voucherType: "RECEIPT",
      amount: undefined,
      transDate: "2026-12-20",
      paymentMethod: "Chuyển khoản",
      licensePlate: "30A-1",
      voucherId: "v1",
    });
  });

  it("chưa có số tiền thì lấy theo dòng, có rồi thì giữ và báo khi vượt", () => {
    const line = statementLine({ remainingAmount: 500 });
    expect(draftFromStatementLine(draft, line)).toMatchObject({
      amount: 500,
      transDate: "2026-12-04",
    });
    const own = { ...draft, amount: 900 };
    expect(draftFromStatementLine(own, line)).toBe(own);
    expect(isOverStatementLine(900, line)).toBe(true);
    expect(isOverStatementLine(500, line)).toBe(false);
    expect(isOverStatementLine(900, null)).toBe(false);
  });
});
