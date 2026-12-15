/** Một dòng tiền nhìn từ hóa đơn: đã gắn hoặc đang gợi ý. */
export interface InvoiceVoucherLinkItem {
  voucherId: string;
  code: string;
  transDate: string;
  description: string;
  partnerName: string | null;
  amount: number;
  canUnlink?: boolean;
}

export interface InvoiceVoucherLinksProps {
  linked: InvoiceVoucherLinkItem[];
  suggestions: InvoiceVoucherLinkItem[];
  loading?: boolean;
  /** Được gắn thêm: hiện ô tìm và gợi ý. */
  canLink: boolean;
  busy?: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onLink: (voucherId: string) => void;
  onUnlink: (voucherId: string) => void;
}
