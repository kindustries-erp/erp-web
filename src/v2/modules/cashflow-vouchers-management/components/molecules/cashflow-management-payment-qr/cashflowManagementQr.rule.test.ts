import { describe, expect, it } from "vitest";
import {
  CashflowQrGap as Gap,
  resolveCashflowReceiverQr,
} from "./cashflowManagementQr.rule";

const none = () => undefined;
const out = (bank: string | null, accountNumber: string | null) =>
  resolveCashflowReceiverQr(
    "OUT",
    { bank, accountNumber, accountName: "NCC mẫu" },
    none,
  );

describe("resolveCashflowReceiverQr", () => {
  it.each([
    ["NGOAI THUONG VN (VCB)", "970436"],
    ["DAU TU VA PHAT TRIEN VN ( BIDV)", "970418"],
    ["CONG THUONG VN (VIETINBANK)", "970415"],
    ["NONG NGHIEP VA PTNT VN (AGRIBANK)", "970405"],
    ["A CHAU (ACB)", "970416"],
    ["TECHCOMBANK", "970407"],
  ])("nhận ra tên ngân hàng trên sao kê: %s", (bank, bin) => {
    expect(out(bank, "0011").value.qrBankBin).toBe(bin);
  });

  it.each([
    [null, null, Gap.RECEIVER],
    ["VCB", null, Gap.ACCOUNT],
    [null, "0011", Gap.BANK],
    ["Ngân hàng lạ", "0011", Gap.UNKNOWN_BANK],
    ["VCB", "00/11?", Gap.INVALID_ACCOUNT],
  ])("thiếu dữ liệu (%s, %s) thì nói rõ, không dựng mã", (bank, acc, gap) => {
    expect(out(bank, acc)).toEqual({ value: {}, gap });
  });

  it("tiền vào cần tài khoản công ty", () => {
    expect(resolveCashflowReceiverQr("IN", null, none).gap).toBe(
      Gap.COMPANY_ACCOUNT,
    );
    expect(
      resolveCashflowReceiverQr(
        "IN",
        {
          bank: "TCB",
          accountNumber: "1903",
          accountName: "Công ty",
          companyAccountId: "a1",
        },
        none,
      ).value,
    ).toMatchObject({
      qrCompanyAccountId: "a1",
      qrBankBin: "970407",
      qrAccountNumber: "1903",
      qrAccountName: "Công ty",
    });
  });
});
