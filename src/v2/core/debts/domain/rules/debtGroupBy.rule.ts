import {
  DEBT_GROUP_BY,
  DEBT_RECEIVABLE_GROUP_BY,
  type DebtAmounts,
  type DebtDirection,
  type DebtGroupBy,
  type DebtPartyType,
} from "../types/debtGroup.types";

/** Mặc định gộp theo xe cho cả phải thu và phải trả (anh chốt 2026-12-03). */
export const DEFAULT_DEBT_GROUP_BY: DebtGroupBy = "vehicle";

export const isDebtGroupBy = (value: unknown): value is DebtGroupBy =>
  (DEBT_RECEIVABLE_GROUP_BY as readonly unknown[]).includes(value);

/** Đọc `groupBy` từ URL hoặc lưu trữ; giá trị lạ trả về mặc định. */
export const parseDebtGroupBy = (value: unknown): DebtGroupBy =>
  isDebtGroupBy(value) ? value : DEFAULT_DEBT_GROUP_BY;

/** Các cách gộp chọn được của một chiều nợ. */
export const debtGroupByOptions = (
  direction: DebtDirection,
): readonly DebtGroupBy[] =>
  direction === "RECEIVABLE" ? DEBT_RECEIVABLE_GROUP_BY : DEBT_GROUP_BY;

/** Cách gộp áp cho một chiều nợ: cách không có ở chiều đó (theo tháng ở phải trả) thì về mặc định. */
export const debtGroupByOf = (
  direction: DebtDirection,
  groupBy: DebtGroupBy,
): DebtGroupBy =>
  debtGroupByOptions(direction).includes(groupBy)
    ? groupBy
    : DEFAULT_DEBT_GROUP_BY;

/** `2026-08` thành `08/2026`. */
export const debtMonthText = (groupKey: string): string =>
  groupKey.split("-").reverse().join("/");

/** Nhóm không gắn được xe, khách hay bên công nợ: API để riêng theo phiếu với khóa `case:<id>`. */
export const isUnassignedDebtGroupKey = (groupKey: string): boolean =>
  /(^|\|)case:/.test(groupKey);

/** Mã giữ chỗ của API (vật tư kho, đối tác chưa xác định): web dịch sang chữ đọc được. */
export const DEBT_PLACEHOLDER_PARTY_CODES = [
  "VAT_TU_KHO",
  "NCC_CHUA_XAC_DINH",
  "MG_CHUA_XAC_DINH",
  "GDV_CHUA_XAC_DINH",
  "BH_CHUA_XAC_DINH",
] as const;
export type DebtPlaceholderPartyCode =
  (typeof DEBT_PLACEHOLDER_PARTY_CODES)[number];

/** Mã giữ chỗ trong khóa nhóm theo đối tượng (`<loại>|<mã>[|name:...]`); không phải thì null. */
export function debtPlaceholderPartyCode(
  groupBy: DebtGroupBy,
  groupKey: string,
): DebtPlaceholderPartyCode | null {
  if (groupBy !== "party") return null;
  const code = groupKey.split("|")[1] ?? "";
  return (DEBT_PLACEHOLDER_PARTY_CODES as readonly string[]).includes(code)
    ? (code as DebtPlaceholderPartyCode)
    : null;
}

type Translate = (key: string, fallback?: string) => string;

/**
 * Tên hiển thị của nhóm: mã giữ chỗ dịch theo ngôn ngữ; nhóm không gắn được (khóa `case:`) hiện
 * "Không biển số" (theo xe) hoặc "Chưa gắn"; còn lại là tên API trả.
 */
export function debtGroupLabel(
  t: Translate,
  row: { groupBy: DebtGroupBy; groupKey: string; groupLabel: string },
): string {
  if (row.groupBy === "month") {
    return `${t("v2.debts.groupBy.month", "Tháng")} ${debtMonthText(row.groupKey)}`;
  }
  const placeholder = debtPlaceholderPartyCode(row.groupBy, row.groupKey);
  if (placeholder) {
    return t(`v2.debts.placeholderParty.${placeholder}`, row.groupLabel);
  }
  if (row.groupLabel && !isUnassignedDebtGroupKey(row.groupKey)) {
    return row.groupLabel;
  }
  return row.groupBy === "vehicle"
    ? t("v2.debts.noPlate", "Không biển số")
    : row.groupLabel || t("v2.debts.unassigned", "Chưa gắn");
}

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
