/** `LINK`: gắn tra cứu (gỡ được). `NET_OFF`: cấn trừ công nợ, chỉ đọc. */
export interface CashflowInvoiceLinkItem {
  invoiceId: string;
  kind: "LINK" | "NET_OFF";
  invoiceNo: string | null;
  serialNo: string | null;
  invoiceDate: string | null;
  partnerName: string | null;
  totalAmount: number;
  netOffAmount: number | null;
}

export interface CashflowInvoiceLinksProps {
  invoices: CashflowInvoiceLinkItem[];
  canUpdate: boolean;
  /** Đang gỡ một liên kết. */
  unlinking?: boolean;
  onUnlink: (invoiceId: string) => void;
}
