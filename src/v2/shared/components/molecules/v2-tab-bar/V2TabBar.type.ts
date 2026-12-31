import type * as React from "react";
import type { LucideIcon } from "lucide-react";
import type { V2BaseProps, V2PopoverSide } from "@/v2/shared/types";

/** Biến thể thanh tab chuẩn V2 */
export enum V2TabBarVariant {
  HEADER = "header",
  SUB = "sub",
  /** Thanh sub-tab gạch chân trượt dùng trong Drawer để tách cấp với Header Pill */
  UNDERLINE = "underline",
  BUTTON_GROUP = "button-group",
  PAGE = "page",
  /** Chip bo tròn có chấm màu theo `tone`, không có track bao quanh */
  STATUS_CHIP = "status-chip",
}

export type V2TabBarPillVariant =
  | V2TabBarVariant.HEADER
  | V2TabBarVariant.BUTTON_GROUP
  | V2TabBarVariant.SUB;

/** Tông màu chấm của chip trạng thái (chỉ dùng cho V2TabBarVariant.STATUS_CHIP) */
export type V2StatusChipTone = "neutral" | "success" | "muted" | "warning";

/** Chỉ số đo lường phụ hiển thị trên tab trạng thái */
export interface V2TabMetric {
  /** Nhãn ngắn (ví dụ: "Tồn", "Trị giá", "Chờ", "Nợ") */
  label?: string;
  /** Giá trị số hoặc text đã format (ví dụ: "95 sp", "500k ₫", "1.2 tỷ") */
  value: React.ReactNode;
  /** Icon hiển thị kèm chỉ số (ví dụ: Package, Coins, AlertCircle) */
  icon?: LucideIcon | React.ReactNode;
  /** Nội dung tooltip chi tiết khi hover trên desktop */
  tooltip?: string;
  /** Giá trị đầy đủ (ví dụ số tiền đủ số) dùng trong tooltip của chip; thiếu thì lấy `value` nếu là chuỗi/số */
  fullValue?: string;
  /** Tông màu nổi bật nếu cần (neutral, success, warning, danger) */
  tone?: "neutral" | "success" | "warning" | "danger";
}

/** Màu của icon, chấm và thanh trong tooltip chip (nền tối nên dùng bảng màu sáng riêng) */
export type V2TabTooltipTone =
  | "neutral"
  | "success"
  | "warning"
  | "orange"
  | "danger";

/** Một dòng trong tooltip của chip; thiếu cả `value` và `segments` thì là tiêu đề nhóm */
export interface V2TabTooltipRow {
  label?: string;
  value?: string;
  /** Icon đầu dòng; bỏ trống thì hiện chấm màu */
  icon?: LucideIcon;
  tone?: V2TabTooltipTone;
  /** Tỷ lệ 0–100, vẽ thanh ngang dưới dòng */
  share?: number;
  /** Thanh chồng nhiều phần (ví dụ cơ cấu tuổi nợ) */
  segments?: { share: number; tone: V2TabTooltipTone }[];
}

export interface V2TabItemData {
  /** Định danh của tab (hỗ trợ cả id và key) */
  id?: string;
  key?: string;
  /** Nhãn hiển thị của tab */
  label: React.ReactNode;
  /** Icon hiển thị cạnh nhãn */
  icon?: LucideIcon | React.ReactNode;
  /** Số lượng đếm badge hiển thị cạnh nhãn */
  badgeCount?: number;
  /** Hậu tố số đếm (ví dụ: "mã", "mã hàng", "đơn", "phiếu") */
  badgeCountSuffix?: string;
  /** Giá trị phụ trực tiếp (ví dụ: "95 cái", "500.000 ₫", "1.25M ₫") */
  subValue?: React.ReactNode;
  /** Nhãn của giá trị phụ (ví dụ: "Tồn:", "Trị giá:", "Tổng tiền:") */
  subLabel?: string;
  /** Danh sách metric phụ chi tiết (1-2 item gọn) */
  metrics?: V2TabMetric[];
  /** Dòng tooltip đầy đủ của chip STATUS_CHIP; có thì thay các dòng suy từ `metrics` */
  tooltipRows?: V2TabTooltipRow[];
  /** Tỷ lệ phần trăm tuỳ chọn (ví dụ: 82.5). Nếu bỏ trống sẽ tự tính theo badgeCount / total */
  percentage?: number;
  /** Ẩn tỷ lệ % bên phải chip STATUS_CHIP */
  hidePercentage?: boolean;
  /** Tùy chọn ẩn thanh hairline progress bar */
  hideProgress?: boolean;
  /** Trạng thái vô hiệu hóa tab */
  disabled?: boolean;
  /** Cho phép đóng tab (chỉ dùng cho V2TabBarVariant.HEADER khi có onTabClose) */
  isClosable?: boolean;
  /** Tab đang được ghim trên thanh tab bar (chỉ dùng cho V2TabBarVariant.HEADER) */
  isPinned?: boolean;
  /** Nội dung panel tương ứng của tab */
  content?: React.ReactNode;
  /** Nội dung panel phải riêng của tab; fallback về rightPanel của drawer nếu bỏ trống */
  rightPanel?: React.ReactNode;
  /** Nút hoặc nội dung phụ hiển thị bên phải khi tab đang active */
  headerExtra?: React.ReactNode;
  /** Ẩn cột thông tin bên phải khi tab này active */
  hideRightPanel?: boolean;
  /** Hiển thị chấm tròn trạng thái (dot) */
  dot?: boolean;
  /** Màu sắc chấm tròn trạng thái */
  dotColor?: "emerald" | "amber" | "rose" | "primary";
  /** Luôn hiển thị icon ngay cả khi tab không active (dành cho V2TabBarVariant.SUB) */
  alwaysShowIcon?: boolean;
  /** Tông màu chấm chip (chỉ dành cho V2TabBarVariant.STATUS_CHIP); mặc định neutral */
  tone?: V2StatusChipTone;
}

export type V2TabEntry = V2TabItemData;

export interface V2TabBarProps extends Omit<
  V2BaseProps<HTMLElement>,
  "onSelect"
> {
  /** Danh sách các tab */
  tabs: V2TabItemData[];
  /** Tab đang được chọn (theo id) */
  activeTabId?: string;
  /** Tab đang được chọn (theo key, tương đương activeTabId) */
  activeTabKey?: string;
  /** Callback khi chọn tab (trả về id/key) */
  onTabSelect?: (id: string) => void;
  /** Callback khi chọn tab (tương đương onTabSelect) */
  onTabChange?: (key: string) => void;
  /** Callback khi đóng tab (V2TabBarVariant.HEADER) */
  onTabClose?: (id: string) => void;
  /** Callback khi chuột phải vào tab (V2TabBarVariant.HEADER) */
  onTabContextMenu?: (id: string, event: React.MouseEvent) => void;
  /** Callback khi người dùng kéo thả đổi thứ tự các tab (V2TabBarVariant.HEADER) */
  onTabsReorder?: (newTabs: V2TabItemData[]) => void;
  /** Thu gọn chiều cao thanh tab HEADER (h-9 / 36px, dùng cho App Shell V2RightPanel) */
  compact?: boolean;
  /** Bỏ nền kính mờ GLASS_BAR_CLASS (dùng trong V2ModulePage để hòa vào nền trang) */
  transparent?: boolean;
  /** Biến thể giao diện của tab bar theo enum V2TabBarVariant */
  variant?: V2TabBarVariant;
  /** Cụm nút tiện ích hoặc actions hiển thị bên phải thanh tab */
  extra?: React.ReactNode;
  /** ClassName bổ sung cho container wrapper bên ngoài */
  containerClassName?: string;
  /** ClassName bổ sung cho cụm danh sách tab bên trong (ví dụ translate-x trong V2ModulePage) */
  listClassName?: string;
  /** Nhãn aria-label hỗ trợ accessibility */
  ariaLabel?: string;
  /** Chỉ với V2TabBarVariant.SUB: các tab chia đều toàn bộ chiều ngang */
  stretch?: boolean;
  /** Chỉ với V2TabBarVariant.SUB: tab không chọn chỉ còn biểu tượng (tên ở tooltip và aria-label); tab thiếu `icon` vẫn hiện chữ */
  activeLabelOnly?: boolean;
  /** Mật độ hiển thị cho tab STATUS_CHIP: 'compact' (mặc định) hoặc 'comfortable' */
  density?: "compact" | "comfortable";
  /** Kiểu chỉ báo chân thẻ: 'active-bar' (thanh gạch chân tab active tím) hoặc 'progress' (thanh hairline progress bar) */
  indicator?: "active-bar" | "progress";
  /** Kiểu hiển thị chỉ số phụ của chip: 'stacked' (3 hàng rõ ràng), 'inline' (2 hàng có text), 'icon' (2 hàng dùng micro-icon) */
  metricMode?: "stacked" | "inline" | "icon";
  /** Chiều rộng các tab card bằng nhau (mặc định true cho STATUS_CHIP) */
  equalWidth?: boolean;
  /** Hướng hiển thị AppTooltip cho tab ghim trên HEADER variant (mặc định: "top") */
  tooltipSide?: V2PopoverSide | `${V2PopoverSide}`;
}

/** Thuộc tính hiển thị thanh pill truyền nguyên xuống từng tab */
export interface TabBarPillDisplayProps {
  compact?: boolean;
  tooltipSide?: V2PopoverSide | `${V2PopoverSide}`;
  stretch?: boolean;
  activeLabelOnly?: boolean;
}

export interface TabBarPillViewProps extends TabBarPillDisplayProps {
  tabs: V2TabItemData[];
  variant: V2TabBarPillVariant;
  activeKey: string;
  onSelect: (key: string) => void;
  onTabClose?: (key: string) => void;
  onTabContextMenu?: (key: string, event: React.MouseEvent) => void;
  onTabsReorder?: (newTabs: V2TabItemData[]) => void;
  transparent?: boolean;
  extra?: React.ReactNode;
  className?: string;
  listClassName?: string;
  ariaLabel?: string;
}
