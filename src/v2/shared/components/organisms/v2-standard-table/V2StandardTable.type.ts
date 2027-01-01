import type {
  V2LinkedSelectFilter,
  V2QuickOperatorPreset,
} from "@/v2/shared/components/molecules/v2-column-header-filter";
import type { V2LeadInfoItem } from "@/v2/shared/components/molecules/v2-table-row-lead-info";
import type { V2SelectionSummaryMetric } from "@/v2/shared/components/molecules/v2-selection-summary";
import type { V2SubtotalVariant } from "@/v2/shared/components/molecules/v2-subtotal-summary-cell";
import type { ReactNode } from "react";
import type {
  ColumnValueType,
  TableColumnAlign,
  V2FetchOptions,
  V2FilterOption,
  V2RowActionGroup,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  V2TableToolbarConfig,
  V2ViewPresetStorage,
} from "./toolbar/V2StandardTable.toolbar.type";

export type {
  V2TableFilterPanelConfig,
  V2TableToolbarConfig,
  V2ViewPreset,
  V2ViewPresetState,
  V2ViewPresetStorage,
} from "./toolbar/V2StandardTable.toolbar.type";

/** Danh sách chế độ bảng (runtime), dùng làm nguồn sự thật cho `V2TableMode` và options của Storybook */
export const V2_TABLE_MODES = ["server", "client"] as const;
export type V2TableMode = (typeof V2_TABLE_MODES)[number];
export type V2MobileSlot = "title" | "subtitle" | "badge" | "meta" | "hidden";

export interface V2ColumnFilterSpec {
  valueType: ColumnValueType;
  showBlankOption?: boolean;
  formatOptionLabel?: (value: string) => string;
  filterOptions?: V2FilterOption[];
  quickPresets?: V2QuickOperatorPreset[];
  /** Cột ngày chỉ chọn theo tháng và năm, gửi khoảng trọn tháng. */
  monthOnly?: boolean;
  /** Ô chọn nhóm ghi vào khóa lọc phụ (server mode). */
  linkedSelect?: V2LinkedSelectFilter;
}

/** Ô tổng (subtotal + lũy kế + tổng toàn bộ) của một cột, hiện ở hàng tổng cuối bảng (desktop) */
/** Số thứ hai trong ô tổng, hiện dưới số chính (ví dụ còn phải thu dưới tổng phải thu). */
export interface V2ColumnSecondarySummary<T> {
  /** Khóa tổng của API */
  apiKey: string;
  /** Chữ đứng trước số, ví dụ "Còn" */
  label: string;
  /** Lấy số để cộng theo dòng; mặc định đọc theo `apiKey` */
  accessor?: (row: T) => unknown;
  /** Chế độ `server`: do API trả, cùng nghĩa với số chính */
  total?: number | null;
  pageSubtotal?: number | null;
}

export interface V2ColumnSummary<T> {
  /** Loại số liệu hiển thị trong ô tổng */
  variant: V2SubtotalVariant;
  /** Nhãn hiển thị nếu variant === 'label', ví dụ "Tổng cộng:" */
  label?: string;
  /** Khóa tổng của API khi khác khóa cột (ví dụ cột lọc theo tình trạng nhưng tổng là số tiền); kèm `accessor` */
  apiKey?: string;
  /** Lấy số để cộng; mặc định đọc theo `key` của cột (hỗ trợ "a.b") */
  accessor?: (row: T) => unknown;
  /**
   * Chế độ `server`: tổng toàn bộ do API trả về; `null` = API không tính được (hiện "—").
   * Không truyền thì bảng tự hiểu là chưa có số từ server.
   */
  total?: number | null;
  /** Chế độ `server`: subtotal trang hiện tại từ API; không có thì bảng tự cộng theo dòng đang hiển thị */
  pageSubtotal?: number | null;
  /** Chế độ `server`: lũy kế đến trang hiện tại từ API; `null` = không tính được (hiện "—") */
  cumulative?: number | null;
  /** Tiêu đề chỉ số trong popover, ví dụ "SL nhập kho" */
  metricTitle?: string;
  /** Đơn vị sau số, ví dụ "kg", "dòng" */
  unit?: string;
  secondary?: V2ColumnSecondarySummary<T>;
}

export interface V2Column<T> {
  key: string;
  label: string;
  /** Tooltip hiển thị khi hover vào tiêu đề cột (mặc định dùng `label`). */
  tooltip?: string;
  cell: (row: T, index: number) => ReactNode;
  /** Lấy giá trị để lọc/sắp xếp client-side; mặc định đọc theo `key` (hỗ trợ "a.b") */
  accessor?: (row: T) => unknown;
  filter?: V2ColumnFilterSpec;
  size?: number;
  align?: TableColumnAlign;
  className?: string;
  headerClassName?: string;
  enableResizing?: boolean;
  enableHiding?: boolean;
  /** Cho phép kéo thả tiêu đề cột để đổi vị trí (mặc định: true) */
  enableReordering?: boolean;
  /** Ẩn khi người dùng chưa chọn hiện/ẩn cột; bật lại qua menu cột */
  defaultHidden?: boolean;
  mobileSlot?: V2MobileSlot;
  summary?: V2ColumnSummary<T>;
}

export interface V2ColumnPreferences {
  visibility: Record<string, boolean>;
  order: string[];
  sizing: Record<string, number>;
}

export interface V2ColumnPreferencesStorage {
  load: (tableId: string) => V2ColumnPreferences | null;
  save: (tableId: string, preferences: V2ColumnPreferences) => void;
  clear: (tableId: string) => void;
}

export interface V2SelectionSummaryOption<T = unknown> {
  primaryKey?: string;
  extraMetrics?: (rows: T[]) => V2SelectionSummaryMetric[];
}

/** Khối thông tin nổi bên trái khi cuộn ngang (desktop); nên memo để dòng không vẽ lại */
export interface V2LeadInfoConfig<T> {
  /** Số thông tin tối đa người dùng được chọn */
  max: number;
  defaultKeys: string[];
  items: V2LeadInfoItem<T>[];
}

export interface V2StandardTableProps<T> {
  tableId: string;
  columns: V2Column<T>[];
  items: T[];
  getRowKey: (row: T) => string;
  mode?: V2TableMode;
  total?: number;
  loading?: boolean;
  emptyLabel?: string;
  fetchOptions?: V2FetchOptions;
  initialQuery?: Partial<V2TableQuery>;
  onQueryChange?: (query: V2TableQuery) => void;
  enableRowSelection?: boolean;
  /** Click vào dòng (ngoài nút/link/checkbox) để chọn/bỏ chọn dòng; cần `enableRowSelection` */
  selectOnRowClick?: boolean;
  selectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /**
   * Chip "Đã chọn N · …" và popover tổng các dòng đã chọn. Mặc định bật khi có `enableRowSelection`
   * và có cột `summary`. `primaryKey` là chỉ số hiện trên chip (không có thì lấy chỉ số đầu tiên).
   */
  selectionSummary?: boolean | V2SelectionSummaryOption<T>;
  /** Cho phép hiển thị nút ẩn/hiện cột trên toolbar (mặc định: true) */
  enableColumnVisibility?: boolean;
  /** Render nội dung mở rộng dưới một dòng (opt-in) */
  renderExpandedRow?: (row: T, index: number) => ReactNode;
  /** Kiểm tra dòng có thể mở rộng không (mặc định true nếu có renderExpandedRow) */
  canExpandRow?: (row: T, index: number) => boolean;
  /** Danh sách row key đang mở rộng (controlled) */
  expandedRowKeys?: string[];
  /** Callback khi trạng thái mở rộng dòng thay đổi */
  onExpandedRowsChange?: (keys: string[]) => void;
  rowActions?: (row: T) => V2RowActionGroup[];
  /** Click một lần vào dòng (bản desktop); bấm nút/link/checkbox trong dòng không kích hoạt */
  onRowClick?: (row: T) => void;
  /** Double-click vào dòng (bản desktop) để mở detail; bấm nút/link trong dòng không kích hoạt */
  onRowDoubleClick?: (row: T) => void;
  /** Ẩn thanh toolbar (dùng cho bảng nhúng gọn trong card) */
  hideToolbar?: boolean;
  /** Ẩn phân trang cuối bảng (dùng cho bảng tóm tắt ít dòng) */
  hidePagination?: boolean;
  getRowClassName?: (row: T, index: number) => string | undefined;
  preferencesStorage?: V2ColumnPreferencesStorage;
  /** Lưu chế độ xem tùy chỉnh và filter group đang chọn; mặc định localStorage theo `tableId` */
  viewPresetStorage?: V2ViewPresetStorage;
  /** Không truyền thì bảng không có khối nổi và không có mục chọn trong Cài đặt bảng */
  leadInfo?: V2LeadInfoConfig<T>;
  toolbarExtra?: ReactNode;
  /** Ghi chú dài, nằm dòng riêng dưới toolbar để không đẩy hàng bộ lọc ghim */
  toolbarNote?: ReactNode;
  /** Cụm nút toolbar; có slot header của template thì tự hiển thị ở đó */
  toolbar?: V2TableToolbarConfig;
  className?: string;
  containerClassName?: string;
}
