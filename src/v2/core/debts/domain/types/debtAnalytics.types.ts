import type { DebtGroupBy } from "./debtGroup.types";

/** Mốc tuổi nợ (bảng mốc thời gian), khớp `GET overview/time-horizons/:horizon/cases`. */
export const DEBT_AGING_HORIZONS = [
  "nextWeekDue",
  "nextMonthDue",
  "overdue31To60",
  "overdue61To90",
  "criticalOverdue90Plus",
] as const;
export type DebtAgingHorizon = (typeof DEBT_AGING_HORIZONS)[number];

/** Mốc dự báo theo hạn thanh toán (ngày tính nợ + 30). */
export const DEBT_FORECAST_HORIZONS = [
  "forecastNext7Days",
  "forecastNext30Days",
] as const;
export type DebtForecastHorizon = (typeof DEBT_FORECAST_HORIZONS)[number];

export type DebtHorizon = DebtAgingHorizon | DebtForecastHorizon;

export interface DebtHorizonAmounts {
  receivable: number;
  payable: number;
  net: number;
}

export type DebtAgingBracket = "0_30" | "31_60" | "61_90" | "over_90";

export interface DebtAgingComparisonItem {
  bracket: DebtAgingBracket;
  label: string;
  receivableAmount: number;
  payableAmount: number;
  netAmount: number;
}

/** Loại thu, chi vượt, khớp `GET overview/excess/:kind/cases`. */
export const DEBT_EXCESS_KINDS = [
  "over-collected",
  "over-paid",
  "supplier-excess",
] as const;
export type DebtExcessKind = (typeof DEBT_EXCESS_KINDS)[number];

export interface DebtAnalyticsSummary {
  totalReceivable: number;
  paidReceivable: number;
  remainingReceivable: number;
  totalPayable: number;
  paidPayable: number;
  remainingPayable: number;
  netBalance: number;
  collectionRate: number;
  paymentRate: number;
  /** Thu dư, chi dư, chi vượt phần NCC. API cũ chưa trả các trường này. */
  overCollected?: number;
  overCollectedCount?: number;
  overPaid?: number;
  overPaidCount?: number;
  supplierExcess?: number;
  supplierExcessCount?: number;
}

export interface DebtTopGroup {
  groupBy?: DebtGroupBy;
  groupKey?: string;
  licensePlates?: string[];
  accountKey: string;
  partnerCode: string;
  partnerName: string;
  totalAmount: number;
  balanceAmount: number;
  overdueAmount: number;
  maxAgingDays: number;
  caseCount: number;
}

export interface DebtCashTrendPoint {
  label: string;
  cashIn: number;
  cashOut: number;
  netCash: number;
}

/** Phát sinh, đã thanh toán, còn lại của các khoản nợ phát sinh trong một tháng. */
export interface DebtMonthAmounts {
  total: number;
  paid: number;
  remaining: number;
  caseCount: number;
}

export interface DebtMonth {
  /** `yyyy-MM`, tháng phát sinh nợ (không phải tháng thu chi) */
  month: string;
  receivable: DebtMonthAmounts & {
    /** Còn thu theo bên, cộng lại bằng `remaining` */
    remainingBy: { customer: number; insurer: number };
  };
  payable: DebtMonthAmounts & {
    /** Còn trả theo bên; `parts` đã gồm `unclassified` (chưa rõ phụ tùng hay gia công ngoài) */
    remainingBy: {
      parts: number;
      outsource: number;
      commission: number;
      unclassified: number;
    };
  };
}

/** Response `GET overview`. */
export interface DebtAnalytics {
  summary: DebtAnalyticsSummary;
  agingComparison: DebtAgingComparisonItem[];
  timeHorizons: Record<DebtAgingHorizon, DebtHorizonAmounts> & {
    /** @deprecated bằng overdue31To60 + overdue61To90 */
    overdue30To90?: DebtHorizonAmounts;
  };
  forecastHorizons: {
    next7Days: DebtHorizonAmounts;
    next30Days: DebtHorizonAmounts;
    expectedCashflow: DebtHorizonAmounts;
    defaultRiskProvision: {
      receivableRisk: number;
      payableRisk: number;
      netRisk: number;
    };
  };
  cashTrend: DebtCashTrendPoint[];
  /** Mọi tháng có phát sinh nợ, cũ trước mới sau; API cũ chưa trả. */
  months?: DebtMonth[];
  topReceivableCustomers: DebtTopGroup[];
  topPayableSuppliers: DebtTopGroup[];
}

/** Một phiếu trong danh sách theo mốc. */
export interface DebtHorizonCaseRow {
  id: string;
  caseId: string | null;
  soChungTu: string | null;
  bienSoXe: string | null;
  accountKey: string;
  customerCode: string | null;
  customerName: string | null;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  completionDate: string | null;
  agingDays: number;
  branchExternalId: string | null;
  status: string;
  description: string;
}

export interface DebtHorizonTopPartner {
  groupBy?: DebtGroupBy;
  groupKey?: string;
  licensePlates?: string[];
  accountKey: string;
  partnerCode: string;
  partnerName: string;
  partnerType: "CUSTOMER" | "VEHICLE" | "PARTY";
  balanceAmount: number;
  caseCount: number;
  sharePercentage: number;
}

/** `extraData.summary` của danh sách theo mốc. */
export interface DebtHorizonSummary {
  horizon: string;
  horizonLabel: string;
  receivableAmount: number;
  receivableTotalAmount: number;
  receivedAmount: number;
  receivableCount: number;
  topPartners: DebtHorizonTopPartner[];
}

/** Một phiếu thu/chi vượt; số tiền chỉ gồm các khoản nợ đang vượt của phiếu. */
export interface DebtExcessCaseRow {
  id: string;
  caseId: string | null;
  caseCode: string;
  licensePlate: string;
  customerName: string;
  partyNames: string;
  dueBaseDate: string | null;
  totalAmount: number;
  paidAmount: number;
  excessAmount: number;
}

/** `extraData.summary` của danh sách phiếu thu/chi vượt. */
export interface DebtExcessSummary {
  kind: DebtExcessKind;
  totalAmount: number;
  paidAmount: number;
  excessAmount: number;
  caseCount: number;
}
