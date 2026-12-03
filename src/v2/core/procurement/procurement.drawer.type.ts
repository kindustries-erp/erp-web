import type * as React from "react";
import type { V2ErpResource } from "@/v2/shared/types";
import type { ProcurementLineFormValue } from "./form/procurementLine.form";
import type { ProcurementActionKey } from "./procurement.rules";
import type { ApprovalGate } from "./approval/approval.gate";
import type {
  ProcurementApi,
  ProcurementDocumentRef,
  ProcurementOrderDetail,
} from "./procurement.types";

/** Một phiếu nhập kho của đơn mua (lịch sử nhập nhiều đợt). */
export interface ProcurementReceiptHistoryRow {
  id: string;
  receiptNo: string;
  receiptDate: string | null;
  /** DRAFT | POSTED | CANCELLED */
  status: string;
  totalAmount: number | string | null;
}

/** Lịch sử nhập kho của đơn mua, do module cấp (core không biết API phiếu nhập). */
export interface ProcurementReceiptHistory {
  load: (orderId: string) => Promise<ProcurementReceiptHistoryRow[]>;
  onOpen: (receiptId: string) => void;
}

/** Ngữ cảnh module nhận khi gắn khối phụ (vd AI đọc tệp) vào cột phải của drawer đề nghị. */
export interface ProcurementRequestPanelContext {
  documentId: string | null;
  creating: boolean;
  /** Bảng dòng hàng đang sửa được (tạo mới, hoặc nháp ở chế độ sửa) */
  linesEditable: boolean;
  status: string;
  lines: ProcurementLineFormValue[];
  setLines: (lines: ProcurementLineFormValue[]) => void;
  /** Đăng ký việc chạy sau khi lưu thành công (vd tải tệp lên chứng từ); `null` để gỡ */
  registerAfterSave: (fn: ((id: string) => void) | null) => void;
}

/** Props chung của drawer chứng từ procurement. `documentId` null nghĩa là tạo mới. */
export interface ProcurementDrawerProps {
  open: boolean;
  documentId: string | null;
  mode: "view" | "edit";
  canUpdate: boolean;
  onClose: () => void;
  /** Khóa cache của danh sách, để làm mới sau khi lưu */
  queryKey: string;
  api: ProcurementApi<unknown>;
  /** Tạo PO điền sẵn từ PR này (null/undefined: lập tay) */
  fromRequestId?: string | null;
  /** API đề nghị mua, dùng để đọc PR và bản nháp PO */
  requestApi?: ProcurementApi<unknown>;
  /** Thực hiện chuyển trạng thái (duyệt, từ chối, hủy...) từ drawer */
  onTransition?: (
    action: ProcurementActionKey,
    row?: ProcurementDocumentRef,
  ) => void;
  /**
   * PR: nút "Tạo mới" (tạo) / "Cập nhật" (sửa nháp) lưu và gửi duyệt trong một request (`api.saveAndSubmit`),
   * cạnh "Lưu nháp"; ẩn "Gửi duyệt" riêng của PR nháp. Khóa duyệt bật thì chọn người duyệt trước khi gọi.
   * Mặc định false giữ hành vi luồng thường.
   */
  submitFromDrawer?: boolean;
  /** Đường dẫn cấu hình duyệt, để drawer tải danh sách người duyệt khi cần chọn trước khi gửi */
  approvalConfigPath?: string;
  /** Có quyền tạo PO từ PR không */
  canCreateOrder?: boolean;
  /** Điều hướng sang lập PO từ PR */
  onOrderFromRequest?: (row: ProcurementDocumentRef) => void;
  /** Lưu xong: mở lại chứng từ vừa lưu ở chế độ xem. Thiếu thì đóng drawer. */
  onSaved?: (id: string) => void;
  /** Khối phụ của module ở cột phải drawer đề nghị, dưới Thông tin đơn (vd tệp đính kèm + AI đọc tệp) */
  renderRequestPanel?: (ctx: ProcurementRequestPanelContext) => React.ReactNode;
  /** Chạy sau khi lưu thành công, trước `onSaved` (drawer tự gắn từ khối phụ) */
  afterSave?: (id: string) => void;
  /** Khóa duyệt của màn: lọc duyệt/từ chối trong drawer theo người được chọn */
  approval?: ApprovalGate;
  /** PO: khóa duyệt tắt thì thay "Gửi duyệt" bằng nút Tạo mới / Cập nhật (lưu + ghi nhận) */
  directConfirm?: boolean;
  /**
   * Chi nhánh tùy chọn (Garage): được để trống, chọn 1 hoặc bỏ trống khi còn nháp,
   * và đặt dưới các trường chính. Mặc định false giữ hành vi luồng thường.
   */
  branchOptional?: boolean;
  /** Mã hàng bắt buộc cho mọi dòng đơn mua (Garage). PR và ERP giữ mã tùy chọn. */
  itemCodeRequired?: boolean;
  /** Số hóa đơn là combobox hóa đơn mua vào (Garage); thiếu quyền đọc hóa đơn thì dùng ô text */
  invoicePicker?: boolean;
  /**
   * Bật ô chọn đề nghị mua (chỉ khi tạo mới). Giá trị là mã quyền collection cần có quyền `read`
   * để xem danh sách đề nghị; thiếu thì ô bị ẩn. PR không bắt buộc.
   */
  requestPickerCollection?: V2ErpResource;
  /**
   * PO: nút "Nhập kho" trong drawer (chế độ xem). Trạng thái bật/mờ tính trên chi tiết đơn.
   * Thiếu thì không hiện nút.
   */
  receive?: {
    canReceive: (order: ProcurementOrderDetail) => boolean;
    onReceive: (row: ProcurementDocumentRef) => void;
  };
  /** PO: mục "Lịch sử nhập kho" (đơn đã phát hành, chế độ xem). Thiếu thì không hiện. */
  receiptHistory?: ProcurementReceiptHistory;
}
