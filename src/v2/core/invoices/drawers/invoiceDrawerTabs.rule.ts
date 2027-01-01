import type { InvoiceDetailTabKey } from "../domain/invoice.types";

export type InvoiceDrawerMainTab = "detail" | "partner" | "history";
export type InvoiceDrawerSubTab =
  | "lines"
  | "accounting"
  | "linked"
  | "documents";

/** Khóa đang lưu trong link, mini view và nơi gọi cũ; vị trí trên khung drawer suy ra từ khóa này. */
const TAB_KEYS: readonly InvoiceDetailTabKey[] = [
  "info",
  "items",
  "partner",
  "partnerLines",
  "partnerDebt",
  "documents",
  "netoff",
  "accounting",
  "history",
];

/** Khóa lạ hoặc bỏ trống thì mở tab Chi tiết. */
export const toInvoiceDetailTabKey = (
  key: string | null | undefined,
): InvoiceDetailTabKey => TAB_KEYS.find((item) => item === key) ?? "info";

/** Ba phần của tab con Chứng từ liên kết, mỗi lần hiện một phần. */
export type InvoiceLinkedView = "diagram" | "netoff" | "links";

/** Link mở thẳng cấn trừ thì vào phần Cấn trừ, còn lại bắt đầu từ sơ đồ. */
export const initialLinkedView = (
  tab: InvoiceDetailTabKey,
): InvoiceLinkedView => (tab === "netoff" ? "netoff" : "diagram");

/** Phần đang chọn không được cấp (thiếu quyền) thì về phần đầu tiên còn lại. */
export const resolveLinkedView = (
  view: InvoiceLinkedView,
  available: readonly InvoiceLinkedView[],
): InvoiceLinkedView | undefined =>
  available.includes(view) ? view : available[0];

export const mainTabOf = (tab: InvoiceDetailTabKey): InvoiceDrawerMainTab => {
  if (tab === "partnerLines" || tab === "partnerDebt") return "partner";
  return tab === "partner" || tab === "history" ? tab : "detail";
};

export const subTabOf = (tab: InvoiceDetailTabKey): InvoiceDrawerSubTab => {
  if (tab === "accounting" || tab === "documents") return tab;
  return tab === "netoff" ? "linked" : "lines";
};

export const SUB_TAB_KEY: Record<InvoiceDrawerSubTab, InvoiceDetailTabKey> = {
  lines: "info",
  accounting: "accounting",
  linked: "netoff",
  documents: "documents",
};
