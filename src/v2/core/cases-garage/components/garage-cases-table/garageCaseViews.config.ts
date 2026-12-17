import { GarageCaseColumnKey as Key } from "./GarageCaseColumns.type";

export enum GarageCaseViewKey {
  OVERVIEW = "overview",
  AUDIT = "audit",
  ALL_COLUMNS = "all_columns",
}

export const GARAGE_CASE_VIEW_KEYS = Object.values(GarageCaseViewKey);

export const isGarageCaseViewKey = (key: unknown): key is GarageCaseViewKey =>
  GARAGE_CASE_VIEW_KEYS.includes(key as GarageCaseViewKey);

const INFO = [
  Key.CASE_DATE,
  Key.COMPLETED_AT,
  Key.CASE_CODE,
  Key.LICENSE_PLATE,
  Key.VEHICLE_INFO,
  Key.CUSTOMER,
  Key.STATUS_NAME,
  Key.CLASSIFICATION,
  Key.EXCLUSION_RULES,
  Key.CHASSIS_NUMBER,
  Key.VEHICLE_BRAND,
  Key.VEHICLE_MODEL,
  Key.MANUFACTURE_YEAR,
  Key.PAYER,
  Key.BRANCH_NAME,
  Key.CREATED_AT,
  Key.UPDATED_AT,
];
const PROFIT = [
  Key.INVOICE_NUMBERS,
  Key.VAT,
  Key.REVENUE,
  Key.COST,
  Key.PROFIT,
  Key.MARGIN,
];
const PROGRESS = [
  Key.CUSTOMER_RECEIVABLE,
  Key.INSURER_RECEIVABLE,
  Key.RECEIVABLE_PROGRESS,
  Key.OUTSTANDING,
  Key.OVER_COLLECTED,
  Key.PAYABLE_PROGRESS,
  Key.REMAINING_PAYABLE,
  Key.OVER_PAID,
];

const HIDDEN: Record<GarageCaseViewKey, Key[]> = {
  [GarageCaseViewKey.OVERVIEW]: [
    Key.EXCLUSION_RULES,
    Key.CHASSIS_NUMBER,
    Key.VEHICLE_BRAND,
    Key.VEHICLE_MODEL,
    Key.MANUFACTURE_YEAR,
    Key.PAYER,
    Key.BRANCH_NAME,
    Key.CREATED_AT,
    Key.UPDATED_AT,
    Key.CUSTOMER_RECEIVABLE,
    Key.INSURER_RECEIVABLE,
    Key.OUTSTANDING,
    Key.REMAINING_PAYABLE,
    Key.OVER_COLLECTED,
    Key.OVER_PAID,
  ],
  // Đối soát dòng tiền: bỏ các cột không thuộc thu chi.
  [GarageCaseViewKey.AUDIT]: [
    Key.CLASSIFICATION,
    Key.EXCLUSION_RULES,
    Key.CHASSIS_NUMBER,
    Key.VEHICLE_BRAND,
    Key.VEHICLE_MODEL,
    Key.MANUFACTURE_YEAR,
    Key.PAYER,
    Key.BRANCH_NAME,
    Key.CREATED_AT,
    Key.UPDATED_AT,
    Key.MARGIN,
  ],
  [GarageCaseViewKey.ALL_COLUMNS]: [],
};

export interface GarageCaseViewColumns {
  visibility: Record<string, boolean>;
  order: string[];
}

/** Đối soát đưa cột thu chi lên trước doanh thu, lãi. */
export function garageCaseViewColumns(
  view: GarageCaseViewKey,
): GarageCaseViewColumns {
  const order =
    view === GarageCaseViewKey.AUDIT
      ? [...INFO, ...PROGRESS, ...PROFIT, Key.DATA_WARNINGS]
      : [...INFO, ...PROFIT, ...PROGRESS, Key.DATA_WARNINGS];
  const hidden = new Set<string>(HIDDEN[view]);
  return {
    order,
    visibility: Object.fromEntries(order.map((k) => [k, !hidden.has(k)])),
  };
}
