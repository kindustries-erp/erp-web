export type FinancialRowType = "PARENT_TARGET" | "CHILD_ITEM";

export type FinancialIconType =
  | "TARGET_REVENUE"
  | "TARGET_COST"
  | "INVOICE"
  | "CASH"
  | "BANK";

/** Tình trạng đối soát của một dòng tiền hoặc hóa đơn. */
export type FinancialTreeStatus =
  | "MATCHED"
  | "NO_STATEMENT"
  | "NO_INVOICE"
  | "NOT_NETTED"
  | "UNPAID";

export interface FinancialTreeInvoice {
  invoiceId?: string;
  invoiceNo: string;
  /** Phần hóa đơn ứng với dòng này. */
  amount: number;
  /** Hóa đơn đã gắn vào phiếu dịch vụ này. */
  inCase: boolean;
  isPending?: boolean;
  /** Có thì gỡ được hóa đơn khỏi phiếu dịch vụ. */
  sourceId?: string;
}

export interface FinancialTreeItem {
  id: string;
  rowType: FinancialRowType;
  direction: "REVENUE" | "COST";

  // Hiển thị tên & biểu tượng
  title: string;
  subTitle?: string;
  iconType: FinancialIconType;

  // Số tiền
  targetAmount?: number; // Số tiền mục tiêu (cho PARENT)
  amount: number; // Số tiền của dòng
  settledAmount?: number; // Đã thu / đã chi (cho PARENT)
  remainingAmount?: number; // Còn lại (cho PARENT)

  // Chi tiết cấn trừ (cho CHILD)
  payer?: "KH" | "BH" | "GARAGE" | "VENDOR";
  date?: string;
  partnerName?: string;
  note?: string;
  statement?: { id: string; code: string };
  isCash?: boolean; // Tiền mặt hoặc ghi nhận ngoài hệ thống: không cần sao kê
  invoices?: FinancialTreeInvoice[];
  statuses?: FinancialTreeStatus[];
  isUnpaid?: boolean; // Hóa đơn chưa có tiền: không tính vào đã thu, đã chi
  isPending?: boolean; // Draft chưa lưu DB (Chờ lưu)
  isNote?: boolean; // Dòng giải thích số, không phải chứng từ nên không gỡ được

  // Khoản thu chi để gỡ
  sourceId?: string;
  sourceType?: "SETTLEMENT";
}
