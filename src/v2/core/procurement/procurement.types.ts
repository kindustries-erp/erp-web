import type {
  V2FetchOptionsParams,
  V2FetchOptionsResult,
  V2SummaryMetric,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type { ProcurementActionKey } from "./procurement.rules";

/** Bộ lọc riêng của danh sách procurement, gửi thêm vào query API. */
export interface ProcurementListFilter {
  /** Trạng thái chứng từ; thiếu thì không lọc theo trạng thái */
  status?: string;
  /** only: chỉ phiếu đã xóa mềm (xóa cứng cần quyền purge) */
  deleted?: "only";
}

export type ProcurementTableQuery = V2TableQuery & ProcurementListFilter;

export type ProcurementFetchOptionsParams = V2FetchOptionsParams &
  Pick<ProcurementListFilter, "deleted">;

/** Dòng danh sách PO (đã bỏ dòng chi tiết, khớp response danh sách của API). */
export interface ProcurementOrderRow {
  id: string;
  orderNo: string;
  orderDate: string;
  expectedDate: string | null;
  supplierId: string | null;
  supplierName: string | null;
  sourceType: "DIRECT" | "REQUEST";
  requestId: string | null;
  status: string;
  fulfillmentStatus: string;
  totalAmount: string;
  approvedTotal: string | null;
  /** Khối vòng đời duyệt dùng chung PR/PO (API). */
  approval?: ProcurementApprovalSummary;
  remarks: string | null;
  branchId?: string | null;
  branchName: string | null;
  paymentStatus: string;
  supplierInvoiceNo: string | null;
  /** Hóa đơn mua vào gắn với đơn (chỉ đơn mua Garage trả về). */
  supplierInvoiceId?: string | null;
  /** Id người tạo (API), dùng để nhận diện người tạo khi duyệt. */
  createdBy: string | null;
  /** Email người tạo (API), hiển thị ở cột và tóm tắt "Người tạo". */
  createdByEmail?: string | null;
  /** Số đề nghị nguồn (API, chỉ garage); null khi đơn lập trực tiếp. */
  requestNo?: string | null;
  issuedAt: string | null;
}

/** Dòng danh sách PR (entity gốc của API). */
export interface ProcurementRequestRow {
  id: string;
  requestNo: string;
  requestDate?: string | null;
  neededDate?: string | null;
  title: string | null;
  status: string;
  orderingStatus: string;
  estimatedTotal?: string | number | null;
  /** Số tệp và số dòng (API chỉ trả ở danh sách). */
  attachmentCount?: number;
  lineCount?: number;
  branchId?: string | null;
  branchName: string | null;
  /** Id người tạo (API), dùng để nhận diện người tạo khi duyệt. */
  createdBy: string | null;
  /** Email người tạo (API), hiển thị ở cột "Người tạo". */
  createdByEmail?: string | null;
  /** Khối vòng đời duyệt dùng chung PR/PO (API). */
  approval?: ProcurementApprovalSummary;
  /** PO đã sinh từ đề nghị (API chỉ trả ở danh sách; không có thì coi như rỗng). */
  relatedOrders?: ProcurementRelatedOrder[];
  createdAt: string;
}

/** PO liên quan của một đề nghị, dùng cho cột "Đơn mua liên quan". */
export interface ProcurementRelatedOrder {
  id: string;
  orderNo: string;
  status: string;
}

/** Một bước duyệt: người thực hiện, email, thời điểm, lý do (reject/cancel/close). */
export interface ProcurementApprovalStep {
  by: string | null;
  byEmail: string | null;
  at: string | null;
  reason?: string | null;
}

/** Khối approval của API. Bước chưa xảy ra là null. */
export interface ProcurementApprovalSummary {
  approverId: string | null;
  approverEmail: string | null;
  submit: ProcurementApprovalStep | null;
  approve: ProcurementApprovalStep | null;
  reject: ProcurementApprovalStep | null;
  cancel: ProcurementApprovalStep | null;
  close: ProcurementApprovalStep | null;
  issue: ProcurementApprovalStep | null;
}

/** Sự kiện trong nhật ký duyệt (khớp DTO API). Không có id nội bộ của nhật ký. */
export interface ProcurementApprovalEvent {
  action: string;
  fromStatus: string;
  toStatus: string;
  actorId: string;
  actorName: string | null;
  actorEmail: string | null;
  actorRoles: string[];
  comment: string | null;
  createdAt: string;
}

/** Dòng chi tiết dùng chung của PR và PO khi đọc một chứng từ. */
export interface ProcurementDetailLine {
  id: string;
  lineType: "GOODS" | "SERVICE" | "EXPENSE" | "ASSET" | "ASSET_COST";
  /** Loại và nhóm tài sản (chỉ dòng ASSET của đơn mua chung) */
  assetClass?: "FIXED_ASSET" | "TOOL" | null;
  assetCategoryId?: string | null;
  itemId?: string | null;
  itemCode?: string | null;
  itemName?: string | null;
  description?: string | null;
  /** API trả số; chuỗi vẫn được chấp nhận để tương thích dữ liệu cũ. */
  qtyOrdered?: number | string | null;
  qtyRequested?: number | string | null;
  qtyFulfilled?: number | string | null;
  unitPrice?: number | string | null;
  estUnitPrice?: number | string | null;
  amount?: number | string | null;
  requestLineId?: string | null;
}

export interface ProcurementOrderDetail extends ProcurementOrderRow {
  lines: ProcurementDetailLine[];
}

export interface ProcurementRequestDetail extends ProcurementRequestRow {
  branchId: string | null;
  /** Field liên kết đã sửa cục bộ so với bản ghi nguồn (vd: `branchName`). */
  overriddenFields?: string[];
  /** Giá trị nguồn tại lần lập snapshot gần nhất (khóa camelCase). */
  sourceSnapshot?: Record<string, unknown>;
  requestDate: string;
  neededDate: string | null;
  remarks: string | null;
  lines: ProcurementDetailLine[];
}

/** Phân trang của danh sách API (object `pagination`). */
export interface ProcurementPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  next: number | null;
  previous: number | null;
}

/** Kết quả danh sách chuẩn của API: `items`, `pagination`, `summaries` (tổng cột số trên toàn bộ dòng khớp). */
export interface ProcurementListResponse<T> {
  items: T[];
  pagination: ProcurementPagination;
  summaries: Record<string, V2SummaryMetric | null>;
}

/** Dòng bản nháp PO điền sẵn từ PR đã duyệt (còn lại chưa đặt). */
export interface ProcurementPoDraftLine {
  requestLineId: string;
  lineNo: number;
  lineType: "GOODS" | "SERVICE" | "EXPENSE";
  itemId: string | null;
  itemCode: string | null;
  itemName: string | null;
  description: string | null;
  qtyRemaining: number;
  estUnitPrice: number | null;
}

export interface ProcurementPoDraft {
  requestId: string;
  requestNo: string;
  lines: ProcurementPoDraftLine[];
}

/** Payload dòng gửi lên API (PR và PO khác tên trường đơn giá). */
export type ProcurementLinePayload = Record<string, unknown>;

/**
 * Hợp đồng gọi API của một họ chứng từ procurement. Mỗi module cung cấp
 * base path riêng (ví dụ `/api/v2/procurement-orders-garage`).
 * D: chi tiết, C: payload tạo, H: payload sửa đầu đơn.
 */
/** Tham chiếu tối thiểu tới một chứng từ (đủ để chuyển trạng thái hoặc mở PO). */
export interface ProcurementDocumentRef {
  id: string;
}

/** Phiếu trả về sau khi khôi phục/làm mới field liên kết. */
export type ProcurementLinkResult = ProcurementRequestDetail;

export interface ProcurementApi<T, D = unknown, C = unknown, H = unknown> {
  list: (query: ProcurementTableQuery) => Promise<{
    items: T[];
    total: number;
    summaries?: Record<string, V2SummaryMetric | null>;
  }>;
  /** `approverId` chỉ dùng cho gửi duyệt khi khóa duyệt đang bật. */
  transition: (
    id: string,
    action: ProcurementActionKey,
    reason?: string,
    approverId?: string | null,
  ) => Promise<unknown>;
  get: (id: string) => Promise<D>;
  create: (payload: C) => Promise<{ id: string }>;
  updateHeader?: (id: string, payload: H) => Promise<unknown>;
  /**
   * Lưu rồi gửi duyệt/ghi nhận trong MỘT request (một transaction ở server). `id` null = tạo mới.
   * `body` là payload tạo (kèm dòng) hoặc đầu đề + dòng khi sửa nháp, kèm `approverId` nếu khóa duyệt bật.
   * Họ không hỗ trợ thì bỏ trống và drawer giữ luồng cũ.
   */
  saveAndSubmit?: (
    id: string | null,
    body: Record<string, unknown>,
  ) => Promise<{ id: string }>;
  replaceLines: (
    id: string,
    lines: ProcurementLinePayload[],
  ) => Promise<unknown>;
  remove?: (id: string) => Promise<unknown>;
  /** Xóa cứng nháp; chỉ người có quyền purge mới thấy nút */
  purge?: (id: string) => Promise<unknown>;
  /** Nhân bản phiếu đã từ chối/hủy thành nháp mới (trả về id nháp) */
  clone?: (id: string) => Promise<{ id: string }>;
  /**
   * Đọc lại bản ghi nguồn và lấy giá trị mới nhất cho field liên kết (chỉ họ hỗ trợ link-override).
   * "Khôi phục theo nguồn" làm ở client (đặt lại giá trị nguồn rồi lưu), nên không có hàm revert ở đây.
   */
  refreshLink?: (id: string, field: string) => Promise<ProcurementLinkResult>;
  /** Chỉ PR có: bản nháp PO điền sẵn (chỉ đọc) */
  poDraft?: (id: string) => Promise<ProcurementPoDraft>;
  /** Nhật ký các bước duyệt của đề nghị mua hàng */
  approvalEvents?: (id: string) => Promise<ProcurementApprovalEvent[]>;
  options?: (
    params: ProcurementFetchOptionsParams,
  ) => Promise<V2FetchOptionsResult>;
}

/** Khóa bật/tắt duyệt của một họ chứng từ (đọc từ API cấu hình duyệt). */
export interface ProcurementApprovalSetting {
  docType: string;
  approvalEnabled: boolean;
}

/** Người có quyền duyệt, dùng cho dropdown chọn người duyệt. */
export interface ProcurementApprover {
  id: string;
  email: string;
}
