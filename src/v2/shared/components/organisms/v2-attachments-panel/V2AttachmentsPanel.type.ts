import type { V2OwnerFilesApi } from "@/v2/shared/files";

export enum V2AttachmentsVariant {
  /** Danh sách thu gọn, bấm vào tệp hoặc nút chi tiết để mở Drawer xem trước & metadata */
  COMPACT = "COMPACT",
  /** Bố cục 2 cột: danh sách + tải lên bên trái, xem trước nội tuyến bên phải */
  PREVIEW = "PREVIEW",
}

export interface V2AttachmentsPanelProps {
  /** Client của owner, tạo bằng `createV2OwnerFilesApi(basePath)` */
  api: V2OwnerFilesApi;
  /** Có quyền tải lên và xóa; false thì chỉ xem và tải */
  canEdit?: boolean;
  /** Danh mục chọn sẵn khi tải lên; mặc định lấy danh mục đầu tiên server trả về */
  defaultCategory?: string;
  /** Z-index cơ sở cho Drawer chi tiết khi xem tệp (truyền >= 500 khi mở từ trong Popover) */
  drawerZIndex?: number;
  /** Kiểu hiển thị: COMPACT (mặc định) hoặc PREVIEW (xem trước nội tuyến) */
  variant?: V2AttachmentsVariant;
  /** Tổng số tệp tối đa của owner (vd. phiếu thu chi: 3). Đủ thì ẩn ô tải lên. */
  maxFiles?: number;
  /** Ô tải lên thấp một hàng. */
  compactUpload?: boolean;
  className?: string;
}
