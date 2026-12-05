import type { GarageCaseConfigPayload } from "./garageCaseConfig.type";

/** Body ghi phiếu và dòng hạng mục, khớp `case-write.dto.ts` và `case-service-line.dto.ts` của erp-api. */

/** Field đầu phiếu nhập được ở drawer. Ngày là ISO; `null` là xóa giá trị. */
export interface GarageCaseHeaderPayload {
  licensePlate?: string;
  chassisNumber?: string | null;
  vehicleBrandCode?: string | null;
  vehicleBrandName?: string | null;
  vehicleModelCode?: string | null;
  vehicleModelName?: string | null;
  manufactureYear?: number | null;
  /** SĐT khách dạng `84` + 9 số; API tìm hoặc tạo khách garage theo số này. */
  customerPhone?: string | null;
  /** Khách đã chọn; API kiểm tra khớp SĐT. */
  customerId?: string | null;
  customerCode?: string | null;
  customerName?: string | null;
  voucherCustomerName?: string | null;
  payerCode?: string | null;
  payerName?: string | null;
  advisorCode?: string | null;
  advisorName?: string | null;
  issuedAt?: string | null;
  receivedAt?: string | null;
  startedAt?: string | null;
  expectedCompletionAt?: string | null;
  completedAt?: string | null;
  deliveredAt?: string | null;
  requestDescription?: string | null;
  diagnosis?: string | null;
}

/**
 * Một dòng hạng mục khi thêm hoặc thay. `productTypeCode`: PT = phụ tùng, DV = dịch vụ.
 * `PUT` thay cả dòng: field không gửi thành rỗng, nên khi sửa phải gửi đủ.
 */
export interface GarageCaseLinePayload {
  description?: string;
  productCode?: string;
  productName?: string;
  productTypeCode?: string;
  unitName?: string;
  quantity?: number;
  unitPrice?: number;
  taxRate?: number;
  laborHours?: number;
  serviceAmount?: number;
  partsAmount?: number;
  partsCost?: number;
  lineDiscountAmount?: number;
  surchargeAmount?: number;
  warehouseCode?: string;
  lineNumber?: number;
}

/** Dòng đã có cần thay, theo id dòng. */
export interface GarageCaseLineChange {
  lineId: string;
  payload: GarageCaseLinePayload;
}

/** Body tạo phiếu nhập tay (`POST /cases-garage` hoặc tạo từ phiếu tiếp nhận): đầu phiếu kèm hạng mục. */
export interface GarageCaseCreatePayload extends GarageCaseHeaderPayload {
  services?: GarageCaseLinePayload[];
}

/**
 * Những gì cần gửi khi lưu phiếu ở drawer, tính từ bản nháp so với phiếu gốc.
 * Bỏ trống `header`/`config` là không đổi.
 */
export interface GarageCaseEntrySavePlan {
  header?: GarageCaseHeaderPayload;
  removedLineIds: string[];
  changedLines: GarageCaseLineChange[];
  addedLines: GarageCaseLinePayload[];
  config?: GarageCaseConfigPayload;
}

/** Nhóm request khi lưu, theo thứ tự gửi. */
export enum GarageCaseEntrySaveStep {
  HEADER = "header",
  LINES = "lines",
  CONFIG = "config",
}
