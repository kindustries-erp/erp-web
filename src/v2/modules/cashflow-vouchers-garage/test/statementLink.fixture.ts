import type {
  GarageStatementCandidate,
  GarageStatementLinkDto,
} from "../api/dtos/garageCashflowStatement.dto";

/** Dòng sao kê giả cho test và story (không phải dữ liệu thật). */
export const statementLine = (
  patch: Partial<GarageStatementCandidate> = {},
): GarageStatementCandidate => ({
  id: "m1",
  voucherCode: "BNK-20261204-0001",
  sourceType: "BANK",
  transDate: "2026-12-04",
  amount: 1_500_000,
  remainingAmount: 1_500_000,
  correspondentName: "KHACH MAU A",
  description: "TT sua xe 30A12345",
  isMatch: true,
  selectable: true,
  ...patch,
});

export const statementCandidates = [
  statementLine(),
  statementLine({
    id: "m2",
    voucherCode: "BNK-20261201-0009",
    transDate: "2026-12-01",
    amount: 8_000_000,
    remainingAmount: 5_000_000,
    correspondentName: "KHACH MAU B",
    description: "Tam ung",
    isMatch: false,
  }),
  statementLine({
    id: "m3",
    voucherCode: "BNK-20261130-0002",
    transDate: "2026-11-30",
    amount: 2_000_000,
    remainingAmount: 500_000,
    correspondentName: null,
    description: "Bao duong",
    isMatch: false,
    selectable: false,
  }),
];

export const statementLink = (
  patch: Partial<GarageStatementLinkDto> = {},
): GarageStatementLinkDto => ({
  linked: false,
  line: null,
  sources: ["BANK", "CASH"],
  suggestionCount: 1,
  affectsPosting: false,
  ...patch,
});
