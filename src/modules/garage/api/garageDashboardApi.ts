import axiosInstance from "@/core/api/axiosInstance";

export interface GarageTrendItem {
  label: string;
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
  paid: number;
  receivable: number;
  tienCoThue?: number;
  totalBilled?: number;
  collectionRate: number;
  paidCost: number;
  payableCost: number;
  /** Tổng phải trả theo phiếu (chi phí ghi nhận, chưa HH chung; chỉ phiếu theo dõi công nợ). API cũ không có. */
  payableTotal?: number;
  payableTotalWithInvoice?: number;
  payableTotalNoInvoice?: number;
  payableTotalSuaChuaChung?: number;
  payableTotalKyGuiNoiBo?: number;
  payableTotalOj?: number;
  payableTotalOther?: number;
  costPaymentRate: number;
  collectionRateDiff: number;
  costPaymentRateDiff: number;
  caseCount: number;
  excludedDebtAmount?: number;
  excludedDebtCaseCount?: number;
  excludedDebtCost?: number;

  // Invoice breakdowns for Receivables
  caseCountWithInvoice?: number;
  caseCountNoInvoice?: number;
  billedWithInvoice?: number;
  paidWithInvoice?: number;
  receivableWithInvoice?: number;
  rateWithInvoice?: number;
  billedNoInvoice?: number;
  paidNoInvoice?: number;
  receivableNoInvoice?: number;
  rateNoInvoice?: number;

  // Invoice breakdowns for Payables
  costWithInvoice?: number;
  paidCostWithInvoice?: number;
  payableCostWithInvoice?: number;
  costRateWithInvoice?: number;
  costNoInvoice?: number;
  paidCostNoInvoice?: number;
  payableCostNoInvoice?: number;
  costRateNoInvoice?: number;

  // Classification breakdowns: Sửa chữa chung
  caseCountSuaChuaChung?: number;
  billedSuaChuaChung?: number;
  paidSuaChuaChung?: number;
  receivableSuaChuaChung?: number;
  receivableWithInvoiceSuaChuaChung?: number;
  receivableNoInvoiceSuaChuaChung?: number;
  rateSuaChuaChung?: number;
  costSuaChuaChung?: number;
  paidCostSuaChuaChung?: number;
  payableCostSuaChuaChung?: number;
  payableCostWithInvoiceSuaChuaChung?: number;
  payableCostNoInvoiceSuaChuaChung?: number;
  costRateSuaChuaChung?: number;

  // Classification breakdowns: Ký gửi / Nội bộ
  caseCountKyGuiNoiBo?: number;
  billedKyGuiNoiBo?: number;
  paidKyGuiNoiBo?: number;
  receivableKyGuiNoiBo?: number;
  receivableWithInvoiceKyGuiNoiBo?: number;
  receivableNoInvoiceKyGuiNoiBo?: number;
  rateKyGuiNoiBo?: number;
  costKyGuiNoiBo?: number;
  paidCostKyGuiNoiBo?: number;
  payableCostKyGuiNoiBo?: number;
  payableCostWithInvoiceKyGuiNoiBo?: number;
  payableCostNoInvoiceKyGuiNoiBo?: number;
  costRateKyGuiNoiBo?: number;

  // Classification breakdowns: OJ Ngoài
  caseCountOj?: number;
  billedOj?: number;
  paidOj?: number;
  receivableOj?: number;
  receivableWithInvoiceOj?: number;
  receivableNoInvoiceOj?: number;
  rateOj?: number;
  costOj?: number;
  paidCostOj?: number;
  payableCostOj?: number;
  payableCostWithInvoiceOj?: number;
  payableCostNoInvoiceOj?: number;
  costRateOj?: number;

  // Classification breakdowns: Khác / Chưa phân loại
  caseCountOther?: number;
  billedOther?: number;
  paidOther?: number;
  receivableOther?: number;
  receivableWithInvoiceOther?: number;
  receivableNoInvoiceOther?: number;
  rateOther?: number;
  costOther?: number;
  paidCostOther?: number;
  payableCostOther?: number;
  payableCostWithInvoiceOther?: number;
  payableCostNoInvoiceOther?: number;
  costRateOther?: number;
}

export interface GarageCollectionSummary {
  totalBilled: number;
  totalTienCoThue?: number;
  totalRevenue: number;
  totalPaid: number;
  totalReceivable: number;
  collectionRate: number;
  totalExcludedDebt?: number;
  totalExcludedDebtCaseCount?: number;
}

export interface GarageCostPaymentSummary {
  totalCost: number;
  totalPaidCost: number;
  totalPayableCost: number;
  paymentRate: number;
  totalExcludedDebtCost?: number;
}

export interface GarageStatusDistributionItem {
  statusCode: number;
  statusName: string;
  count: number;
  revenue: number;
  percentage: number;
  revenuePercentage: number;
}

export interface GarageClassificationDistributionItem {
  classificationKey: string;
  classificationName: string;
  count: number;
  revenue: number;
  percentage: number;
  revenuePercentage: number;
}

export interface GarageConversionFunnelStage {
  count: number;
  amount: number;
  rate?: number;
}

export interface GarageConversionFunnelClassificationItem {
  name: string;
  /** Số XE (distinct biển số) trong nhóm. */
  totalCount: number;
  /** Số lệnh (phiếu) trong nhóm; chỉ có khi API trả về. */
  totalCases?: number;
  totalAmount: number;
  quotationCount?: number;
  quotationAmount?: number;
  inProgressCount: number;
  inProgressAmount: number;
  completedCount: number;
  completedAmount: number;
  cancelledCount: number;
  cancelledAmount: number;
  completionRate: number;
  cancellationRate: number;
}

export interface GarageConversionFunnel {
  /**
   * Số XE toàn kỳ (distinct biển số) trong `count`. Không bằng tổng các giai đoạn
   * vì một xe có thể nằm ở nhiều giai đoạn.
   */
  totalIntake: GarageConversionFunnelStage;
  /**
   * Số lệnh (phiếu) toàn kỳ. Chưa có trên API `conversionFunnel` của V1
   * (`garage-dashboard-stats.service.ts`); để optional cho đến khi backend bổ sung.
   */
  totalCases?: number;
  /** Phiếu báo giá (chưa hoàn thành, chưa hủy), tách khỏi `inProgress`. */
  quotation?: GarageConversionFunnelStage;
  inProgress: GarageConversionFunnelStage;
  completed: GarageConversionFunnelStage;
  cancelled: GarageConversionFunnelStage;
  byClassification: {
    SUA_CHUA_CHUNG: GarageConversionFunnelClassificationItem;
    KY_GUI_NOI_BO: GarageConversionFunnelClassificationItem;
    OJ_NGOAI: GarageConversionFunnelClassificationItem;
    KHAC: GarageConversionFunnelClassificationItem;
  };
}

export interface GarageDashboardStatsResponse {
  trend: GarageTrendItem[];
  collectionSummary: GarageCollectionSummary;
  costPaymentSummary: GarageCostPaymentSummary;
  statusDistribution: GarageStatusDistributionItem[];
  statusDistributionByMonth?: Record<string, GarageStatusDistributionItem[]>;
  classificationDistribution?: GarageClassificationDistributionItem[];
  classificationDistributionByMonth?: Record<
    string,
    GarageClassificationDistributionItem[]
  >;
  conversionFunnel?: GarageConversionFunnel;
  conversionFunnelByMonth?: Record<string, GarageConversionFunnel>;
  availableMonths?: string[];
}

export interface GarageStageClassifications {
  suaChua: number;
  kyGui: number;
  oj: number;
  khac: number;
}

export interface GarageIntakeStages {
  totalIntake: number;
  intake: number;
  intakeAmount?: number;
  quotation: number;
  quotationAmount?: number;
  inProgress: number;
  inProgressAmount?: number;
  completed: number;
  completedAmount?: number;
  cancelled: number;
  cancelledAmount?: number;
  classifications?: GarageStageClassifications;
  byStage?: {
    intake: GarageStageClassifications;
    quotation: GarageStageClassifications;
    inProgress: GarageStageClassifications;
    completed: GarageStageClassifications;
  };
}

export interface GarageKpiPeriod {
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  totalTienCoThue?: number;
  totalPaid?: number;
  totalReceivable?: number;
  collectionRate?: number;
  /** Số XE (distinct biển số) trong kỳ. */
  totalCount: number;
  /** Số lệnh (phiếu) trong kỳ. */
  totalCases?: number;
  stages?: GarageIntakeStages;
  revenueChart: number[];
  costChart: number[];
  profitChart: number[];
  tienCoThueChart?: number[];
  paidChart?: number[];
  receivableChart?: number[];
  labels: string[];
}

export interface GarageProjectedPipelineItem {
  name: string;
  count: number;
  amount: number;
}

export interface GarageProjectedPipeline {
  totalCount: number;
  totalAmount: number;
  byClassification: {
    SUA_CHUA_CHUNG: GarageProjectedPipelineItem;
    KY_GUI_NOI_BO: GarageProjectedPipelineItem;
    OJ_NGOAI: GarageProjectedPipelineItem;
    KHAC: GarageProjectedPipelineItem;
  };
}

export interface GarageCheckpointKpisResponse {
  month: GarageKpiPeriod;
  week: GarageKpiPeriod;
  day: GarageKpiPeriod;
  projectedToday?: GarageProjectedPipeline;
  projectedMonth?: GarageProjectedPipeline;
}

export interface GarageCheckpointCaseItem {
  id: string;
  /** Khóa xe (biển số chuẩn hóa; phiếu không biển khóa theo id). */
  vehicleKey?: string;
  soChungTu: string;
  bienSoXe: string;
  soKhung?: string | null;
  hangXeCode?: string | null;
  hangXeName?: string | null;
  dongXeCode?: string | null;
  dongXeName?: string | null;
  namSanXuat?: number | null;
  khachHangCode: string;
  khachHangName: string;
  /** Tên khách in trên phiếu KGara (có thể khác tên danh mục). */
  tenKhachHang?: string | null;
  tinhTrangDichVu?: number;
  tenTinhTrangDichVu: string;
  classification?: string;
  doanhThu: number;
  chiPhi: number;
  loiNhuan: number;
  tienCoThue: number;
  tienDaThanhToan: number;
  tienConPhaiThanhToan: number;
  hasInvoice?: boolean;
  ngayHoanThanhCongViec?: string;
  ngayPhatSinh: string;
}

/** Một xe trong danh sách checkpoint gom theo xe (`group_by=vehicle`). */
export interface GarageCheckpointVehicleItem {
  vehicleKey: string;
  bienSoXe: string | null;
  khachHangName: string | null;
  classification: string;
  caseCount: number;
  soChungTus: string[];
  doanhThu: number;
  chiPhi: number;
  loiNhuan: number;
  tienCoThue: number;
  tienDaThanhToan: number;
  tienConPhaiThanhToan: number;
  hasInvoice: boolean;
  ngayHoanThanhCongViec?: string | null;
  ngayPhatSinh?: string | null;
  cases: GarageCheckpointCaseItem[];
}

export interface GarageCheckpointSummary {
  /** Số XE (distinct biển số) trong danh sách lọc. */
  totalCount: number;
  /** Số lệnh (phiếu) trong danh sách lọc. */
  totalCases?: number;
  totalTienCoThue: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  totalPaid: number;
  totalRemaining: number;
  collectionRate: number;
  paidCount: number;
  remainingCount: number;
  unpaidCount: number;
  funnelCounts?: {
    total: number;
    quotation: number;
    inProgress: number;
    completed: number;
    cancelled: number;
  };
}

export interface GarageClassificationSummaryItem {
  name: string;
  count: number;
  amount: number;
  paid: number;
  remaining: number;
}

export interface GarageCheckpointCasesResponse {
  items: GarageCheckpointCaseItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  summary?: GarageCheckpointSummary;
  classificationSummary?: Record<string, GarageClassificationSummaryItem>;
  groupBy?: "case" | "vehicle";
}

/** Phản hồi checkpoint-cases khi `group_by=vehicle`: mỗi item là một xe, `total` = số xe. */
export interface GarageCheckpointVehiclesResponse extends Omit<
  GarageCheckpointCasesResponse,
  "items"
> {
  items: GarageCheckpointVehicleItem[];
}

export interface GarageCustomerDebtInfo {
  customerCode: string;
  customerName: string;
  latestLicensePlate: string;
  totalRevenue: number;
  totalCost: number;
  totalGrossProfit: number;
  margin: number;
  paidAmount: number;
  receivableAmount: number;
  caseCount: number;
  lastVisitDate: string;
}

export interface GarageCustomersDebtResponse {
  items: GarageCustomerDebtInfo[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const BASE = "/api/v1/greenway/dashboard";

export const garageDashboardApi = {
  getStats: async (params?: {
    date_from?: string;
    date_to?: string;
  }): Promise<GarageDashboardStatsResponse> => {
    const { data } = await axiosInstance.get<GarageDashboardStatsResponse>(
      `${BASE}/stats`,
      { params },
    );
    return data;
  },

  getCheckpointKpis: async (): Promise<GarageCheckpointKpisResponse> => {
    const { data } = await axiosInstance.get<GarageCheckpointKpisResponse>(
      `${BASE}/checkpoint-kpis`,
    );
    return data;
  },

  getCheckpointCases: async (params: {
    date_from: string;
    date_to: string;
    page?: number;
    pageSize?: number;
    search?: string;
    payment_status?: "all" | "remaining" | "paid" | "unpaid";
    classification?: string;
    status?: string;
    sort_by?: string;
    sort_order?: "ASC" | "DESC";
    is_funnel?: boolean;
  }): Promise<GarageCheckpointCasesResponse> => {
    const { data } = await axiosInstance.get<GarageCheckpointCasesResponse>(
      `${BASE}/checkpoint-cases`,
      { params },
    );
    return data;
  },

  /** Danh sách checkpoint gom theo XE (mỗi xe kèm các lệnh của nó). */
  getCheckpointVehicles: async (params: {
    date_from: string;
    date_to: string;
    page?: number;
    pageSize?: number;
    search?: string;
    payment_status?: "all" | "remaining" | "paid" | "unpaid";
    classification?: string;
    status?: string;
    sort_by?: string;
    sort_order?: "ASC" | "DESC";
    is_funnel?: boolean;
  }): Promise<GarageCheckpointVehiclesResponse> => {
    const { data } = await axiosInstance.get<GarageCheckpointVehiclesResponse>(
      `${BASE}/checkpoint-cases`,
      { params: { ...params, group_by: "vehicle" } },
    );
    return data;
  },

  getCustomers: async (params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    date_from?: string;
    date_to?: string;
    sortBy?: string;
    sortOrder?: "ASC" | "DESC";
    column_search?: string;
    column_filters?: string;
  }): Promise<GarageCustomersDebtResponse> => {
    const { data } = await axiosInstance.get<GarageCustomersDebtResponse>(
      `${BASE}/customers`,
      { params },
    );
    return data;
  },

  getMonthlyReceivablesBreakdown: async (params: {
    month?: string;
    horizon?: string;
    branch_id?: string;
    date_from?: string;
    date_to?: string;
  }): Promise<MonthlyReceivablesBreakdownResponse> => {
    const { data } =
      await axiosInstance.get<MonthlyReceivablesBreakdownResponse>(
        `${BASE}/monthly-receivables-breakdown`,
        { params },
      );
    return data;
  },
};

export interface MonthlyReceivablesCaseItem {
  id: string;
  soChungTu: string;
  bienSoXe: string;
  khachHangName: string;
  khachHangCode?: string | null;
  amount: number;
  paid: number;
  remaining: number;
  cost?: number;
  paidCost?: number;
  remainingCost?: number;
  vatAmount: number;
  invoiceNo?: string;
  invoiceId?: string;
  buyerName?: string;
  vatWarning: boolean;
  ngayHoanThanh?: string;
}

export type ReceivablesPartnerCategory =
  | "INSURANCE"
  | "ENTERPRISE"
  | "INDIVIDUAL";

export type ReceivablesInvoiceCategory =
  | "WITH_INVOICE"
  | "PENDING_INVOICE"
  | "NO_INVOICE";

export interface MonthlyReceivablesGroupItem {
  key: string;
  payerType: "KH" | "BH";
  partnerCategory?: ReceivablesPartnerCategory;
  invoiceCategory?: ReceivablesInvoiceCategory;
  title: string;
  subLabel?: string;
  buyerName: string;
  companyName?: string;
  customerName?: string;
  taxCode?: string | null;
  hasInvoice: boolean;
  invoiceNos: string[];
  hasVat: boolean;
  vatAmount: number;
  vatWarning: boolean;
  caseCount: number;
  billed: number;
  paid: number;
  remaining: number;
  cost?: number;
  paidCost?: number;
  remainingCost?: number;
  rate: number;
  shareRate: number;
  cases: MonthlyReceivablesCaseItem[];
}

export interface ReceivablesPayerSummary {
  billed: number;
  paid: number;
  remaining: number;
  rate: number;
  caseCount: number;
  withInvoiceAmount: number;
  noInvoiceAmount: number;
  vatAmount: number;
  vatWithoutInvoiceAmount: number;
}

export interface ReceivablesVatWarningSummary {
  hasVatWithoutInvoice: boolean;
  totalVatWithoutInvoice: number;
  casesWithVatNoInvoiceCount: number;
}

export interface MonthlyReceivablesSummary {
  totalBilled: number;
  totalPaid: number;
  totalRemaining: number;
  collectionRate: number;
  caseCount: number;
  customer: ReceivablesPayerSummary;
  insurance: ReceivablesPayerSummary;
  warning: ReceivablesVatWarningSummary;
}

export interface MonthlyReceivablesCategorizedTotals {
  billed: number;
  paid: number;
  remaining: number;
  cost?: number;
  paidCost?: number;
  remainingCost?: number;
  caseCount: number;
  partnerCount: number;
}

export interface MonthlyReceivablesGroupCategorized {
  all: MonthlyReceivablesGroupItem[];
  withInvoice: MonthlyReceivablesGroupItem[];
  pendingInvoice: MonthlyReceivablesGroupItem[];
  noInvoice: MonthlyReceivablesGroupItem[];
  totals: MonthlyReceivablesCategorizedTotals;
}

export interface MonthlyReceivablesBreakdownResponse {
  month: string;
  monthLabel: string;
  horizon?: string;
  trendItem?: GarageTrendItem;
  summary: MonthlyReceivablesSummary;
  insuranceCompanies: MonthlyReceivablesGroupItem[];
  customerPartners: MonthlyReceivablesGroupItem[];
  allGroups: MonthlyReceivablesGroupItem[];
  categorized?: {
    insurance: MonthlyReceivablesGroupCategorized;
    enterprise: MonthlyReceivablesGroupCategorized;
    individual: MonthlyReceivablesGroupCategorized;
  };
}
