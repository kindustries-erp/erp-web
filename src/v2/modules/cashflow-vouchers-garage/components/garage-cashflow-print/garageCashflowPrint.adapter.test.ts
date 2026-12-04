import { describe, expect, it, vi } from "vitest";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import { TransferQrMode } from "@/v2/core/transfer-qr-core";
import {
  buildGarageCashflowPrintQr,
  toGarageCashflowPrintData,
} from "./garageCashflowPrint.adapter";

vi.mock("@/v2/core/transfer-qr-core", async (orig) => ({
  ...(await orig<typeof import("@/v2/core/transfer-qr-core")>()),
  renderVietQrDataUrl: vi.fn(async () => "data:image/png;base64,QR"),
}));

const record = {
  id: "v1",
  voucherCode: "PC-009",
  voucherType: "PAYMENT",
  status: "PAID",
  transDate: "2026-11-30",
  amount: 1500000,
  caseId: null,
  licensePlate: "51A-1",
  paymentMethod: "Tiền mặt",
  paymentContent: "Chi mua phụ tùng",
  partnerName: "NCC B",
  payerType: "KH",
  note: null,
  source: "MANUAL",
  createdBy: null,
  createdAt: "2026-11-30T00:00:00Z",
} as CashflowVoucherRecord;

describe("toGarageCashflowPrintData", () => {
  it("phiếu chi V2 → mẫu in: loại, đối tượng, lý do kèm biển số, số tiền bằng chữ", () => {
    const data = toGarageCashflowPrintData(record);
    expect(data).toMatchObject({
      variant: "PAYMENT",
      voucherCode: "PC-009",
      partyName: "NCC B",
      reason: "Chi mua phụ tùng - Biển số: 51A-1",
      amount: 1500000,
    });
    expect(data.amountInWords).toMatch(/triệu/i);
    expect(data.qrCodeDataUrl).toBeUndefined();
  });

  it("phiếu có QR đã lưu: bản in có ảnh QR, gợi ý ngân hàng, người nhận, nội dung", async () => {
    const qr = await buildGarageCashflowPrintQr(
      {
        ...record,
        qrBankBin: "970436",
        qrBankCode: "VCB",
        qrAccountNumber: "0123456789",
        qrAccountName: "NCC B",
        qrTransferContent: "PC-009",
      },
      [],
    );
    const data = toGarageCashflowPrintData(record, qr);
    expect(data).toMatchObject({
      qrCodeDataUrl: "data:image/png;base64,QR",
      qrBankHint: "VCB - 0123456789",
      qrContent: "PC-009",
      qrMode: TransferQrMode.PAY_TO_SUPPLIER,
      qrTarget: {
        bin: "970436",
        accountNumber: "0123456789",
        accountName: "NCC B",
      },
    });
  });

  it("phiếu chi chưa có tài khoản nhận: không có thẻ QR", async () => {
    expect(await buildGarageCashflowPrintQr(record, [])).toBeUndefined();
  });
});
