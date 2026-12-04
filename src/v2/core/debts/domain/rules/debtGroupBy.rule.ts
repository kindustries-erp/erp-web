import {
  DEBT_GROUP_BY,
  type DebtAmounts,
  type DebtDirection,
  type DebtGroupBy,
  type DebtPartyType,
} from "../types/debtGroup.types";

/** Mặc định gộp theo xe cho cả phải thu và phải trả (anh chốt 2026-12-03). */
export const DEFAULT_DEBT_GROUP_BY: DebtGroupBy = "vehicle";

export const isDebtGroupBy = (value: unknown): value is DebtGroupBy =>
  (DEBT_GROUP_BY as readonly unknown[]).includes(value);

/** Đọc `groupBy` từ URL hoặc lưu trữ; giá trị lạ trả về mặc định. */
export const parseDebtGroupBy = (value: unknown): DebtGroupBy =>
  isDebtGroupBy(value) ? value : DEFAULT_DEBT_GROUP_BY;

/** Nhóm không gắn được xe, khách hay bên công nợ: API để riêng theo phiếu với khóa `case:<id>`. */
export const isUnassignedDebtGroupKey = (groupKey: string): boolean =>
  /(^|\|)case:/.test(groupKey);

const PARTIES: Record<DebtDirection, readonly DebtPartyType[]> = {
  RECEIVABLE: ["CUSTOMER", "INSURER"],
  PAYABLE: ["SUPPLIER", "COMMISSION_BROKER"],
};

const PARTY_FIELD: Record<
  DebtPartyType,
  keyof Pick<
    DebtAmounts,
    | "customerBalance"
    | "insurerBalance"
    | "supplierBalance"
    | "commissionBalance"
  >
> = {
  CUSTOMER: "customerBalance",
  INSURER: "insurerBalance",
  SUPPLIER: "supplierBalance",
  COMMISSION_BROKER: "commissionBalance",
};

export const debtPartiesOf = (direction: DebtDirection) => PARTIES[direction];

export interface DebtPartyAmount {
  party: DebtPartyType;
  amount: number;
}

/** Phần còn nợ theo bên công nợ của chiều nợ; bỏ phần bằng 0 khi `skipZero`. */
export function debtPartyAmounts(
  direction: DebtDirection,
  row: DebtAmounts,
  skipZero = false,
): DebtPartyAmount[] {
  return PARTIES[direction]
    .map((party) => ({ party, amount: row[PARTY_FIELD[party]] }))
    .filter((x) => !skipZero || x.amount !== 0);
}
