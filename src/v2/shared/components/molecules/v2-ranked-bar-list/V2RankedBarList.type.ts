export interface V2RankedBarItem {
  key: string;
  /** Nhãn đã dịch */
  label: string;
  /** Dòng phụ dưới nhãn, ví dụ ngày hoặc số tài khoản */
  description?: string;
  value: number;
  /** Phần còn lại, chưa phân loại: vẽ thanh xám */
  muted?: boolean;
  /** Không có thì dòng chỉ để xem */
  onSelect?: () => void;
}

export interface V2RankedBarListProps {
  items: V2RankedBarItem[];
  /** Màu thanh theo nghĩa của số liệu (bảng màu biểu đồ V2) */
  color: string;
  formatValue: (value: number) => string;
  ariaLabel: string;
  /** Câu hiện khi không có dòng nào (đã dịch) */
  emptyLabel: string;
  className?: string;
}
