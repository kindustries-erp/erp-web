import { describe, expect, it } from "vitest";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import { toGarageCashflowPrintData } from "./garageCashflowPrint.adapter";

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
});
