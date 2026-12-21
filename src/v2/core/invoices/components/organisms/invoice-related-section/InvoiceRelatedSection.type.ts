import type { InvoiceRow } from "../../../domain/invoice.types";
import type { InvoiceMatchPair } from "../../../domain/invoiceAdjustment.types";

/** Ghép, bỏ ghép hóa đơn điều chỉnh; module cấp khi người dùng có quyền sửa hóa đơn. */
export interface InvoiceMatchActions {
  busy?: boolean;
  /** Ghép một cặp đã biết hóa đơn gốc. */
  onMatch: (pair: InvoiceMatchPair) => void;
  /** Mở màn ghép để chọn hóa đơn gốc. */
  onOpenMatching: () => void;
  onUnmatch: (matchId: string, reason: string) => void;
}

export interface InvoiceRelatedSectionProps {
  invoice: InvoiceRow;
  onOpenInvoice?: (id: string) => void;
  /** Không truyền thì chỉ xem. */
  matching?: InvoiceMatchActions;
}
