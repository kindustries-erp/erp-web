import { describe, expect, it } from "vitest";
import type { CashflowPartnerSuggestion } from "../types/cashflowVoucher.types";
import {
  applyCashflowPartner,
  formatCashflowPartnerHint,
  toCashflowPartnerOptions,
} from "./cashflowPartner.rule";

const partner = (
  over: Partial<CashflowPartnerSuggestion> = {},
): CashflowPartnerSuggestion => ({
  id: "p1",
  name: "Anh Tú",
  payerType: "KH",
  bankBin: "970436",
  bankCode: "VCB",
  accountNumber: "0123456789",
  accountName: "NGUYEN ANH TU",
  useCount: 3,
  lastUsedAt: null,
  ...over,
});

describe("cashflowPartner.rule", () => {
  it("gợi ý có dòng phụ ngân hàng - số TK - tên TK; chỉ có tên thì không có dòng phụ", () => {
    expect(formatCashflowPartnerHint(partner())).toBe(
      "VCB - 0123456789 - NGUYEN ANH TU",
    );
    expect(
      toCashflowPartnerOptions([partner({ accountNumber: null })]),
    ).toEqual([{ value: "p1", label: "Anh Tú", description: undefined }]);
  });

  it("phiếu chi: điền tên + tài khoản nhận, bỏ tài khoản công ty", () => {
    expect(applyCashflowPartner(partner(), "PAYMENT")).toEqual({
      partnerName: "Anh Tú",
      payerType: null,
      qr: {
        qrCompanyAccountId: null,
        qrBankBin: "970436",
        qrBankCode: "VCB",
        qrAccountNumber: "0123456789",
        qrAccountName: "NGUYEN ANH TU",
      },
    });
  });

  it("phiếu chi mà đối tượng chưa có TK: chỉ điền tên", () => {
    expect(
      applyCashflowPartner(partner({ accountNumber: null }), "PAYMENT").qr,
    ).toBeNull();
  });

  it("phiếu thu: điền tên + bên trả, giữ QR tài khoản công ty", () => {
    expect(
      applyCashflowPartner(partner({ payerType: "BH" }), "RECEIPT"),
    ).toEqual({ partnerName: "Anh Tú", payerType: "BH", qr: null });
  });
});
