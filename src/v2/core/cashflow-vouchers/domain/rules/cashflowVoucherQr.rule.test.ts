import { describe, expect, it } from "vitest";
import { TransferQrMode } from "@/v2/core/transfer-qr-core";
import {
  buildCashflowTransferContent,
  cashflowQrMode,
  formatCashflowQrBankHint,
  isCashflowAccountNumberInvalid,
  isCashflowQrBankMismatch,
  normalizeCashflowAccountNumber,
  renderCashflowQrDataUrl,
  resolveCashflowQrInfo,
  toCashflowQrFields,
  toCashflowQrPatch,
} from "./cashflowVoucherQr.rule";

const company = {
  id: "acc-1",
  label: "VCB - 0011",
  bankCode: "VCB",
  bin: "970436",
  accountNumber: "0011",
  accountName: "CONG TY",
  logoUrl: null,
};

describe("cashflowVoucherQr.rule", () => {
  it("nội dung CK: ưu tiên ghi chú, không có thì mã phiếu + biển số", () => {
    expect(buildCashflowTransferContent({ note: " Trả NCC " })).toBe("Trả NCC");
    expect(
      buildCashflowTransferContent({
        voucherCode: "PT-1",
        licensePlate: "51A",
      }),
    ).toBe("PT-1 51A");
    expect(buildCashflowTransferContent({})).toBe("");
  });

  it("đã lưu: dùng thông tin trên phiếu", () => {
    const info = resolveCashflowQrInfo({
      voucherType: "PAYMENT",
      saved: { qrBankBin: "970422", qrAccountNumber: "999", qrBankCode: "MB" },
      defaultContent: "PC-1",
      companyAccounts: [company],
    });
    expect(info).toMatchObject({
      bin: "970422",
      accountNumber: "999",
      bankCode: "MB",
      content: "PC-1",
    });
  });

  it("chưa lưu: phiếu thu lấy tài khoản công ty đầu tiên, tên = tên công ty; phiếu chi để trống", () => {
    const base = { saved: {}, defaultContent: "", companyAccounts: [company] };
    expect(
      resolveCashflowQrInfo({
        ...base,
        voucherType: "RECEIPT",
        companyName: "Greenway",
      }),
    ).toMatchObject({
      accountId: "acc-1",
      bin: "970436",
      accountName: "Greenway",
    });
    expect(
      resolveCashflowQrInfo({ ...base, voucherType: "PAYMENT" }),
    ).toMatchObject({ accountId: null, bin: null, accountNumber: "" });
  });

  it("số tài khoản: bỏ ký tự phân cách, kiểm định dạng", () => {
    expect(normalizeCashflowAccountNumber("0123 456.78-9")).toBe("0123456789");
    expect(isCashflowAccountNumberInvalid("")).toBe(false);
    expect(isCashflowAccountNumberInvalid("01@3")).toBe(true);
  });

  it("patch chỉ chứa field được đổi; field lưu đổi chuỗi rỗng thành null", () => {
    expect(toCashflowQrPatch({ accountNumber: "1", bin: null })).toEqual({
      qrAccountNumber: "1",
      qrBankBin: null,
    });
    expect(
      toCashflowQrFields({
        accountId: null,
        bin: "970436",
        bankCode: "",
        accountNumber: "1",
        accountName: "",
        content: "  ",
      }),
    ).toEqual({
      qrCompanyAccountId: null,
      qrBankBin: "970436",
      qrBankCode: null,
      qrAccountNumber: "1",
      qrAccountName: null,
      qrTransferContent: null,
    });
  });

  it("lệch loại: phiếu chi mang tài khoản công ty, phiếu thu mang tài khoản đối tác", () => {
    expect(
      isCashflowQrBankMismatch("PAYMENT", { qrCompanyAccountId: "a" }),
    ).toBe(true);
    expect(isCashflowQrBankMismatch("RECEIPT", { qrAccountNumber: "1" })).toBe(
      true,
    );
    expect(
      isCashflowQrBankMismatch("RECEIPT", {
        qrAccountNumber: "1",
        qrCompanyAccountId: "a",
      }),
    ).toBe(false);
  });

  it("gợi ý ngân hàng, chế độ thẻ QR theo loại phiếu", () => {
    expect(
      formatCashflowQrBankHint({ bankCode: "", accountNumber: "" }),
    ).toBeNull();
    expect(
      formatCashflowQrBankHint({ bankCode: "VCB", accountNumber: "1" }),
    ).toBe("VCB - 1");
    expect(cashflowQrMode("RECEIPT")).toBe(
      TransferQrMode.RECEIVE_FROM_CUSTOMER,
    );
    expect(cashflowQrMode("PAYMENT")).toBe(TransferQrMode.PAY_TO_SUPPLIER);
  });

  it("ảnh QR: thiếu BIN hoặc số TK sai thì null", async () => {
    expect(
      await renderCashflowQrDataUrl({
        bin: null,
        accountNumber: "1",
        amount: 1,
        content: "",
      }),
    ).toBeNull();
    expect(
      await renderCashflowQrDataUrl({
        bin: "970436",
        accountNumber: "01@",
        amount: 1,
        content: "",
      }),
    ).toBeNull();
  });
});
