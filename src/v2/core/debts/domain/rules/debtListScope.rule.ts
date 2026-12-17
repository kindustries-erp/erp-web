import { DEBT_LIST_SCOPES, type DebtListScope } from "../types/debtGroup.types";

/** Bảng phải thu, phải trả mặc định chỉ hiện nhóm còn nợ (anh chốt 2026-12-03). */
export const DEFAULT_DEBT_LIST_SCOPE: DebtListScope = "outstanding";

export const isDebtListScope = (value: unknown): value is DebtListScope =>
  (DEBT_LIST_SCOPES as readonly unknown[]).includes(value);

/** Đọc phạm vi từ URL hoặc lựa chọn của người dùng; giá trị lạ trả về mặc định. */
export const parseDebtListScope = (value: unknown): DebtListScope =>
  isDebtListScope(value) ? value : DEFAULT_DEBT_LIST_SCOPE;
