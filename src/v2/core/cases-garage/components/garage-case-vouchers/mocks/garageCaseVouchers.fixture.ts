import type { GarageCaseVoucherItem } from "../garageCaseVouchers.type";

/** Phiếu thu chi mẫu cho test và story. */
export const garageCaseVoucher = (
  patch: Partial<GarageCaseVoucherItem> = {},
): GarageCaseVoucherItem => ({
  id: "v-1",
  voucherCode: "PT-202612-001",
  voucherType: "RECEIPT",
  status: "PAID",
  transDate: "2026-12-01",
  amount: 5_000_000,
  payerType: "KH",
  partnerName: "Anh Minh",
  ...patch,
});
