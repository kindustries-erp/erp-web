/** Dữ liệu mẫu cho test và story; không import từ code chạy thật. */
import type {
  GarageCaseCategoryOption,
  GarageCaseListItem,
} from "../../../cases";
import type { GarageCaseColumnContext } from "../GarageCaseColumns.type";

const category = (
  id: string,
  code: string,
  name: string,
  isActive = true,
): GarageCaseCategoryOption => ({
  id,
  code,
  name,
  nameEn: `${name} EN`,
  description: null,
  semanticKey: null,
  isActive,
});

export const CATEGORIES: GarageCaseCategoryOption[] = [
  category("c1", "SUA_CHUA_CHUNG", "Sửa chữa chung"),
  category("c2", "OJ", "Xe ngoài"),
  category("c3", "OJ_NGOAI", "Xe ngoài (cũ)"),
  category("c4", "CU", "Đã tắt", false),
];

export const caseItem = (
  over: Partial<GarageCaseListItem> = {},
): GarageCaseListItem =>
  ({
    id: "id-1",
    caseCode: "PDV2611-0001",
    accountKey: "MAIN",
    licensePlate: "51A-123.45",
    chassisNumber: "VIN001",
    vehicleBrandCode: "TOY",
    vehicleBrandName: "Toyota",
    vehicleModelCode: "VIOS",
    vehicleModelName: null,
    manufactureYear: 2020,
    payerCode: "BH01",
    payerName: "Bảo hiểm A",
    customerId: null,
    customerPhone: "84912345678",
    customerCode: "KH001",
    customerName: "Công ty A",
    voucherCustomerName: null,
    customerSourceName: null,
    customerSourceCode: null,
    status: "COMPLETED",
    statusName: "Kết thúc",
    issuedAt: "2026-11-01T08:00:00+07:00",
    receivedAt: null,
    completedAt: null,
    categoryId: "c1",
    category: null,
    classification: "SUA_CHUA_CHUNG",
    excludeFromReports: false,
    excludeFromDebt: false,
    ojHasInvoice: null,
    branchName: "Phổ Quang",
    totalAmountWithTax: 1_000_000,
    paidAmount: 400_000,
    outstandingAmount: 600_000,
    revenue: 900_000,
    cost: 500_000,
    profit: 400_000,
    margin: 44.4,
    paidOutAmount: 500_000,
    payableAmount: 450_000,
    generalCommissionAmount: 50_000,
    unassignedCommissionAmount: 0,
    commissionPaidAmount: 0,
    supplierExcessAmount: 0,
    remainingPayable: 0,
    vatAmount: 100_000,
    customerReceivableAmount: 1_000_000,
    insurerReceivableAmount: 0,
    linkedInvoiceCount: 0,
    linkedInvoiceOutCount: 0,
    linkedInvoiceInCount: 0,
    linkedInvoiceNumbers: [],
    dataWarnings: [],
    createdAt: "2026-11-01T08:00:00+07:00",
    updatedAt: "2026-11-02T08:00:00+07:00",
    ...over,
  }) as GarageCaseListItem;

export const columnContext = (
  over: Partial<GarageCaseColumnContext> = {},
): GarageCaseColumnContext => ({
  t: (_key, fallback) => fallback,
  locale: "vi",
  categories: CATEGORIES,
  canUpdate: true,
  onOpenDetail: () => undefined,
  onOpenFinancials: () => undefined,
  onChangeConfig: () => undefined,
  ...over,
});
