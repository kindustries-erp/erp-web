/** Khóa tab đang lưu trong link, mini view và menu dòng; vị trí trên drawer suy ra từ khóa này. */
export type CashflowDrawerTab =
  | "detail"
  | "netoff"
  | "documents"
  | "attachments"
  | "history";

export type CashflowDrawerMainTab = "detail" | "history";
export type CashflowDrawerSubTab = "netoff" | "documents" | "attachments";

const TABS: readonly CashflowDrawerTab[] = [
  "detail",
  "netoff",
  "documents",
  "attachments",
  "history",
];

/** Khóa lạ hoặc bỏ trống thì mở Chi tiết. */
export const toCashflowDrawerTab = (key?: string | null): CashflowDrawerTab =>
  TABS.find((tab) => tab === key) ?? "detail";

export const cashflowMainTabOf = (
  tab: CashflowDrawerTab,
  canReadInvoices: boolean,
): CashflowDrawerMainTab =>
  tab === "history" && canReadInvoices ? "history" : "detail";

/** Tab con của Chi tiết. Không xem được hóa đơn thì không có Cấn trừ, mở Liên kết. */
export const cashflowSubTabOf = (
  tab: CashflowDrawerTab,
  canReadInvoices: boolean,
): CashflowDrawerSubTab => {
  if (tab === "documents" || tab === "attachments") return tab;
  return canReadInvoices ? "netoff" : "documents";
};
