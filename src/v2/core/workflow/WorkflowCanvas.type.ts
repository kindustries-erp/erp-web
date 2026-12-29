import type { ReactNode } from "react";

import type {
  WorkflowCardActions,
  WorkflowHeaderActions,
} from "./workflowCardAction.type";
import type { WorkflowCanvasOption } from "./ToolbarSelect";
import type { WorkflowCanvasDefinition } from "./workflowTypes";
import type { WorkflowVersionBannerProps } from "./WorkflowVersionBanner";

/** Kiểu khung hiển thị sơ đồ: `FRAMED` có khung viền riêng (drawer), `SEAMLESS` hòa trực tiếp vào nền trang. */
export enum WorkflowCanvasVariant {
  FRAMED = "framed",
  SEAMLESS = "seamless",
}

/** Chuột phải (hoặc phím Menu) trên một thẻ. */
export interface WorkflowCardMenuEvent {
  cardId: string;
  x: number;
  y: number;
  /** Khung sơ đồ khi đang toàn màn hình: menu phải vẽ trong khung này mới nhìn thấy. */
  container: HTMLElement | null;
}

export interface WorkflowCanvasProps {
  canvas: WorkflowCanvasDefinition;
  /** Các sơ đồ có thể chọn trong dropdown trên toolbar; bỏ trống khi chỉ có một sơ đồ. */
  canvasOptions?: WorkflowCanvasOption[];
  /** Hàm dịch của host (namespace/prefix do host quyết định): nhận key và chuỗi mặc định. */
  t: (key: string, fallback: string) => string;
  onSelectCanvas?: (canvasId: string) => void;
  /** Hiện lớp chỉ đọc (thẻ, cột, mũi tên đọc). */
  showRead?: boolean;
  onToggleRead?: () => void;
  /** Nút mở trang hoặc ổ khóa trên từng thẻ. Bấm thân thẻ luôn là làm nổi. */
  cardActions?: WorkflowCardActions;
  /** Tên cột, tên lane bấm được (mở trang chi tiết); không áp dụng khi xuất file. */
  headerActions?: WorkflowHeaderActions;
  /** Có thì chuột phải trên thẻ sẽ chọn thẻ và gọi hàm này thay cho menu của trình duyệt. */
  onCardContextMenu?: (event: WorkflowCardMenuEvent) => void;
  /** Nút riêng của host, nằm sát phải trên thanh công cụ; nhận id thẻ đang chọn. */
  toolbarActions?: (selectedCardId: string | null) => ReactNode;
  /**
   * "frame" (mặc định): co cả sơ đồ vừa khung. "width": khung lấp đầy phần tử cha, sơ đồ vừa
   * theo chiều ngang, cuộn chuột để xem tiếp, Ctrl + cuộn để phóng.
   */
  fit?: "frame" | "width";
  /** Callback ref: drawer nhận DOM của khung canvas để chụp PNG/PDF. */
  captureRef?: (element: HTMLDivElement | null) => void;
  /** Bật khi đang xuất PNG/PDF: hiện khối tiêu đề và mô tả phía trên sơ đồ. */
  exportMode?: boolean;
  /** Ô chọn phiên bản trên toolbar (chỉ hiện khi có từ 2 bản). */
  versionOptions?: WorkflowCanvasOption[];
  activeVersionId?: string;
  onSelectVersion?: (versionId: string) => void;
  /** Có khi đang xem bản cũ: dải báo dưới toolbar. */
  versionBanner?: WorkflowVersionBannerProps;
  /**
   * Luồng đang làm nổi do host điều khiển (ví dụ chọn một việc ở ngoài sơ đồ). Bỏ trống
   * (`undefined`) thì sơ đồ tự giữ; `null` là không làm nổi luồng nào.
   */
  activeFlowId?: string | null;
  /** Gọi khi người dùng đổi luồng trên thanh công cụ, chọn thẻ hoặc bỏ chọn (`null`). */
  onActiveFlowChange?: (flowId: string | null) => void;
  /** Kiểu khung hiển thị theo enum WorkflowCanvasVariant (mặc định FRAMED). */
  variant?: WorkflowCanvasVariant;
}
