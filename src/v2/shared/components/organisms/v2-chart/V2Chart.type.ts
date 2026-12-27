import type { V2ChartSeries } from "@/v2/shared/components/molecules/v2-chart-frame";

export type { V2ChartSeries };

interface V2ChartBaseProps {
  /** Nhãn trục hạng mục (tháng, đối tác...) */
  labels: string[];
  /** Hiển thị và đọc giá trị, ví dụ `1.2M ₫`. Mặc định là số có dấu phân cách nghìn */
  formatValue?: (value: number) => string;
  /** Mô tả biểu đồ cho trình đọc màn hình; cũng là tên của bảng ở chế độ xem dạng bảng */
  ariaLabel: string;
  loading?: boolean;
  height?: number;
  className?: string;
}

export interface V2BarChartProps extends V2ChartBaseProps {
  /** Tối đa 5 chuỗi, chuỗi dư được gộp vào "Khác" */
  series: V2ChartSeries[];
  stacked?: boolean;
  horizontal?: boolean;
}

export interface V2LineChartProps extends V2ChartBaseProps {
  series: V2ChartSeries[];
  /** Tô nhẹ vùng dưới đường */
  area?: boolean;
  /** Màu theo thứ tự chuỗi; bỏ trống thì dùng bảng màu chuẩn */
  colors?: string[];
}

export interface V2DonutChartProps extends V2ChartBaseProps {
  /** Giá trị của từng mảng, cùng thứ tự với `labels` (tối đa 5, phần dư gộp vào "Khác") */
  values: number[];
  /** Bảng màu tùy chỉnh cho từng lát cắt */
  colors?: string[];
  /** Hiện giá trị và tỷ lệ % cạnh tên mục trong legend */
  showLegendValues?: boolean;
  /** Callback khi nhấp vào một lát cắt hoặc mục legend */
  onSliceClick?: (index: number) => void;
}

export interface V2ComboSeries extends V2ChartSeries {
  /** Kiểu vẽ: cột (bar) hoặc đường (line) */
  type: "bar" | "line";
  /** Màu sắc tùy chỉnh (nếu bỏ trống sẽ dùng palette chuẩn V2) */
  color?: string;
  borderColor?: string;
  borderWidth?: number;
  tension?: number;
  secondaryAxis?: boolean;
  /** Bán kính điểm cho line chart (mặc định 4, tự động 0 nếu nhiều điểm) */
  pointRadius?: number;
  pointHoverRadius?: number;
  /** Ẩn mục này khỏi legend (dùng khi một nhóm đã có mục đại diện) */
  legendHidden?: boolean;
  /** Nhãn hiển thị trong tooltip thay cho `label` */
  tooltipLabel?: string;
  /** Độ trong suốt của màu nền cột (0–1), dùng cho phần chưa trả */
  fillAlpha?: number;
}

export interface V2ComboChartProps extends V2ChartBaseProps {
  series: V2ComboSeries[];
  stacked?: boolean;
  secondaryFormatValue?: (value: number) => string;
  /** Định dạng số riêng cho tooltip (mặc định dùng `formatValue`) */
  tooltipFormatValue?: (value: number) => string;
  /** Dòng chân trang bổ sung trong tooltip (công thức tính, tổng cộng...) */
  tooltipFooter?: (periodIndex: number) => string[];
  /** Chiều rộng tối thiểu cho mỗi cột (px) để kích hoạt cuộn ngang khi có nhiều kỳ */
  minColumnWidth?: number;
  onBarClick?: (periodIndex: number, datasetIndex: number, event: any) => void;
  onBarContextMenu?: (
    periodIndex: number,
    datasetIndex: number,
    event: React.MouseEvent,
  ) => void;
}
