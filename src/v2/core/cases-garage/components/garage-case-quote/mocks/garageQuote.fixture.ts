/** Dữ liệu mẫu cho test và story; không import từ code chạy thật. */
import type {
  GarageCaseDetail,
  GarageCaseGrossProfit,
  GarageCaseLine,
  GarageCaseQuoteDetail,
} from "../../../cases";
import { caseItem } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";

export const quoteDetail = (
  overrides: Partial<GarageCaseQuoteDetail> = {},
): GarageCaseQuoteDetail => ({
  customerAddress: "12 Nguyễn Văn Linh, Quận 7",
  customerPhone: "0900000000",
  taxCode: null,
  driverName: null,
  engineNumber: null,
  odometerKm: 103942,
  previousOdometerKm: null,
  isInsuranceVehicle: false,
  hasVatInvoice: true,
  goodsTotalAmount: 9_000_000,
  preTaxAmount: 10_000_000,
  totalPayableAmount: 9_720_000,
  discountRate: 10,
  discountAmount: 1_000_000,
  deductibleAmount: null,
  penaltyAmount: null,
  afterPenaltyAmount: null,
  generalCommissionAmount: null,
  insurerCommissionAmount: null,
  assessorName: null,
  brokerCommissionAmount: null,
  brokerName: null,
  externalPartsCost: null,
  outsourceLaborCost: null,
  ...overrides,
});

export const caseDetail = (
  overrides: Partial<GarageCaseDetail> = {},
): GarageCaseDetail => ({
  ...caseItem(),
  services: [],
  customAttributes: {},
  quoteDetail: quoteDetail(),
  ...overrides,
});

export const caseLine = (
  overrides: Partial<GarageCaseLine> = {},
): GarageCaseLine => ({
  id: "line-1",
  caseId: "case-1",
  lineNumber: 1,
  externalId: null,
  description: "Lọc dầu",
  productCode: "PT001",
  productName: "Lọc dầu",
  productTypeCode: "PT",
  unitName: "cái",
  quantity: 2,
  unitPrice: 150_000,
  amountBeforeTax: 300_000,
  taxRate: 8,
  amountWithTax: 324_000,
  laborHours: null,
  serviceAmount: null,
  partsAmount: 300_000,
  partsCost: 100_000,
  lineDiscountRate: 0,
  lineDiscountAmount: 0,
  surchargeAmount: null,
  warehouseCode: null,
  printGroupName: null,
  isInsurance: false,
  insuranceApprovedAmount: null,
  totalCost: 200_000,
  costAllocationType: null,
  externalDeletedAt: null,
  overriddenFields: [],
  sourceValues: {},
  extraData: {},
  ...overrides,
});

/** Một dòng dịch vụ gánh toàn bộ tiền trước thuế của phiếu. */
export const caseLineOf = (preTax: number, taxRate = 0): GarageCaseLine =>
  caseLine({
    productTypeCode: "DV",
    quantity: 1,
    unitPrice: preTax,
    taxRate,
    amountBeforeTax: preTax,
    amountWithTax: preTax * (1 + taxRate / 100),
  });

export const grossProfit = (
  overrides: Partial<GarageCaseGrossProfit> = {},
): GarageCaseGrossProfit => ({
  caseId: "case-1",
  caseCode: "PDV-01",
  status: "COMPLETED",
  revenue: 9_000_000,
  cost: 5_000_000,
  profit: 4_000_000,
  margin: 44.4,
  discount: 1_000_000,
  costBreakdown: {
    parts: 3_000_000,
    outsource: 1_500_000,
    commission: 500_000,
    other: 0,
    generalCommission: 0,
    unreconciled: 0,
  },
  commissionSplit: null,
  dataWarnings: [],
  ...overrides,
});
