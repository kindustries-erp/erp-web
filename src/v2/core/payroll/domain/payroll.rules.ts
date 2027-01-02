import type {
  CostSplit,
  PayItemKind,
  PayrollProfile,
  PayrollProfileInput,
  PayrollProfileRow,
  StatutoryRules,
  TaxMethod,
} from "./payroll.types";

export const INCOME_KINDS: readonly PayItemKind[] = [
  "COMMISSION",
  "PIECEWORK",
  "BONUS",
  "THIRTEENTH",
  "OTHER_INCOME",
];
export const DEDUCTION_KINDS: readonly PayItemKind[] = [
  "PENALTY",
  "ADVANCE",
  "OTHER_DEDUCTION",
];
export const TAX_METHODS: readonly TaxMethod[] = [
  "PROGRESSIVE",
  "FLAT",
  "NONE",
];
const OFFICIAL = "OFFICIAL";

export const payMoney = (value: number | null | undefined): string =>
  (value ?? 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 });

export const payPercent = (value: number): string =>
  `${value.toLocaleString("vi-VN", { maximumFractionDigits: 3 })}%`;

export const sumRates = (rates: Record<string, number>): number =>
  Math.round(Object.values(rates).reduce((s, r) => s + r, 0) * 1000) / 1000;

export const allowanceTotal = (profile: PayrollProfile): number =>
  profile.allowances.reduce((sum, item) => sum + item.amount, 0);

/** Hồ sơ mở để sửa: lấy bản đang hiệu lực, hoặc mặc định theo loại hợp đồng cho người mới. */
export function toProfileForm(
  row: PayrollProfileRow,
  branchId: string,
  period: string,
): PayrollProfileInput {
  const official = row.employmentType === OFFICIAL;
  const p = row.profile;
  return {
    employeeId: row.employeeId,
    branchId: p?.branchId ?? branchId,
    effectiveFrom: period,
    baseSalary: p?.baseSalary ?? 0,
    insured: p?.insured ?? official,
    insuranceSalary: p?.insuranceSalary ?? 0,
    allowances: p?.allowances ?? [],
    dependents: p?.dependents ?? 0,
    taxMethod: p?.taxMethod ?? (official ? "PROGRESSIVE" : "FLAT"),
    costSplits: p?.costSplits ?? [],
    note: p?.note ?? null,
  };
}

export type ProfileError =
  | "baseSalary"
  | "insuranceSalary"
  | "allowances"
  | "costSplits";

const splitsOk = (splits: CostSplit[]): boolean =>
  !splits.length ||
  (splits.every((s) => s.branchId && s.percent > 0) &&
    new Set(splits.map((s) => s.branchId)).size === splits.length &&
    Math.abs(splits.reduce((sum, s) => sum + s.percent, 0) - 100) < 0.0005);

/** Các phần chưa hợp lệ của hồ sơ lương. */
export function profileErrors(form: PayrollProfileInput): ProfileError[] {
  const names = form.allowances.map((a) => a.name.trim().toLowerCase());
  const errors: [ProfileError, boolean][] = [
    ["baseSalary", form.baseSalary <= 0],
    ["insuranceSalary", form.insured && form.insuranceSalary <= 0],
    [
      "allowances",
      names.some((n) => !n) || new Set(names).size !== names.length,
    ],
    ["costSplits", !splitsOk(form.costSplits)],
  ];
  return errors.filter(([, bad]) => bad).map(([key]) => key);
}

/** Bậc thuế phải tăng dần, chỉ bậc cuối để trống mức trên. */
export const bracketsOk = (brackets: StatutoryRules["brackets"]): boolean =>
  brackets.length > 0 &&
  brackets.every((b, i) =>
    i === brackets.length - 1
      ? b.upTo === null
      : b.upTo !== null && b.upTo > (brackets[i - 1]?.upTo ?? 0),
  );
