import type { ChartAccount, ChartAccountFormValue } from "./chartAccount";

export const toChartAccountForm = (
  data: ChartAccount,
): ChartAccountFormValue => ({
  accountCode: data.accountCode ?? "",
  accountName: data.accountName ?? "",
  accountType: data.accountType ?? "",
  parentId: data.parentId ?? null,
  description: data.description ?? "",
  isActive: data.isActive,
  isSplit: data.isSplit ?? false,
});

/** Tài khoản con do hệ thống sinh: mã, loại, tài khoản mẹ không sửa tay */
export const isChildChartAccount = (
  data?: { baseAccountId?: string | null } | null,
): boolean => Boolean(data?.baseAccountId);

/** Trả về trường bắt buộc đầu tiên còn trống, `null` là hợp lệ */
export const validateChartAccountForm = (
  form: ChartAccountFormValue,
): "accountCode" | "accountName" | "accountType" | null => {
  if (!form.accountCode.trim()) return "accountCode";
  if (!form.accountName.trim()) return "accountName";
  if (!form.accountType) return "accountType";
  return null;
};

export const isChartAccountFormDirty = (
  form: ChartAccountFormValue,
  initial: ChartAccountFormValue,
): boolean =>
  (Object.keys(form) as (keyof ChartAccountFormValue)[]).some(
    (key) => form[key] !== initial[key],
  );

export const chartAccountLabel = (code: string, name: string): string =>
  `${code} — ${name}`;
