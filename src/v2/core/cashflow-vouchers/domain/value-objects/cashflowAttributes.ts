export const CASHFLOW_CLASSIFICATION_VALUES = [
  "OPERATING",
  "INVESTING",
  "FINANCING",
  "OTHER",
] as const;

export type CashflowClassification =
  (typeof CASHFLOW_CLASSIFICATION_VALUES)[number];

export type CashflowDirection = "IN" | "OUT";

/** Mã chỉ tiêu B03-DN (phương pháp trực tiếp). */
export type B03Code =
  | "01"
  | "02"
  | "03"
  | "04"
  | "05"
  | "06"
  | "07"
  | "21"
  | "22"
  | "23"
  | "24"
  | "25"
  | "26"
  | "27"
  | "31"
  | "32"
  | "33"
  | "34"
  | "35"
  | "36";

interface PurposeDefinition {
  classification: CashflowClassification;
  /** Chiều có mặt là chiều được dùng; null là dùng được nhưng không lên B03. */
  b03: Partial<Record<CashflowDirection, B03Code | null>>;
}

/**
 * Mirror của API `CASHFLOW_PURPOSE_CATALOG`: người dùng chỉ chọn Mục đích, nhóm và chỉ tiêu B03
 * suy ra theo chiều thu / chi. Thứ tự là thứ tự hiển thị.
 */
export const CASHFLOW_PURPOSE_CATALOG = {
  CUSTOMER_PAYMENT: { classification: "OPERATING", b03: { IN: "01" } },
  INSURANCE_CLAIM: { classification: "OPERATING", b03: { IN: "01" } },
  SUPPLIER_PAYMENT: { classification: "OPERATING", b03: { OUT: "02" } },
  OPEX: { classification: "OPERATING", b03: { OUT: "02" } },
  RENT: { classification: "OPERATING", b03: { OUT: "02" } },
  SALARY: { classification: "OPERATING", b03: { OUT: "03" } },
  SOCIAL_INSURANCE: { classification: "OPERATING", b03: { OUT: "03" } },
  INTEREST_EXPENSE: { classification: "OPERATING", b03: { OUT: "04" } },
  TAX_CIT: { classification: "OPERATING", b03: { OUT: "05" } },
  TAX_VAT: { classification: "OPERATING", b03: { OUT: "07" } },
  TAX_OTHER: { classification: "OPERATING", b03: { OUT: "07" } },
  ADVANCE: { classification: "OPERATING", b03: { IN: "06", OUT: "07" } },
  REFUND: { classification: "OPERATING", b03: { IN: "06", OUT: "07" } },
  BANK_FEE: { classification: "OPERATING", b03: { IN: "06", OUT: "07" } },
  OTHER: { classification: "OPERATING", b03: { IN: "06", OUT: "07" } },
  ASSET_PURCHASE: { classification: "INVESTING", b03: { OUT: "21" } },
  ASSET_DISPOSAL: { classification: "INVESTING", b03: { IN: "22" } },
  LENDING: { classification: "INVESTING", b03: { IN: "24", OUT: "23" } },
  INVESTMENT: { classification: "INVESTING", b03: { IN: "26", OUT: "25" } },
  INTEREST_INCOME: { classification: "INVESTING", b03: { IN: "27" } },
  CAPITAL: { classification: "FINANCING", b03: { IN: "31", OUT: "32" } },
  LOAN: { classification: "FINANCING", b03: { IN: "33", OUT: "34" } },
  DIVIDEND_PAID: { classification: "FINANCING", b03: { OUT: "36" } },
  INTERNAL_TRANSFER: { classification: "OTHER", b03: { IN: null, OUT: null } },
} as const satisfies Record<string, PurposeDefinition>;

export type CashflowPurpose = keyof typeof CASHFLOW_PURPOSE_CATALOG;

export const CASHFLOW_PURPOSE_VALUES = Object.keys(
  CASHFLOW_PURPOSE_CATALOG,
) as CashflowPurpose[];

const definitionOf = (
  purpose: string | null | undefined,
): PurposeDefinition | undefined =>
  purpose
    ? (CASHFLOW_PURPOSE_CATALOG as Record<string, PurposeDefinition>)[purpose]
    : undefined;

/** Nhóm của mỗi mục đích (sinh từ catalog). */
export const CASHFLOW_PURPOSES_BY_CLASSIFICATION = Object.fromEntries(
  CASHFLOW_CLASSIFICATION_VALUES.map((c) => [
    c,
    CASHFLOW_PURPOSE_VALUES.filter(
      (p) => CASHFLOW_PURPOSE_CATALOG[p].classification === c,
    ),
  ]),
) as unknown as Record<CashflowClassification, readonly CashflowPurpose[]>;

export const classificationOf = (
  purpose: string | null | undefined,
): CashflowClassification | null =>
  definitionOf(purpose)?.classification ?? null;

export const b03CodeOf = (
  purpose: string | null | undefined,
  direction: CashflowDirection,
): B03Code | null => definitionOf(purpose)?.b03[direction] ?? null;

export const isPurposeAllowedForDirection = (
  purpose: string | null | undefined,
  direction: CashflowDirection,
): boolean => {
  if (!purpose) return true;
  const def = definitionOf(purpose);
  return !!def && direction in def.b03;
};

/** Mục đích chọn được cho một chiều; không rõ chiều thì trả tất cả. */
export const purposesForDirection = (
  direction: CashflowDirection | null | undefined,
): CashflowPurpose[] =>
  direction
    ? CASHFLOW_PURPOSE_VALUES.filter((p) =>
        isPurposeAllowedForDirection(p, direction),
      )
    : [...CASHFLOW_PURPOSE_VALUES];

export const isPurposeAllowed = (
  classification: CashflowClassification | null | undefined,
  purpose: CashflowPurpose | null | undefined,
): boolean => {
  if (!purpose) return true;
  if (!classification) return false;
  return CASHFLOW_PURPOSES_BY_CLASSIFICATION[classification].includes(purpose);
};
