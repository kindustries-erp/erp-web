import type { InvoiceDirection } from "@/v2/core/invoices";

/** CUSTOMER: phải thu (hóa đơn bán ra); SUPPLIER: phải trả (hóa đơn mua vào). */
export type InvoiceDebtPartnerType = "CUSTOMER" | "SUPPLIER";

/** Lọc dòng sổ cái theo Y: "" là tất cả, "1" là có hóa đơn, "0" là không hóa đơn. */
export type InvoiceDebtFlag = "" | "1" | "0";

/** Tiền tố khóa của dòng gộp các đối tác liên kết "Cùng một đối tượng". */
export const DEBT_GROUP_PREFIX = "GROUP:";

/** Một dòng công nợ đã gộp vào dòng nhóm. */
export interface InvoiceDebtMember {
  id: string;
  taxCode: string | null;
  partnerName: string | null;
  ledgerBalance: number;
  balanceAmount: number;
}

/** Khóa của dòng gom các bút toán 131/331 chưa gắn đối tượng. */
export const UNASSIGNED_DEBT_KEY = "UNASSIGNED";

/**
 * Công nợ của một đối tác trong chi nhánh đang xem. Số chính lấy từ sổ cái 131/331 (bút toán chờ duyệt
 * và đã duyệt, gồm cả khoản không hóa đơn); các cột hóa đơn dùng để đối chiếu.
 */
export interface InvoiceDebt {
  /** MST; `NAME:<tên>` (hóa đơn không MST); `PARTNER:<id>` (đối tác không MST); `UNASSIGNED` (chưa gắn đối tượng) */
  id: string;
  taxCode: string | null;
  partnerName: string | null;
  invoiceCount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  partnerId: string | null;
  ledgerDebit: number;
  ledgerCredit: number;
  /** Số dư sổ cái: phải thu = Nợ trừ Có của 131; phải trả = Có trừ Nợ của 331 */
  ledgerBalance: number;
  ledgerBalanceY1: number;
  ledgerBalanceY0: number;
  /** Phần số dư thuộc bút toán chờ duyệt */
  pendingBalance: number;
  /** Số dư sổ cái trừ còn lại theo hóa đơn */
  differenceAmount: number;
  /** Số ngày của hóa đơn còn nợ lâu nhất; `null` = đã trả hết */
  maxAgingDays: number | null;
  /** yyyy-MM-dd */
  lastInvoiceDate: string | null;
  /** Số đối tác của nhóm liên kết; 1 khi không gộp */
  memberCount?: number;
  /** Các dòng đã gộp; chỉ có ở dòng nhóm */
  members?: InvoiceDebtMember[] | null;
}

export const isDebtGroupRow = (row: Pick<InvoiceDebt, "id">) =>
  row.id.startsWith(DEBT_GROUP_PREFIX);

/** Đối tác đang mở trong drawer chi tiết, kèm tab (phải thu hay phải trả) đã bấm. */
export interface InvoiceDebtDrawerTarget {
  partnerType: InvoiceDebtPartnerType;
  row: InvoiceDebt;
  invoiceFlag: InvoiceDebtFlag;
}

/** Một dòng 131/331 trong sổ chi tiết công nợ của đối tác. */
export interface LedgerDebtLine {
  id: string;
  entryId: string;
  entryNo: string | null;
  /** yyyy-MM-dd */
  entryDate: string | null;
  status: string;
  sourceType: string | null;
  sourceId: string | null;
  description: string | null;
  accountCode: string;
  invoiceFlag: number;
  debit: number;
  credit: number;
  branchId: string | null;
}

export const debtDirection = (
  type: InvoiceDebtPartnerType,
): InvoiceDirection => (type === "SUPPLIER" ? "IN" : "OUT");

/** Phần trăm đã thanh toán, 0 đến 100; `null` khi tổng hóa đơn không dương. */
export const debtPaidPercent = (
  row: Pick<InvoiceDebt, "totalAmount" | "paidAmount">,
): number | null =>
  row.totalAmount > 0
    ? Math.min(100, Math.max(0, (row.paidAmount / row.totalAmount) * 100))
    : null;
