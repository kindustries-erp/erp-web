import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type {
  CashflowImportPreview,
  CashflowImportPreviewRow,
} from "../../../api/dtos/cashflowImport.dto";
import { formatImportDate } from "../../../utils/cashflowImportDate";

/** Nhỏ hơn mức này là sai số làm tròn, không phải chênh lệch. */
const BALANCE_TOLERANCE = 0.01;
const MONEY_FIELDS = ["debitAmount", "creditAmount", "balance"];

/** Dòng nghi trùng người dùng không chọn: gửi lên để API bỏ qua. */
export const skipKeysOf = (
  rows: CashflowImportPreviewRow[],
  included: ReadonlySet<string>,
): string[] =>
  rows
    .filter((r) => r.status === "SUSPECT" && !included.has(r.key))
    .map((r) => r.key);

/** Số dòng sẽ được ghi hoặc cập nhật nếu bấm Import. */
export const importableCount = (
  preview: CashflowImportPreview,
  included: ReadonlySet<string>,
): number =>
  preview.summary.newCount + preview.summary.updateCount + included.size;

export interface BalanceVerdict {
  fileClosing: number;
  computed: number;
  diff: number;
}

/**
 * Số dư cuối trong file so với số hệ thống tự cộng sau import, tính cả dòng nghi trùng đang chọn.
 * `null` khi không so được (file không có số dư hoặc chưa nhập số dư đầu kỳ).
 */
export const balanceVerdict = (
  preview: CashflowImportPreview,
  included: ReadonlySet<string>,
): BalanceVerdict | null => {
  const { fileClosing, computedClosing } = preview.balanceCheck;
  if (fileClosing === null || computedClosing === null) return null;
  const extra = preview.rows
    .filter(
      (r) => r.status === "SUSPECT" && included.has(r.key) && r.countsInClosing,
    )
    .reduce((sum, r) => sum + r.creditAmount - r.debitAmount, 0);
  const computed = computedClosing + extra;
  const diff = fileClosing - computed;
  return {
    fileClosing,
    computed,
    diff: Math.abs(diff) < BALANCE_TOLERANCE ? 0 : diff,
  };
};

/** Giá trị cũ / mới của một trường thay đổi, theo kiểu dữ liệu của trường. */
export const formatChangeValue = (
  field: string,
  value: string | null,
): string => {
  if (value === null || value === "") return "—";
  if (field === "transactedAt") return formatImportDate(value, true);
  if (MONEY_FIELDS.includes(field)) return formatAmount(Number(value));
  return value;
};
