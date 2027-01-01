import type {
  GarageSettlementLine,
  GarageSettlementOtherVoucher,
  GarageSettlementVoucher,
} from "./garageCaseSettlement.type";

/** Tình trạng của một dòng đối soát; một dòng có thể thiếu nhiều thứ cùng lúc. */
export type GarageReconciliationStatus =
  | "MATCHED"
  | "NO_STATEMENT"
  | "NO_INVOICE"
  | "NOT_NETTED"
  | "UNPAID"
  | "REVIEW"
  | "PENDING"
  | "NO_INVOICE_NEEDED"
  | "INVOICE_HIDDEN"
  | "STOCK";

export interface GarageReconciliationInvoice {
  id: string;
  code: string;
  amount: number;
  /** `false`: hóa đơn không thuộc phiếu dịch vụ này, không tính là đã đủ hóa đơn. */
  inCase: boolean;
  /** Có khi hóa đơn gỡ được khỏi khoản; chỉ đặt ở dòng đầu tiên hiện hóa đơn đó. */
  allocationId?: string;
  blockedReason?: string | null;
}

export interface GarageReconciliationRow {
  key: string;
  group: GarageReconciliationGroup;
  /** `null`: chưa có phiếu thu chi (hóa đơn chờ tiền), hoặc ghi nhận không qua phiếu. */
  voucher: GarageSettlementVoucher | GarageSettlementOtherVoucher | null;
  /** Tiền của dòng: đã thu, chi, hoặc còn phải thu, chi khi `unpaid`; `null` là hóa đơn chưa nối với tiền. */
  amount: number | null;
  /** Phần còn phải thu, phải trả của hạng mục. */
  unpaid?: boolean;
  invoices: GarageReconciliationInvoice[];
  statuses: GarageReconciliationStatus[];
}

export interface GarageReconciliationGroup {
  key: string;
  /**
   * `DEBT`: khoản nợ. `CUSTOMER`, `INSURER`: phiếu không theo dõi công nợ, chia theo bên trả.
   * `INVOICE`: hóa đơn của phiếu chưa nối được với tiền.
   */
  kind:
    | "DEBT"
    | "CUSTOMER"
    | "INSURER"
    | "INVOICE"
    | "OTHER_RECEIPT"
    | "OTHER_PAYMENT";
  direction: "RECEIVABLE" | "PAYABLE";
  line?: GarageSettlementLine;
  /** `null`: không có số phải thu, phải trả để so. */
  due: number | null;
  settled: number;
  remaining: number;
  /** `null`: không theo dõi hóa đơn. */
  invoiced: number | null;
  missingInvoice: number;
  rows: GarageReconciliationRow[];
}

/** Mỗi phần là một thẻ trên màn hình: tiền thu vào, tiền trả ra, và tiền ngoài công nợ. */
export type GarageReconciliationSectionKind =
  | "RECEIVABLE"
  | "PAYABLE"
  | "OTHER_RECEIPT"
  | "OTHER_PAYMENT";

export interface GarageReconciliationSection {
  kind: GarageReconciliationSectionKind;
  rows: GarageReconciliationRow[];
  due: number;
  settled: number;
  remaining: number;
}

export interface GarageReconciliation {
  groups: GarageReconciliationGroup[];
  /** Đủ bốn phần, đúng thứ tự hiện; phần không có dòng thì `rows` rỗng. */
  sections: GarageReconciliationSection[];
  /** Phiếu dự thu và phiếu đã hủy, không tính vào tổng. */
  expected: GarageSettlementOtherVoucher[];
  cancelled: GarageSettlementOtherVoucher[];
}
