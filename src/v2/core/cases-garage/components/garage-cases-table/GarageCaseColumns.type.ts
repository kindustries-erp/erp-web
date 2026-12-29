import type * as React from "react";
import type {
  GarageCaseCategoryOption,
  GarageCaseConfigPayload,
  GarageCaseListItem,
} from "../../cases";

/** Khóa cột cũng là khóa lọc/sắp xếp của `api/v2/cases-garage` (`column_filters`, `sort`). */
export enum GarageCaseColumnKey {
  CASE_DATE = "caseDate",
  COMPLETED_AT = "completedAt",
  /** Ngày xếp kỳ: phiếu Kết thúc theo ngày kết thúc, phiếu khác theo ngày tiếp nhận. */
  PERIOD_DATE = "periodDate",
  CASE_CODE = "caseCode",
  LICENSE_PLATE = "licensePlate",
  CUSTOMER = "customer",
  /** Tên khách in trên phiếu KGara (có thể khác tên danh mục). */
  VOUCHER_CUSTOMER = "voucherCustomerName",
  STATUS_NAME = "statusName",
  CLASSIFICATION = "classification",
  EXCLUSION_RULES = "exclusionRules",
  CHASSIS_NUMBER = "chassisNumber",
  VEHICLE_BRAND = "vehicleBrandName",
  VEHICLE_MODEL = "vehicleModelName",
  MANUFACTURE_YEAR = "manufactureYear",
  PAYER = "payerName",
  BRANCH_NAME = "branchName",
  CREATED_AT = "createdAt",
  UPDATED_AT = "updatedAt",
  /** Bộ cột tiền kiểu KGara của chế độ Tổng quan. */
  PARTS_AMOUNT = "partsAmount",
  SERVICE_AMOUNT = "serviceAmount",
  DISCOUNT_AMOUNT = "discountAmount",
  PRE_TAX_AMOUNT = "preTaxAmount",
  VAT_AMOUNT = "vatAmount",
  INVOICE_NUMBERS = "invoiceNumbers",
  /** Hóa đơn Viettel xuất từ ERP; cũng là bộ lọc đặc thù `einvoices` phía API. */
  EINVOICES = "einvoices",
  VAT = "hasInvoice",
  REVENUE = "revenue",
  COST = "cost",
  PROFIT = "profit",
  MARGIN = "margin",
  /** Ô Phải thu KH/BH: khóa lọc, sắp xếp, dòng tổng theo số còn thu của bên. */
  CUSTOMER_RECEIVABLE = "customerReceivableAmount",
  INSURER_RECEIVABLE = "insurerReceivableAmount",
  RECEIVABLE_PROGRESS = "totalAmountWithTax",
  OUTSTANDING = "outstandingAmount",
  /** Tách Tổng phải trả theo bút toán KGara (TK 1541, 1542, 1543, còn lại); cộng lại = phải trả. */
  PAYABLE_PARTS = "payablePartsAmount",
  PAYABLE_OUTSOURCE = "payableOutsourceAmount",
  PAYABLE_COMMISSION = "payableCommissionAmount",
  PAYABLE_OTHER = "payableOtherAmount",
  PAYABLE_PROGRESS = "costProgress",
  REMAINING_PAYABLE = "remainingPayable",
  DATA_WARNINGS = "dataWarnings",
  OVER_COLLECTED = "overCollectedAmount",
  OVER_PAID = "overPaidAmount",
}

/** Giá trị của bộ lọc đặc thù `exclusionRules` phía API. */
export enum GarageCaseExclusionFilter {
  EXCLUDE_REPORTS = "EXCLUDE_REPORTS",
  EXCLUDE_DEBT = "EXCLUDE_DEBT",
  NORMAL = "NORMAL",
}

/** Giá trị của bộ lọc đặc thù `einvoices` phía API. */
export enum GarageCaseEinvoiceFilter {
  CUSTOMER = "CUSTOMER",
  INSURER = "INSURER",
  NONE = "NONE",
}

/** Phần tiền của một ô để mở popup phiếu thu chi. */
export type GarageCasePaymentScope =
  | "customer"
  | "insurer"
  | "receivable"
  | "payable";

export type GarageCaseTranslate = (key: string, fallback: string) => string;

/** Module bơm dữ liệu và thao tác vào cột; core không gọi API. */
export interface GarageCaseColumnContext {
  t: GarageCaseTranslate;
  locale: string;
  categories: GarageCaseCategoryOption[];
  /** Có quyền sửa vụ việc garage. */
  canUpdate: boolean;
  /** Phiếu đang chờ lưu cấu hình. */
  isSaving?: (id: string) => boolean;
  onOpenDetail: (item: GarageCaseListItem) => void;
  /** Nội dung popup phiếu thu chi của ô tiền (module gọi API); không có thì ô không bấm được. */
  renderPaymentDetails?: (
    item: GarageCaseListItem,
    scope: GarageCasePaymentScope,
  ) => React.ReactNode;
  /** Mở drawer ở tab Tài chính. */
  onOpenFinancials: (item: GarageCaseListItem) => void;
  onChangeConfig: (
    item: GarageCaseListItem,
    payload: GarageCaseConfigPayload,
  ) => void;
}
