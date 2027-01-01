import type { ReactNode } from "react";

export interface V2ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Dòng phụ nhỏ bên dưới nhãn (ví dụ mã số thuế) */
  description?: string;
  /** Dòng phụ thứ hai bên dưới mô tả (ví dụ số công nợ), luôn hiện trên desktop và mobile */
  detail?: string;
  /** Biểu tượng hoặc ảnh logo hiển thị bên cạnh nhãn */
  icon?: ReactNode;
  /** Badge nhỏ ngay sau nhãn, hiện ở cả danh sách và ô đã chọn (ví dụ trạng thái) */
  badge?: ReactNode;
  /** Nhãn nhóm hiển thị phía trên khi các option được phân nhóm */
  group?: string;
  /**
   * Nội dung giải thích thêm (ví dụ chi tiết kỳ đã trả).
   * Desktop: hiện khi hover qua V2Tooltip. Mobile: hiện thành dòng phụ dưới nhãn.
   */
  tooltip?: ReactNode;
}

export interface V2ComboboxProps {
  options: V2ComboboxOption[];
  /** `null` là chưa chọn */
  value: string | null;
  onValueChange: (value: string | null) => void;
  placeholder?: string;
  /** Có ô lọc trong danh sách (mặc định true). Đặt false để dùng như select thường */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Gọi mỗi khi người dùng gõ, để module tìm trên server và thay `options` */
  onSearchChange?: (query: string) => void;
  /** Độ trễ trước khi gọi `onSearchChange` (mặc định 300ms; 0 là gọi ngay) */
  searchDebounceMs?: number;
  /** Lọc lại `options` ở client theo từ khóa đang gõ (mặc định true). Đặt false khi đã tìm đa trường trên server. */
  clientFilter?: boolean;
  /** Đang tải kết quả tìm kiếm: hiện spinner và thông báo "Đang tìm..." */
  loading?: boolean;
  /** Hiện nút bỏ lựa chọn khi đã chọn */
  clearable?: boolean;
  emptyLabel?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  /** Callback khi người dùng cuộn tới đáy danh sách (hỗ trợ phân trang / infinite scroll) */
  onScrollBottom?: () => void;
  /** Phần tử chứa danh sách (mặc định <body>); truyền khung fullscreen để danh sách không bị ẩn. */
  portalContainer?: HTMLElement | null;
  /** Nhãn hiển thị dự phòng khi `value` chưa có trong mảng `options` ban đầu */
  fallbackLabel?: string;
  /** Mở sẵn danh sách ngay khi mount (vd: click-to-edit từ chế độ xem). */
  defaultOpen?: boolean;
  /** Chữ có sẵn trong ô tìm khi mở bằng `defaultOpen` (vd: gõ thẳng vào ô bảng). */
  defaultSearch?: string;
  /** Căn lề popover trên desktop (mặc định "start"). */
  popoverAlign?: "start" | "center" | "end";
  /** Phần thêm nằm giữa ô tìm và danh sách trên desktop (vd. ô tích đổi phạm vi danh sách). */
  panelExtra?: ReactNode;
  /** Lớp thêm cho nút mở và cho bảng chọn trên desktop (vd. đổi nền khi nằm trong ô bảng). */
  triggerClassName?: string;
  panelClassName?: string;
}
