import { describe, expect, it } from "vitest";
import { debtMatchText } from "./debtDiagnosisMatch.rule";

const t = (key: string, params?: Record<string, string>) =>
  params ? `Khớp ${params.parts}` : key.split(".").pop()!;

describe("debtMatchText", () => {
  it("ghi các khoản khớp rồi tới mã phiếu thu chi", () => {
    expect(debtMatchText(t, ["RECEIPT", "TOTAL"], ["PT-1", "PT-2"])).toBe(
      "Khớp TOTAL, RECEIPT PT-1, PT-2",
    );
  });

  it("khớp theo biển số, mã hoặc tên thì không ghi", () => {
    expect(debtMatchText(t, ["PLATE"], [])).toBe("");
    expect(debtMatchText(t, ["CODE", "NAME"], [])).toBe("");
  });
});
