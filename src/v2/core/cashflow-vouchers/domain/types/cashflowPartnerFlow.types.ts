import type { CashflowMonthFlow } from "./cashflowOverview.types";

/** Khóa của dòng gom các giao dịch không có tên (khớp API `BLANK_PARTNER_KEY`). */
export const CASHFLOW_BLANK_PARTNER_KEY = "blank";

export interface CashflowPartnerFlowSummaryRow {
  partnerKey: string;
  /** Đối tác trong danh mục; `null` là chưa gắn */
  partnerId: string | null;
  name: string | null;
  cashIn: number;
  cashOut: number;
  net: number;
  count: number;
  lastDate: string | null;
}

export interface CashflowPartnerFlowRow extends CashflowPartnerFlowSummaryRow {
  months: CashflowMonthFlow[];
}

export interface CashflowPartnerFlowSummary {
  partners: number;
  cashIn: number;
  cashOut: number;
  /** Tổng thu và chi của các dòng chưa gắn danh mục */
  unlinked: number;
}

/** `GET .../partners` */
export interface CashflowPartnerFlowPage {
  items: CashflowPartnerFlowRow[];
  pagination: { total: number };
  summary: CashflowPartnerFlowSummary;
  compare: CashflowPartnerFlowSummary | null;
}

/** `GET .../partners/detail` */
export interface CashflowPartnerFlowDetail extends CashflowPartnerFlowRow {
  accounts: { account: string; bank: string | null; count: number }[];
}

export type CashflowPartnerFlowFilter = "ALL" | "IN" | "OUT" | "UNLINKED";

export type CashflowPartnerFlowSort =
  | "size"
  | "cashIn"
  | "cashOut"
  | "net"
  | "lastDate";

/** Điều kiện của tab Theo đối tượng (ngoài kỳ). */
export interface CashflowPartnerFlowQuery {
  search: string;
  flow: CashflowPartnerFlowFilter;
  sort: CashflowPartnerFlowSort;
  page: number;
  pageSize: number;
}
