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
  customerIdentityNumber?: string | null;
  payerCode?: string | null;
  payerName?: string | null;
  insurerTaxCode?: string | null;
  insurerAddress?: string | null;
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
  /**
   * Đầu phiếu báo giá, chỉ phiếu NATIVE (phiếu KGara gửi là 400). Field không gửi giữ nguyên,
   * `null` là xóa; `null` cả nhóm là xóa hết.
   */
  quote?: GarageCaseQuotePayload | null;
}

/**
 * Phần báo giá người dùng nhập, khớp `case-quote-input.dto.ts` của erp-api. Số tự tính (trước thuế,
 * sau chiết khấu, tổng, VAT, sau chế tài, khách trả) do server tính và trả trong `quoteDetail`.
 */
export interface GarageCaseQuotePayload {
  customerAddress?: string | null;
  taxCode?: string | null;
  driverName?: string | null;
  engineNumber?: string | null;
  odometerKm?: number | null;
  previousOdometerKm?: number | null;
  isInsuranceVehicle?: boolean | null;
  /** Tên bên bảo hiểm; chỉ lưu khi là xe bảo hiểm (tắt thì server xóa). */
  insurerName?: string | null;
  /** Khách muốn xuất hóa đơn. */
  wantsInvoice?: boolean | null;
  /** Xe bảo hiểm phiếu NATIVE: tính thuế phần BH trả/khách trả. Không gửi hoặc null là theo `wantsInvoice`. */
  insuranceSplitWithTax?: boolean | null;
  /** Bảo hiểm trả. Xe bảo hiểm phiếu NATIVE: server tự tính từ sau chế tài, giá trị gửi bị bỏ qua. */
  insurerReceivableAmount?: number | null;
  deductibleAmount?: number | null;
  penaltyAmount?: number | null;
  /** Tỷ lệ chiết khấu cả phiếu (%); có tỷ lệ thì server tính lại số tiền. */
  discountRate?: number | null;
  discountAmount?: number | null;
  insurerCommissionAmount?: number | null;
  assessorName?: string | null;
  brokerCommissionAmount?: number | null;
  brokerName?: string | null;
  /** Nội bộ thanh toán; có gửi (kể cả không đổi) thì server trừ vào phần khách trả và tính lại phiếu. */
  generalCommissionAmount?: number | null;
  externalPartsCost?: number | null;
  outsourceLaborCost?: number | null;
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
  /** Dịch vụ gia công ngoài (GCN); API chỉ lưu với dòng DV. */
  isOutsourced?: boolean;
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
  /** Số chứng từ tự nhập; bỏ trống thì hệ thống tự sinh `GR-PDVYYMM-XXXX` (xe ngoài OJ: `OJ-PDVYYMM-XXXX`). */
  caseCode?: string;
  /** Phân loại ERP: server dựa vào đây để cấp mã `OJ-PDV...` cho xe ngoài. */
  categoryId?: string;
  /** Chi nhánh của phiếu; bỏ trống thì server lấy chi nhánh mặc định của garage. */
  branchId?: string;
  services?: GarageCaseLinePayload[];
}

/**
 * Những gì cần gửi khi lưu phiếu ở drawer, tính từ bản nháp so với phiếu gốc.
 * Bỏ trống `header`/`quote`/`config` là không đổi. `quote` gửi sau dòng vì server kiểm chiết khấu và
 * BH trả theo tổng các dòng.
 */
export interface GarageCaseEntrySavePlan {
  header?: GarageCaseHeaderPayload;
  removedLineIds: string[];
  changedLines: GarageCaseLineChange[];
  addedLines: GarageCaseLinePayload[];
  quote?: GarageCaseQuotePayload;
  config?: GarageCaseConfigPayload;
}

/** Nhóm request khi lưu, theo thứ tự gửi. */
export enum GarageCaseEntrySaveStep {
  HEADER = "header",
  LINES = "lines",
  QUOTE = "quote",
  CONFIG = "config",
}
