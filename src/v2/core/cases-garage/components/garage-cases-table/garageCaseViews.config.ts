import { GarageCaseColumnKey as Key } from "./GarageCaseColumns.type";

export enum GarageCaseViewKey {
  OVERVIEW = "overview",
  AUDIT = "audit",
  /** Hiệu quả kinh doanh: doanh thu, chi phí, lợi nhuận, biên LN (tách khỏi Đối soát). */
  BUSINESS = "business",
  ALL_COLUMNS = "all_columns",
}

export const GARAGE_CASE_VIEW_KEYS = Object.values(GarageCaseViewKey);

export const isGarageCaseViewKey = (key: unknown): key is GarageCaseViewKey =>
  GARAGE_CASE_VIEW_KEYS.includes(key as GarageCaseViewKey);

const INFO = [
  Key.CASE_DATE,
  Key.CASE_CODE,
  Key.LICENSE_PLATE,
  Key.VEHICLE_BRAND,
  Key.VEHICLE_MODEL,
  Key.COMPLETED_AT,
  Key.PERIOD_DATE,
  Key.CUSTOMER,
  Key.VOUCHER_CUSTOMER,
  Key.STATUS_NAME,
  Key.CLASSIFICATION,
  Key.EXCLUSION_RULES,
  Key.CHASSIS_NUMBER,
  Key.MANUFACTURE_YEAR,
  Key.PAYER,
  Key.BRANCH_NAME,
  Key.CREATED_AT,
  Key.UPDATED_AT,
];
/** Bộ cột tiền kiểu KGara (phụ tùng, dịch vụ, chiết khấu, chưa thuế, thuế). */
const AMOUNT = [
  Key.PARTS_AMOUNT,
  Key.SERVICE_AMOUNT,
  Key.DISCOUNT_AMOUNT,
  Key.PRE_TAX_AMOUNT,
  Key.VAT_AMOUNT,
];
const PROFIT = [
  Key.INVOICE_NUMBERS,
  Key.EINVOICES,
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
  // Tách Tổng phải trả: chỉ hiện ở Đối soát (Tổng quan, HQKD có danh sách cố định).
  Key.PAYABLE_PARTS,
  Key.PAYABLE_OUTSOURCE,
  Key.PAYABLE_COMMISSION,
  Key.PAYABLE_OTHER,
  Key.PAYABLE_PROGRESS,
  Key.REMAINING_PAYABLE,
  Key.OVER_PAID,
];

/**
 * Cột nhận diện phiếu, đứng đầu Tổng quan, Hiệu quả kinh doanh và Đối soát (bố cục KGara). Hãng xe không nằm
 * ở đây: các view đặt Hãng xe ngay trước cột Cảnh báo.
 */
const IDENTITY = [
  Key.STATUS_NAME,
  Key.CASE_CODE,
  Key.CASE_DATE,
  Key.LICENSE_PLATE,
  Key.VEHICLE_MODEL,
  Key.COMPLETED_AT,
  Key.CUSTOMER,
];

/** View có danh sách cột hiện cố định, đúng thứ tự; mọi cột khác ẩn. */
const VISIBLE: Partial<Record<GarageCaseViewKey, Key[]>> = {
  [GarageCaseViewKey.OVERVIEW]: [
    ...IDENTITY,
    Key.CLASSIFICATION,
    ...AMOUNT,
    Key.RECEIVABLE_PROGRESS,
    Key.EINVOICES,
    Key.VEHICLE_BRAND,
    Key.VOUCHER_CUSTOMER,
    Key.DATA_WARNINGS,
  ],
  [GarageCaseViewKey.BUSINESS]: [
    ...IDENTITY,
    Key.CLASSIFICATION,
    // Không có Tổng phải thu: HQKD chỉ xem lãi lỗ, số phải thu nằm ở Tổng quan và Đối soát.
    Key.REVENUE,
    Key.COST,
    Key.PROFIT,
    Key.MARGIN,
    Key.VEHICLE_BRAND,
    Key.DATA_WARNINGS,
  ],
};

/** Số còn lại đã nằm trong ô phải thu, phải trả nên Đối soát tắt hai cột riêng. */
export const AUDIT_BALANCE_COLUMNS = [Key.OUTSTANDING, Key.REMAINING_PAYABLE];

// Đối soát dòng tiền: chỉ cột thu chi; lãi lỗ nằm ở Hiệu quả kinh doanh.
const AUDIT_HIDDEN = [
  Key.VOUCHER_CUSTOMER,
  Key.CLASSIFICATION,
  Key.EXCLUSION_RULES,
  Key.CHASSIS_NUMBER,
  Key.MANUFACTURE_YEAR,
  Key.PAYER,
  Key.BRANCH_NAME,
  Key.CREATED_AT,
  Key.UPDATED_AT,
  Key.REVENUE,
  Key.COST,
  Key.PROFIT,
  Key.MARGIN,
  ...AMOUNT,
  ...AUDIT_BALANCE_COLUMNS,
];

/** Các cột nhận diện, Thuế GTGT, Số hóa đơn, rồi tới thu chi. */
const AUDIT_LEAD = [...IDENTITY, Key.VAT, Key.INVOICE_NUMBERS, ...PROGRESS];
const AUDIT_TAIL = [Key.EINVOICES, Key.VEHICLE_BRAND, Key.DATA_WARNINGS];

const ALL = [...INFO, ...AMOUNT, ...PROFIT, ...PROGRESS, Key.DATA_WARNINGS];
/** Các cột cho trước, rồi mọi cột còn lại. */
const withRest = (keys: Key[]) => [
  ...keys,
  ...ALL.filter((k) => !keys.includes(k)),
];

/** Các thứ tự mặc định cũ của Đối soát, để nhận ra bảng đã lưu mà người dùng chưa tự kéo cột. */
export const PREVIOUS_AUDIT_ORDERS: readonly (readonly string[])[] = [
  // Trước 2026-12-30.
  [
    ...INFO.filter((k) => k !== Key.VEHICLE_BRAND),
    ...PROGRESS,
    ...PROFIT,
    ...AMOUNT,
    Key.VEHICLE_BRAND,
    Key.DATA_WARNINGS,
  ],
  // KINDU-6850: Thuế GTGT, Số hóa đơn ngay sau Trạng thái.
  withRest([
    Key.STATUS_NAME,
    Key.VAT,
    Key.INVOICE_NUMBERS,
    ...IDENTITY.filter((k) => k !== Key.STATUS_NAME),
    ...PROGRESS,
    ...AUDIT_TAIL,
  ]),
];

export interface GarageCaseViewColumns {
  visibility: Record<string, boolean>;
  order: string[];
}

/** Tổng quan, Hiệu quả kinh doanh theo danh sách cố định; Đối soát xếp cột nhận diện, thu chi, rồi cột ẩn ở cuối. */
export function garageCaseViewColumns(
  view: GarageCaseViewKey,
): GarageCaseViewColumns {
  const fixed = VISIBLE[view];
  if (fixed) {
    const shown = new Set<string>(fixed);
    const order = withRest(fixed);
    return {
      order,
      visibility: Object.fromEntries(order.map((k) => [k, shown.has(k)])),
    };
  }
  const order =
    view === GarageCaseViewKey.AUDIT
      ? withRest([...AUDIT_LEAD, ...AUDIT_TAIL])
      : ALL;
  // Kỳ chủ yếu để lọc, trùng Ngày tiếp nhận hoặc Ngày kết thúc: ẩn ở mọi view, tự bật khi cần.
  const hidden = new Set<string>([
    Key.PERIOD_DATE,
    ...(view === GarageCaseViewKey.AUDIT ? AUDIT_HIDDEN : []),
  ]);
  return {
    order,
    visibility: Object.fromEntries(order.map((k) => [k, !hidden.has(k)])),
  };
}
