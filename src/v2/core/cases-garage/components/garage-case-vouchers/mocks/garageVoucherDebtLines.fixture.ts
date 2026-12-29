import type { GarageVoucherDebtLine } from "../garageVoucherDebtLine.rule";

/** Khoản nợ giả cho test và story (không phải dữ liệu thật). */
export const debtLine = (
  partyType: GarageVoucherDebtLine["partyType"],
  balance: number,
  patch: Partial<GarageVoucherDebtLine> = {},
): GarageVoucherDebtLine => ({
  debtId: `${partyType}-${patch.partyKey ?? ""}`,
  direction:
    partyType === "CUSTOMER" || partyType === "INSURER"
      ? "RECEIVABLE"
      : "PAYABLE",
  partyType,
  partyKey: "",
  partyCode: null,
  partyName: null,
  originalAmount: balance,
  settledAmount: 0,
  balance,
  voucherAmount: 0,
  ...patch,
});

export const receivableLines = [
  debtLine("CUSTOMER", 5_000_000, { partyName: "Khách mẫu A" }),
  debtLine("INSURER", 8_000_000, { partyName: "Bảo hiểm mẫu" }),
];

export const payableLines = [
  debtLine("SUPPLIER", 1_500_000, { originalAmount: 2_000_000 }),
  debtLine("SUPPLIER", 3_000_000, {
    partyKey: "NCC1",
    partyName: "NCC sơn mẫu",
  }),
  debtLine("SUPPLIER", 0, {
    partyKey: "NCC2",
    partyName: "NCC kính mẫu",
    originalAmount: 800_000,
  }),
  debtLine("COMMISSION_BROKER", 500_000),
];
