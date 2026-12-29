import {
  GARAGE_VOUCHER_CONTENTS_LINKED_CASE,
  GARAGE_VOUCHER_CONTENTS_REQUIRING_CASE,
} from "./garageCaseVoucherCatalog";
import type { GarageVoucherDebtPick } from "./garageVoucherDebtLine.rule";

/**
 * Quy tắc chia số tiền một phiếu thu/chi cho nhiều phiếu dịch vụ (hàm thuần, đơn vị đồng).
 * Khớp API: tổng các dòng (gồm phần Khác) ≤ số tiền phiếu, mỗi dòng > 0, không trùng phiếu DV.
 */
export interface GarageVoucherCaseSplitDraft {
  caseId: string | null;
  /** Phần của phiếu dịch vụ, không gồm `other`. */
  amount: number | null;
  /** Có giá trị là đang tick "Khác của phiếu này". */
  other?: GarageVoucherCaseOther | null;
}

/** Tiền gắn với phiếu dịch vụ nhưng không trừ công nợ. */
export interface GarageVoucherCaseOther {
  amount: number | null;
  note: string;
}

export type GarageVoucherCaseSplitError =
  | "OVER_TOTAL"
  | "MISSING_CASE"
  | "INVALID_AMOUNT"
  | "DUPLICATE_CASE"
  | "CASE_LINKED"
  | "CASE_REQUIRED"
  /** Có công nợ nhưng chưa chọn khoản nào, cũng không có phần Khác. */
  | "NO_LINE"
  /** Hoa hồng chi quá số còn nợ; khoản khác được phép dư. */
  | "LINE_OVER"
  | "OTHER_REASON"
  | "LINES_LOADING";

/** Kiểm tra nội dung thanh toán có bắt buộc gắn phiếu DV (hoặc ghi chú lý do) trước khi gọi API. */
export function validateCaseContentRequirement(
  paymentContent: string,
  hasCase: boolean,
  note: string,
): "CASE_LINKED" | "CASE_REQUIRED" | null {
  const content = paymentContent.trim();
  if (!content || hasCase) return null;
  if (GARAGE_VOUCHER_CONTENTS_LINKED_CASE.includes(content))
    return "CASE_LINKED";
  if (GARAGE_VOUCHER_CONTENTS_REQUIRING_CASE.includes(content) && !note.trim())
    return "CASE_REQUIRED";
  return null;
}

const toDong = (value: number | null | undefined): number =>
  Number.isFinite(value) ? Math.round(value as number) : 0;

export function sumCaseSplits(splits: GarageVoucherCaseSplitDraft[]): number {
  return splits.reduce(
    (sum, s) => sum + toDong(s.amount) + toDong(s.other?.amount),
    0,
  );
}

/** Tổng phần Khác của các phiếu dịch vụ. */
export const sumCaseOthers = (splits: GarageVoucherCaseSplitDraft[]): number =>
  splits.reduce((sum, s) => sum + toDong(s.other?.amount), 0);

/** Phần tiền phiếu chưa chia (không âm). */
export function remainingCaseSplit(
  total: number | null,
  splits: GarageVoucherCaseSplitDraft[],
): number {
  return Math.max(0, toDong(total) - sumCaseSplits(splits));
}

/** Gợi ý số tiền dòng mới = min(còn nợ của phiếu DV, phần chưa chia); không có còn nợ thì lấy phần chưa chia. */
export function suggestCaseSplitAmount(
  total: number | null,
  splits: GarageVoucherCaseSplitDraft[],
  balance?: number | null,
): number {
  const remaining = remainingCaseSplit(total, splits);
  if (balance == null || !Number.isFinite(balance)) return remaining;
  return Math.max(0, Math.min(remaining, toDong(balance)));
}

/** Lỗi của danh sách chia; mảng rỗng = hợp lệ. Danh sách rỗng luôn hợp lệ (phiếu không gắn phiếu DV). */
export function validateCaseSplits(
  total: number | null,
  splits: GarageVoucherCaseSplitDraft[],
): GarageVoucherCaseSplitError[] {
  const errors = new Set<GarageVoucherCaseSplitError>();
  const seen = new Set<string>();
  for (const s of splits) {
    if (!s.caseId) errors.add("MISSING_CASE");
    else if (seen.has(s.caseId)) errors.add("DUPLICATE_CASE");
    else seen.add(s.caseId);
    if (s.other ? !(toDong(s.other.amount) > 0) : !(toDong(s.amount) > 0))
      errors.add("INVALID_AMOUNT");
    else if (s.other && !s.other.note.trim()) errors.add("OTHER_REASON");
  }
  if (splits.length && sumCaseSplits(splits) > toDong(total))
    errors.add("OVER_TOTAL");
  return [...errors];
}

/** Chia đều theo đồng; phần lẻ dồn vào dòng đầu để tổng bằng đúng `total`. */
export function splitEvenly(total: number, n: number): number[] {
  if (n <= 0) return [];
  const dong = toDong(total);
  const base = Math.floor(dong / n);
  return Array.from({ length: n }, (_, i) =>
    i === 0 ? dong - base * (n - 1) : base,
  );
}

/**
 * Chia theo tỷ trọng doanh thu, làm tròn theo phần dư lớn nhất để tổng khớp `total`.
 * Tổng doanh thu ≤ 0 → `null` (không chia được).
 */
export function splitByRevenue(
  total: number,
  revenues: (number | null | undefined)[],
): number[] | null {
  const weights = revenues.map((r) => Math.max(0, toDong(r)));
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!weights.length || sum <= 0) return null;
  const dong = toDong(total);
  const exact = weights.map((w) => (dong * w) / sum);
  const result = exact.map(Math.floor);
  let left = dong - result.reduce((a, b) => a + b, 0);
  const order = exact
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const { i } of order) {
    if (left <= 0) break;
    result[i] += 1;
    left -= 1;
  }
  return result;
}

/** Nút chia theo doanh thu dùng được khi có ít nhất một phiếu DV có doanh thu > 0. */
export function canSplitByRevenue(
  revenues: (number | null | undefined)[],
): boolean {
  return revenues.some((r) => toDong(r) > 0);
}

/** Một dòng chia trên form: phiếu DV, số tiền và số liệu tham khảo cho nút chia nhanh. */
export interface GarageVoucherCaseSplitItem extends GarageVoucherCaseSplitDraft {
  /** Khóa React của dòng (ổn định khi đổi phiếu DV). */
  key: string;
  caseCode?: string | null;
  licensePlate?: string | null;
  /** Mã trạng thái phiếu DV; bỏ trống khi nơi mở drawer không có. */
  caseStatus?: string | null;
  /** Tên trạng thái để hiển thị. */
  caseStatusName?: string | null;
  /** Doanh thu phiếu DV (tổng tiền có thuế). */
  revenue?: number | null;
  /** Còn phải thu (phiếu thu) hoặc còn phải trả (phiếu chi) của phiếu DV. */
  balance?: number | null;
  /** Chi phí phiếu DV (null khi chưa có dữ liệu hoặc chưa hoàn thành). */
  cost?: number | null;
  /** Số phải trả của phiếu DV: chi phí trừ HH chung. */
  payableAmount?: number | null;
  /** Còn phải trả của phiếu DV sau các khoản đã chi. */
  remainingPayable?: number | null;
  /** Phải thu khách hàng của phiếu DV. */
  customerReceivable?: number | null;
  /** Phải thu bảo hiểm của phiếu DV. */
  insurerReceivable?: number | null;
  customerName?: string | null;
  /** Phiếu DV có hóa đơn: thường trả qua tài khoản công ty nên gợi ý gắn sao kê. */
  hasInvoice?: boolean;
  /** Các khoản nợ đã chọn, tổng luôn bằng `amount`. Bỏ trống thì hệ thống tự chia. */
  picks?: GarageVoucherDebtPick[];
}

/** Số dòng tối đa, khớp `GARAGE_VOUCHER_MAX_CASE_SPLITS` ở erp-api. */
export const GARAGE_VOUCHER_MAX_CASE_SPLITS = 20;

/** Ghi đè số tiền các dòng theo chia đều. */
export function applyEvenSplit<T extends GarageVoucherCaseSplitItem>(
  items: T[],
  total: number,
): T[] {
  const amounts = splitEvenly(total, items.length);
  return items.map((item, i) => ({ ...item, amount: amounts[i] }));
}

/** Ghi đè số tiền các dòng theo tỷ trọng doanh thu; không chia được thì giữ nguyên. */
export function applyRevenueSplit<T extends GarageVoucherCaseSplitItem>(
  items: T[],
  total: number,
): T[] {
  const amounts = splitByRevenue(
    total,
    items.map((item) => item.revenue),
  );
  return amounts
    ? items.map((item, i) => ({ ...item, amount: amounts[i] }))
    : items;
}

/** Dòng có số tiền lớn hơn còn nợ của phiếu DV (chỉ cảnh báo, không chặn). */
export function isCaseSplitOverBalance(
  item: GarageVoucherCaseSplitItem,
): boolean {
  return (
    item.balance != null &&
    Number.isFinite(item.balance) &&
    toDong(item.amount) > toDong(item.balance)
  );
}
