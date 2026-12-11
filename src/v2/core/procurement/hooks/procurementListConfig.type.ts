import type { V2ErpResource } from "@/v2/shared/types";
import type { ProcurementActionKey } from "../procurement.rules";
import type { ProcurementApi } from "../procurement.types";
import type {
  ProcurementDrawerAttachments,
  ProcurementReceiptHistoryRow,
} from "../procurement.drawer.type";

/** Cấu hình một màn danh sách procurement: module truyền vào, core xử lý phần còn lại. */
export interface ProcurementListConfig<T extends { id: string }> {
  api: ProcurementApi<T>;
  /** Khóa gốc của React Query, ví dụ `v2-garage-procurement-orders` */
  queryKey: string;
  /** Mã quyền (collection) trong RBAC */
  permissionCollection: V2ErpResource;
  /** Các hành động chuyển trạng thái khả dụng cho một dòng */
  availableActions: (row: T) => ProcurementActionKey[];
  /** Chỉ chứng từ nháp mới mở được drawer sửa và xóa */
  isEditable: (row: T) => boolean;
  /** Hiển thị tên chứng từ trong modal xác nhận */
  rowLabel: (row: T) => string;
  /** PR: đường dẫn trang PO để chuyển sang khi "Tạo PO từ PR" */
  poHref?: string;
  /** PR: dòng có còn phần chưa đặt để tạo PO không */
  canOrderFromRequest?: (row: T) => boolean;
  /**
   * PR: lý do mục "Lập đơn mua" bị mờ (khi canOrderFromRequest = false).
   * Trả về khóa locale; null thì không cần tooltip.
   */
  orderFromRequestBlockedKey?: (
    row: T,
  ) => "notApproved" | "fullyOrdered" | null;
  /**
   * Đường dẫn API cấu hình duyệt (`{path}/setting`, `{path}/approvers`).
   * Thiếu thì màn không có khóa duyệt và hành vi như cũ.
   */
  approvalConfigPath?: string;
  /** Cho phép nhân bản phiếu đã từ chối/hủy (cần `api.clone`) */
  cloneable?: boolean;
  /** PR: tệp đính kèm; có thì modal duyệt hiện thêm dòng hàng và tệp */
  attachments?: ProcurementDrawerAttachments;
  /**
   * PO: khi khóa duyệt của họ đang TẮT, gửi duyệt đi thẳng sang APPROVED nên ẩn
   * "Gửi duyệt" trong menu; drawer thay bằng nút Tạo mới / Cập nhật (lưu + ghi nhận).
   */
  directConfirmWhenApprovalOff?: boolean;
  /** PO: API của đề nghị mua, để điền sẵn khi tạo PO từ PR */
  requestApi?: ProcurementApi<unknown>;
  /** PO: đường dẫn trang nhập kho; menu dòng có "Nhập kho" khi có trường này */
  receiveHref?: string;
  /** PO: collection quyền của trang nhập kho (mặc định dùng quyền của chính danh sách) */
  receivePermissionCollection?: V2ErpResource;
  /** PO: dòng có được nhập kho không */
  canReceive?: (row: T) => boolean;
  /** PO: khóa lý do "Nhập kho" bị mờ; null thì không cần tooltip */
  receiveBlockedKey?: (row: T) => "notIssued" | "fullyReceived" | null;
  /** PO: tải các phiếu nhập kho của đơn (lịch sử nhập nhiều đợt) */
  loadReceipts?: (orderId: string) => Promise<ProcurementReceiptHistoryRow[]>;
  /** Loại Mini View tương ứng của danh sách (nếu drawer hỗ trợ Mini View) */
  miniViewDocType?: "procurement_request" | "procurement_order";
}
