import { describe, expect, it } from "vitest";
import { CASHFLOW_ANSWER_VERDICTS } from "../types/cashflowQuestion.types";
import {
  answerInvoiceLabel,
  answerLineCode,
  CASHFLOW_ANSWER_TONE,
} from "./cashflowQuestion.rule";

describe("cashflowQuestion.rule", () => {
  it("số hóa đơn hiện đúng dạng", () => {
    expect(answerInvoiceLabel({ serialNo: "C26T", invoiceNo: "45" })).toBe(
      "C26T-45",
    );
    expect(answerInvoiceLabel({ serialNo: null, invoiceNo: "45" })).toBe("45");
    expect(answerInvoiceLabel({ serialNo: null, invoiceNo: null })).toBe("–");
  });

  it("hiện mã giao dịch, không có thì hiện mã phiếu", () => {
    const line = { referenceNumber: "FT1", voucherCode: "BNK-1" };
    expect(answerLineCode(line)).toBe("FT1");
    expect(answerLineCode({ ...line, referenceNumber: null })).toBe("BNK-1");
  });

  it("chỉ cấn đủ mới là xong, mọi kết luận đều có mức độ", () => {
    const ok = CASHFLOW_ANSWER_VERDICTS.filter(
      (v) => CASHFLOW_ANSWER_TONE[v] === "ok",
    );
    expect(ok).toEqual(["NETTED_FULL"]);
    CASHFLOW_ANSWER_VERDICTS.forEach((v) =>
      expect(CASHFLOW_ANSWER_TONE[v]).toBeTruthy(),
    );
  });
});
