/** Nguồn tiền: sao kê ngân hàng hoặc sổ quỹ. */
export type CashflowMoneySource = "BANK" | "CASH";

export interface CashflowOverviewTotals {
  cashIn: number;
  cashOut: number;
  count: number;
}

export interface CashflowMonthFlow {
  /** `yyyy-MM` */
  month: string;
  cashIn: number;
  cashOut: number;
}

export interface CashflowPurposeAmount {
  /** `null`: chưa phân loại */
  purpose: string | null;
  amount: number;
}

export interface CashflowOverviewAccount {
  id: string;
  sourceType: CashflowMoneySource;
  name: string;
  accountNumber: string | null;
  balance: number;
}

export interface CashflowTopPayment {
  id: string;
  date: string;
  sourceType: CashflowMoneySource;
  partnerName: string | null;
  description: string | null;
  amount: number;
}

/** `GET .../overview`. Thu chi không tính chuyển nội bộ; số dư thì có, khớp báo cáo B03. */
export interface CashflowOverviewData {
  openingBalance: number;
  closingBalance: number;
  totals: CashflowOverviewTotals;
  compare: CashflowOverviewTotals | null;
  unclassifiedCount: number;
  months: (CashflowMonthFlow & { balance: number })[];
  purposesIn: CashflowPurposeAmount[];
  purposesOut: CashflowPurposeAmount[];
  accounts: CashflowOverviewAccount[];
  topOut: CashflowTopPayment[];
}
