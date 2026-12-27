import {
  isAutoCommissionCategory,
  isAutoDepreciation,
  resolveCostGroup,
  validateOpexAmounts,
  type OperatingExpenseFormValue,
  type OperatingExpenseRecord,
} from "@/v2/core/operating-expenses";
import { OpexDrawerMode } from "./OpexGarageDrawer.type";

const today = () => new Date();

export const emptyOpexForm = (): OperatingExpenseFormValue => ({
  periodYear: today().getFullYear(),
  periodMonth: today().getMonth() + 1,
  categoryKey: "",
  categoryName: "",
  amount: "",
  ojAmount: "",
  note: "",
  recurring: false,
  recurrenceUntilYear: null,
  recurrenceUntilMonth: null,
  branchIds: [],
});

/** Bản ghi → form. Nhân đôi giữ nội dung nhưng bỏ lặp; hoa hồng tự tính không nhân đôi loại. */
export function toOpexForm(
  record: OperatingExpenseRecord | undefined,
  mode: OpexDrawerMode,
): OperatingExpenseFormValue {
  if (!record || mode === OpexDrawerMode.CREATE) return emptyOpexForm();
  const duplicate = mode === OpexDrawerMode.DUPLICATE;
  const keepKey = !(duplicate && isAutoCommissionCategory(record.categoryKey));
  return {
    periodYear: record.periodYear,
    periodMonth: record.periodMonth,
    categoryKey: keepKey ? record.categoryKey : "",
    categoryName: record.categoryName,
    amount: String(Number(record.amount)),
    ojAmount: Number(record.ojAmount) ? String(Number(record.ojAmount)) : "",
    note: record.note ?? "",
    recurring: !duplicate && !!record.recurrenceType,
    recurrenceUntilYear: duplicate
      ? null
      : (record.recurrenceUntilYear ?? null),
    recurrenceUntilMonth: duplicate
      ? null
      : (record.recurrenceUntilMonth ?? null),
    branchIds: record.branchIds ?? [],
  };
}

/** Form đủ trường bắt buộc và số tiền hợp lệ. */
export const isOpexFormValid = (f: OperatingExpenseFormValue) =>
  !!f.categoryKey &&
  !!f.categoryName.trim() &&
  !isAutoCommissionCategory(f.categoryKey) &&
  !isAutoDepreciation(f.categoryKey, f.periodYear) &&
  validateOpexAmounts(f.amount, f.ojAmount) === null;

/** Sửa dòng đang lặp (hoặc vừa bật lặp) mà không đổi kỳ thì hỏi phạm vi áp dụng, giống V1. */
export const needsRecurringScope = (
  record: OperatingExpenseRecord | undefined,
  form: OperatingExpenseFormValue,
) =>
  !!record &&
  (form.recurring || !!record.recurrenceType) &&
  record.periodYear === form.periodYear &&
  record.periodMonth === form.periodMonth;

export const costGroupOf = (f: OperatingExpenseFormValue) =>
  resolveCostGroup(f.categoryKey);
