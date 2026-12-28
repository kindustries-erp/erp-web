import { describe, expect, it } from "vitest";
import {
  diagnosisAnswer,
  diagnosisLine,
} from "../../components/organisms/debt-diagnosis-chat/debtDiagnosis.fixtures";
import {
  debtLineCaution,
  isDebtLineUnused,
  isDebtPartyOwing,
} from "./debtDiagnosisReceipt.rule";

describe("debtDiagnosisReceipt.rule", () => {
  it("dòng đã có phiếu thu thì không lập nữa", () => {
    expect(isDebtLineUnused(diagnosisLine())).toBe(true);
    expect(isDebtLineUnused(diagnosisLine({ receiptCodes: ["PT-9"] }))).toBe(
      false,
    );
  });

  it("bên trả còn nợ mới lập phiếu thu, lệch 1 đồng coi như hết nợ", () => {
    const party = diagnosisAnswer().cases[0].parties[0];
    expect(isDebtPartyOwing(party)).toBe(true);
    expect(isDebtPartyOwing({ ...party, outstanding: 1 })).toBe(false);
  });

  it("nhắc khi dấu hiệu yếu hoặc ghi biển số khác; đã xác nhận thì thôi", () => {
    const weak = diagnosisLine({ strength: "POSSIBLE", signals: ["AMOUNT"] });
    expect(debtLineCaution(diagnosisLine())).toBeNull();
    expect(debtLineCaution(weak)).toBe("weak");
    expect(debtLineCaution({ ...weak, signals: ["NAME", "OTHER_PLATE"] })).toBe(
      "otherPlate",
    );
    const confirmation = {
      id: "f1",
      party: "CUSTOMER" as const,
      byName: null,
      at: "2026-12-24",
    };
    expect(debtLineCaution({ ...weak, confirmation })).toBeNull();
  });
});
