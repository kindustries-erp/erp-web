import type {
  AssetAllocation,
  AssetClass,
  AssetDescription,
  FixedAssetDetail,
  OpeningPayload,
  PutInUsePayload,
} from "./fixedAssets.types";

/** Kỳ đầu tiên hệ thống tính khấu hao và ngày của số đầu kỳ. */
export const FIRST_MONTH = "2027-01";
export const OPENING_DATE = "2026-12-31";
export const TOOL_MAX_MONTHS = 36;
export const ASSET_MAX_MONTHS = 600;

export const assetMoney = (value: number | null | undefined): string =>
  (value ?? 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 });

/** `2027-01` hoặc `2027-01-01` thành `01/2027`. */
export const monthLabel = (period: string): string => {
  const [year, month] = period.split("-");
  return `${month}/${year}`;
};

/** Tháng đang mở mặc định: tháng này, không sớm hơn kỳ đầu tiên. */
export const defaultMonth = (today = new Date()): string => {
  const now = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  return now < FIRST_MONTH ? FIRST_MONTH : now;
};

/** Mức tháng dự kiến, chỉ để xem trước; số thật do API tính. */
export const monthlyPreview = (
  cost: number,
  months: number | null,
): number | null => (months && months > 0 ? Math.round(cost / months) : null);

export const maxMonthsOf = (assetClass: AssetClass): number =>
  assetClass === "TOOL" ? TOOL_MAX_MONTHS : ASSET_MAX_MONTHS;

export interface AssetUseForm {
  name: string;
  categoryId: string | null;
  inUseDate: string | null;
  months: number | null;
  holderName: string;
  location: string;
  serialNo: string;
  note: string;
  expenseAccountId: string | null;
  /** Trống: toàn bộ chi phí về chi nhánh của thẻ */
  allocations: AssetAllocation[];
}

export const toAssetUseForm = (asset: FixedAssetDetail): AssetUseForm => ({
  name: asset.name,
  categoryId: asset.categoryId,
  inUseDate: asset.inUseDate,
  months: asset.months,
  holderName: asset.holderName ?? "",
  location: asset.location ?? "",
  serialNo: asset.serialNo ?? "",
  note: asset.note ?? "",
  expenseAccountId: asset.expenseAccountId,
  allocations: asset.allocations.map((a) => ({
    branchId: a.branchId,
    expenseAccountId: a.expenseAccountId ?? null,
    percent: a.percent,
  })),
});

const text = (value: string): string | null => value.trim() || null;

export const toAssetDescription = (form: AssetUseForm): AssetDescription => ({
  name: form.name.trim(),
  holderName: text(form.holderName),
  location: text(form.location),
  serialNo: text(form.serialNo),
  note: text(form.note),
  ...(form.expenseAccountId && { expenseAccountId: form.expenseAccountId }),
  allocations: form.allocations,
});

export const toPutInUsePayload = (form: AssetUseForm): PutInUsePayload => ({
  ...toAssetDescription(form),
  inUseDate: form.inUseDate!,
  categoryId: form.categoryId!,
  months: form.months!,
});

/** Mã lỗi, tra chữ ở `v2.fixedAssets.errors.<mã>`. */
export type AssetFormErrors<K extends string> = Partial<Record<K, string>>;

/** Tỷ lệ chia: mỗi chi nhánh một dòng, tổng đúng 100. */
export const allocationError = (rows: AssetAllocation[]): string | null => {
  if (!rows.length) return null;
  if (rows.some((r) => !r.branchId || !(r.percent > 0)))
    return "allocationEmpty";
  if (new Set(rows.map((r) => r.branchId)).size !== rows.length)
    return "allocationDuplicate";
  const total = rows.reduce((sum, r) => sum + Math.round(r.percent * 1000), 0);
  return total === 100_000 ? null : "allocationTotal";
};

const monthsError = (months: number | null, max: number) =>
  !months || months < 1
    ? "required"
    : months > max
      ? max === TOOL_MAX_MONTHS
        ? "toolMonths"
        : "maxMonths"
      : undefined;

const compact = <K extends string>(
  errors: Record<K, string | null | undefined>,
): AssetFormErrors<K> =>
  Object.fromEntries(
    Object.entries(errors).filter(([, value]) => value),
  ) as AssetFormErrors<K>;

export type AssetUseField =
  | "name"
  | "categoryId"
  | "inUseDate"
  | "months"
  | "allocations";

/** `full`: đưa vào dùng, kiểm cả nhóm, ngày và số tháng. */
export const validateAssetUse = (
  form: AssetUseForm,
  assetClass: AssetClass,
  full: boolean,
): AssetFormErrors<AssetUseField> =>
  compact({
    name: form.name.trim() ? null : "required",
    categoryId: full && !form.categoryId ? "required" : null,
    inUseDate: full && !form.inUseDate ? "required" : null,
    months: full ? monthsError(form.months, maxMonthsOf(assetClass)) : null,
    allocations: allocationError(form.allocations),
  });

export interface OpeningForm {
  name: string;
  assetCode: string;
  categoryId: string | null;
  branchId: string | null;
  invoiceFlag: 0 | 1;
  originalCost: number | null;
  months: number | null;
  openingMonths: number | null;
  openingAccumulated: number | null;
  inUseDate: string | null;
  holderName: string;
  location: string;
}

export const emptyOpeningForm = (
  branchId: string | null = null,
): OpeningForm => ({
  name: "",
  assetCode: "",
  categoryId: null,
  branchId,
  invoiceFlag: 1,
  originalCost: null,
  months: null,
  openingMonths: 0,
  openingAccumulated: 0,
  inUseDate: null,
  holderName: "",
  location: "",
});

export type OpeningField = keyof OpeningForm;

/** Cùng quy tắc số đầu kỳ của API, để báo ngay tại ô. */
export const validateOpening = (
  form: OpeningForm,
  assetClass: AssetClass | undefined,
): AssetFormErrors<OpeningField> => {
  const cost = form.originalCost ?? 0;
  const months = form.months ?? 0;
  const done = form.openingMonths ?? 0;
  const accumulated = form.openingAccumulated ?? 0;
  const accumulatedError =
    accumulated > cost
      ? "openingOverCost"
      : done === 0 && accumulated > 0
        ? "openingNeedsMonths"
        : months > 0 && done === months && accumulated !== cost
          ? "openingMustBeFull"
          : null;
  const req = (ok: unknown) => (ok ? null : "required");
  return compact({
    name: req(form.name.trim()),
    categoryId: req(form.categoryId),
    branchId: req(form.branchId),
    originalCost: req(cost > 0),
    months: monthsError(form.months, maxMonthsOf(assetClass ?? "FIXED_ASSET")),
    openingMonths: done > months ? "openingOverMonths" : null,
    openingAccumulated: accumulatedError,
    inUseDate: form.inUseDate
      ? form.inUseDate > OPENING_DATE
        ? "openingDate"
        : null
      : "required",
  } as Record<OpeningField, string | null | undefined>);
};

export const toOpeningPayload = (form: OpeningForm): OpeningPayload => ({
  name: form.name.trim(),
  assetCode: text(form.assetCode),
  categoryId: form.categoryId!,
  branchId: form.branchId ?? undefined,
  invoiceFlag: form.invoiceFlag,
  originalCost: form.originalCost ?? 0,
  months: form.months ?? 0,
  openingMonths: form.openingMonths ?? 0,
  openingAccumulated: form.openingAccumulated ?? 0,
  inUseDate: form.inUseDate!,
  holderName: text(form.holderName),
  location: text(form.location),
});
