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
  CASE_CODE = "caseCode",
  LICENSE_PLATE = "licensePlate",
  VEHICLE_INFO = "vehicleInfo",
  CUSTOMER = "customer",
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
  INVOICE_NUMBERS = "invoiceNumbers",
  VAT = "hasInvoice",
  REVENUE = "revenue",
  COST = "cost",
  PROFIT = "profit",
  MARGIN = "margin",
  /** Ô Phải thu KH/BH: khóa lọc, sắp xếp, dòng tổng theo số còn thu của bên. */
  CUSTOMER_RECEIVABLE = "customerOutstandingAmount",
  INSURER_RECEIVABLE = "insurerOutstandingAmount",
  RECEIVABLE_PROGRESS = "totalAmountWithTax",
  OUTSTANDING = "outstandingAmount",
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
