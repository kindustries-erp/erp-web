/** Vụ việc và dòng hạng mục, khớp DTO của `api/v2/cases-garage`. Tiền là number, ngày là ISO. */
import type { GarageCaseStatus } from "../kanban/garageCaseKanban.type";

export const GARAGE_CASE_ORIGINS = ["NATIVE", "KGARA_SYNC"] as const;
export type GarageCaseOrigin = (typeof GARAGE_CASE_ORIGINS)[number];

interface GarageCaseOverrideInfo {
  /** Khóa field đã sửa đè ở v2. */
  overriddenFields: string[];
  /** Giá trị KGara của các field trong `overriddenFields`. */
  sourceValues: Record<string, unknown>;
  extraData: Record<string, unknown>;
}

export interface GarageCaseLine extends GarageCaseOverrideInfo {
  id: string;
  caseId: string;
  lineNumber: number;
  externalId: string | null;
  description: string | null;
  productCode: string | null;
  productName: string | null;
  productTypeCode: string | null;
  unitName: string | null;
  quantity: number | null;
  unitPrice: number | null;
  amountBeforeTax: number | null;
  taxRate: number | null;
  amountWithTax: number | null;
  laborHours: number | null;
  serviceAmount: number | null;
  partsAmount: number | null;
  partsCost: number | null;
  lineDiscountRate: number | null;
  lineDiscountAmount: number | null;
  surchargeAmount: number | null;
  warehouseCode: string | null;
  /** Nhóm in trên báo giá. */
  printGroupName: string | null;
  isInsurance: boolean | null;
  insuranceApprovedAmount: number | null;
  totalCost: number | null;
  /** Dịch vụ gia công ngoài (GCN): đánh dấu trên ERP hoặc có bút toán gia công của KGara. */
  isOutsourced?: boolean;
  /** Tiền gia công ngoài của dòng; `null` là không phải GCN hoặc chưa có tiền. */
  outsourceCost?: number | null;
  costAllocationType: string | null;
  externalDeletedAt: string | null;
}

export interface GarageCaseRecord extends GarageCaseOverrideInfo {
  id: string;
  origin: GarageCaseOrigin;
  caseCode: string;
  externalId: string | null;
  branchExternalId: string | null;
  /** Tài khoản KGara. Khách = (accountKey, customerCode). */
  accountKey: string;
  branchId: string | null;
  licensePlate: string | null;
  chassisNumber: string | null;
  vehicleBrandCode: string | null;
  vehicleBrandName: string | null;
  vehicleModelCode: string | null;
  vehicleModelName: string | null;
  manufactureYear: number | null;
  /** Khách garage (bảng `garage_customers`); null với phiếu KGara chưa gắn khách. */
  customerId: string | null;
  /** SĐT khách dạng `84` + 9 số. */
  customerPhone: string | null;
  customerCode: string | null;
  customerName: string | null;
  voucherCustomerName: string | null;
  customerIdentityNumber?: string | null;
  customerSourceName: string | null;
  customerSourceCode: string | null;
  payerCode: string | null;
  payerName: string | null;
  insurerTaxCode?: string | null;
  insurerAddress?: string | null;
  status: GarageCaseStatus;
  kgaraStatusCode: number | null;
  statusName: string | null;
  issuedAt: string | null;
  receivedAt: string | null;
  startedAt: string | null;
  expectedCompletionAt: string | null;
  completedAt: string | null;
  /** Thuế suất VAT mặc định (%) theo ngày hoàn thành, web gắn vào từ cài đặt; API không trả field này. */
  defaultVatRate?: number | null;
  deliveredAt: string | null;
  totalAmountWithTax: number | null;
  paidAmount: number | null;
  /** Null khi phiếu chưa hoàn thành. */
  outstandingAmount: number | null;
  revenue: number | null;
  cost: number | null;
  profit: number | null;
  categoryId: string | null;
  classification: string | null;
  classificationManuallyCleared: boolean;
  excludeFromReports: boolean;
  excludeFromDebt: boolean;
  internalNotes: string | null;
  /** Ghi chú sửa chữa nhập khi hoàn thành; in ở báo giá và nhắc lại khi tạo phiếu mới cùng biển. */
  completionNote?: string | null;
  requestDescription: string | null;
  diagnosis: string | null;
  advisorCode: string | null;
  advisorName: string | null;
  assigneeId: string | null;
  progressStage: string | null;
  progressPercent: number | null;
  progressUpdatedAt: string | null;
  progressUpdatedBy: string | null;
  externalDeletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  services?: GarageCaseLine[];
}

export interface GarageCaseRecordMutationResult {
  message: string;
  data: GarageCaseRecord;
  /** Tạo phiếu: `true` khi API dùng lại phiếu Tiếp nhận cùng biển số (chuyển sang Báo giá) thay vì tạo mới. */
  promoted?: boolean;
}
