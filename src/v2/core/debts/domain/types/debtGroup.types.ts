/**
 * Kiểu dữ liệu công nợ V2 (họ debts), khớp response `/api/v2/cashflow-garage/debts`.
 * Phải thu và phải trả dùng chung một dạng dòng; `groupBy` quyết định cách gộp.
 */
export const DEBT_GROUP_BY = ["vehicle", "customer", "party"] as const;

/** Cách gộp của phải thu: thêm theo tháng (tháng của ngày tính nợ). Phải trả và Tổng quan không có. */
export const DEBT_RECEIVABLE_GROUP_BY = [...DEBT_GROUP_BY, "month"] as const;
export type DebtGroupBy = (typeof DEBT_RECEIVABLE_GROUP_BY)[number];

/** Phạm vi bảng: chỉ nhóm còn nợ, hoặc cả nhóm đã trả hết. */
export const DEBT_LIST_SCOPES = ["outstanding", "all"] as const;
export type DebtListScope = (typeof DEBT_LIST_SCOPES)[number];

export type DebtDirection = "RECEIVABLE" | "PAYABLE";

/** Bên công nợ trên sổ nợ. */
export type DebtPartyType =
  | "CUSTOMER"
  | "INSURER"
  | "SUPPLIER"
  | "COMMISSION_BROKER";

/** Bên công nợ theo tên tham số API (`party` của `.../allocations`). */
export type DebtPartyKey = "customer" | "insurer" | "supplier" | "commission";

/** Một phiếu thu/chi đã phân bổ vào khoản nợ của nhóm (`GET .../allocations`). */
export interface DebtGroupAllocation {
  allocationId: string;
  voucherId: string | null;
  voucherCode: string;
  sourceType: string;
  transDate: string | null;
  amount: number;
  paymentMethod: string | null;
  partnerName: string;
  caseId: string | null;
  caseCode: string;
  licensePlate: string;
}

/** Tình trạng hóa đơn của khoản nợ, theo thứ tự hiện trong bộ lọc. Hóa đơn không làm giảm công nợ. */
export const DEBT_INVOICE_STATUSES = [
  "NONE",
  "LINKED",
  "PARTIAL",
  "FULL",
  "NOT_REQUIRED",
  "REVIEW",
] as const;
export type DebtInvoiceStatus = (typeof DEBT_INVOICE_STATUSES)[number];

/** Cột tiền chung của mọi dòng công nợ. Ngày dạng `YYYY-MM-DD`. */
export interface DebtAmounts {
  caseCount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  /** Theo bên: tổng phát sinh, đã thu/đã trả, còn nợ. */
  customerTotal: number;
  customerPaid: number;
  customerBalance: number;
  insurerTotal: number;
  insurerPaid: number;
  insurerBalance: number;
  supplierTotal: number;
  supplierPaid: number;
  supplierBalance: number;
  commissionTotal: number;
  commissionPaid: number;
  commissionBalance: number;
  latestDate: string | null;
  oldestDate: string | null;
  maxAgingDays: number;
  aging0_30: number;
  aging31_60: number;
  aging61_90: number;
  agingOver90: number;
  /** Số cần hóa đơn, đã có, còn thiếu; `null` khi không được xem hóa đơn. */
  invoiceRequired: number | null;
  invoicedAmount: number | null;
  invoiceMissing: number | null;
  invoiceStatus: DebtInvoiceStatus | null;
}

/** Một dòng công nợ đã gộp; mở chi tiết bằng `groupBy` + `groupKey`. */
export interface DebtGroupRow extends DebtAmounts {
  groupBy: DebtGroupBy;
  groupKey: string;
  groupLabel: string;
  licensePlates: string[];
  chassisNumbers: string;
  vehicleBrandNames: string;
  vehicleModelNames: string;
  customerNames: string;
  customerCodes: string;
  partyNames: string;
  accountKey: string;
  branchExternalId: string | null;
}

/** Một phiếu trong nhóm. */
export interface DebtGroupCaseRow extends DebtAmounts {
  caseId: string | null;
  caseCode: string;
  statusName: string;
  licensePlate: string;
  customerName: string;
  partyNames: string;
}

/** Bảng phụ của nhóm: theo bên công nợ (khi gộp theo xe) hoặc theo xe. */
export interface DebtGroupBreakdownRow extends DebtAmounts {
  groupBy: DebtGroupBy;
  groupKey: string;
  groupLabel: string;
  partyType: DebtPartyType | string;
}

/** `extraData` của `GET .../cases`. */
export interface DebtGroupCasesExtra {
  group: DebtGroupRow;
  breakdown: DebtGroupBreakdownRow[];
}
