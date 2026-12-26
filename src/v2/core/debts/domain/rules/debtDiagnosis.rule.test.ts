import { describe, expect, it } from "vitest";
import { diagnosisAnswer } from "../../components/organisms/debt-diagnosis-chat/debtDiagnosis.fixtures";
import type { DebtDiagnosisPartyResult } from "../types/debtDiagnosis.types";
import {
  debtBankStep,
  debtCaseNeedsAction,
  debtPartyDue,
  debtPartyTodo,
  debtReceiptStep,
  sortDebtDiagnosisCases,
} from "./debtDiagnosis.rule";

const base = diagnosisAnswer().cases[0];
const party = (over: Partial<DebtDiagnosisPartyResult>) => ({
  ...base.parties[0],
  foundAmount: 0,
  candidates: [],
  ...over,
});
const receipt = base.parties[0].receipts[0];

describe("debtDiagnosis.rule", () => {
  it("số còn thiếu gồm cả tiền tìm thấy trên sao kê; âm khi thu dư", () => {
    expect(debtPartyDue(base.parties[0])).toBe(5_148_700);
    expect(debtPartyDue(party({ difference: -200_000 }))).toBe(-200_000);
  });

  it.each([
    [{ paid: 0, difference: 100 }, "NONE"],
    [{ paid: 50, difference: 100 }, "SHORT"],
    [{ paid: 100, difference: 0 }, "FULL"],
    [{ paid: 300, difference: -200 }, "OVER"],
  ] as const)("bước phiếu thu %o → %s", (over, step) => {
    expect(debtReceiptStep(party(over))).toBe(step);
  });

  it("bước sao kê theo thứ tự ưu tiên", () => {
    const of = (
      over: Partial<DebtDiagnosisPartyResult>,
      invoice: "OK" | "NOT_REQUIRED" = "OK",
    ) => debtBankStep(party(over), invoice);
    expect(of({}, "NOT_REQUIRED")).toBe("SKIPPED");
    expect(of({})).toBe("UNLINKED");
    expect(of({ receipts: [{ ...receipt, evidence: "MATCHED" }] })).toBe(
      "UNLINKED",
    );
    expect(of({ receipts: [], foundAmount: 500 })).toBe("FOUND");
    expect(of({ receipts: [] })).toBe("EMPTY");
    expect(of({ receipts: [{ ...receipt, evidence: "NOT_BANK" }] })).toBe(
      "CASH",
    );
    expect(of({ receipts: [{ ...receipt, evidence: "LINKED" }] })).toBe(
      "LINKED",
    );
  });

  it("phiếu cần xử lý đứng trước; đã thu đủ và đủ bằng chứng mới là xong", () => {
    const done = {
      ...base,
      caseId: "c2",
      parties: [party({ verdict: "PAID" })],
    };
    const invoiceWrong = {
      ...done,
      caseId: "c3",
      invoice: { ...base.invoice, status: "MISSING" as const },
    };
    expect(debtCaseNeedsAction(done)).toBe(false);
    expect(debtCaseNeedsAction(invoiceWrong)).toBe(true);
    expect(
      sortDebtDiagnosisCases([done, base, invoiceWrong]).map((c) => c.caseId),
    ).toEqual(["c1", "c3", "c2"]);
  });

  it("đã thu đủ và hóa đơn sai không có việc cần làm ở cấp bên trả", () => {
    expect(debtPartyTodo("PAID")).toBeNull();
    expect(debtPartyTodo("NOT_CHECKED")).toBeNull();
    expect(debtPartyTodo("UNPAID")).toBe("UNPAID");
  });
});
