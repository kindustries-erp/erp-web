import axiosInstance from "@/core/api/axiosInstance";

export interface GarageOpexItem {
  id: string;
  periodYear: number;
  periodMonth: number;
  period: string; // "MM/YYYY"
  categoryKey: string;
  categoryName: string;
  amount: number;
  ojAmount?: number;
  note?: string | null;
  recurrenceType?: string | null;
  recurrenceUntilYear?: number | null;
  recurrenceUntilMonth?: number | null;
  recurrenceAnchorId?: string | null;
  /** Có giá trị khi khoản chi được ghi nhận từ phiếu chi garage (chỉ đọc). */
  sourceCashflowVoucherId?: string | null;
  createdBy?: string | null;
  isAutoCalculated?: boolean;
  isReadOnly?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGarageOpexDto {
  periodYear: number;
  periodMonth: number;
  categoryKey: string;
  categoryName: string;
  amount: number;
  ojAmount?: number;
  note?: string;
  recurrenceType?: string;
  recurrenceUntilYear?: number;
  recurrenceUntilMonth?: number;
  recurrenceAnchorId?: string;
}

export interface UpdateGarageOpexDto {
  periodYear?: number;
  periodMonth?: number;
  categoryKey?: string;
  categoryName?: string;
  amount?: number;
  ojAmount?: number;
  note?: string;
  recurrenceType?: string;
  recurrenceUntilYear?: number;
  recurrenceUntilMonth?: number;
  recurrenceAnchorId?: string;
}

export interface ApplyRecurringOpexDto {
  applyScope: "this" | "this_and_future";
  amount: number;
  ojAmount?: number;
  categoryKey?: string;
  categoryName?: string;
  note?: string;
  recurrenceType?: string;
  untilYear?: number;
  untilMonth?: number;
}

export interface ApplyRecurringOpexResponse {
  updated: number;
  created: number;
  total: number;
  item: GarageOpexItem;
}

export interface GarageOpexListResponse {
  data: GarageOpexItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GarageColumnOptionsResponse {
  data: string[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GaragePnlItem {
  id?: string;
  categoryKey: string;
  categoryName: string;
  amount: number;
  ojAmount?: number;
  note?: string | null;
  isFromDb?: boolean;
  autoAmount?: number;
  isAutoCalculated?: boolean;
  isReadOnly?: boolean;
}

/** Một tháng của chart "Báo cáo lợi nhuận" và "Tỷ trọng chỉ số trên 100% doanh thu". */
export interface GaragePnlTrendPoint {
  year: number;
  month: number;
  label: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  /** Lợi nhuận gộp / doanh thu (0..1), null khi không có doanh thu. */
  grossMarginRatio: number | null;
  ratios: {
    cogs: number;
    nhanSu: number;
    matBang: number;
    vatTu: number;
    baoTri: number;
    khauHao: number;
    khac: number;
  };
}

export interface GaragePnlReportResponse {
  period: { year: number; month: number };
  periodStr: string;
  caseCount: number;
  revenue: number;
  cogs: number;
  cogsDirect?: number;
  /** HH chung KGara đã nằm trong giá vốn, tách ra để hiện thành dòng riêng. */
  cogsGeneralCommission?: number;
  cogsAdjustment?: {
    total: number;
    ojTotal?: number;
    items: GaragePnlItem[];
  };
  grossProfit: number;
  grossMarginRate: number;
  kyGui?: {
    caseCount: number;
    revenue: number;
    cogs: number;
    grossProfit: number;
    grossProfitRatio: number;
  };
  suaChuaChung?: {
    caseCount: number;
    revenue: number;
    cogs: number;
    grossProfit: number;
  };
  sellingExpenses?: {
    total: number;
    ojTotal?: number;
    items: GaragePnlItem[];
  };
  opex: {
    total: number;
    ojTotal?: number;
    items: GaragePnlItem[];
  };
  financialExpenses?: {
    total: number;
    ojTotal?: number;
    items: GaragePnlItem[];
  };
  netProfit?: number;
  netProfitBeforeCommission: number;
  serviceCommission?: {
    total: number;
    ojTotal?: number;
    dvCommission?: number;
    items: GaragePnlItem[];
  };
  commission: {
    total: number;
    ojTotal?: number;
    auto: {
      kyGuiGrossProfit: number;
      totalGrossProfit: number;
      kyGuiProfitRate: number;
      saleCommissionRate: number;
      saleCommission: number;
      dvCommissionRate: number;
      dvCommission: number;
      totalAuto: number;
    };
    manual?: {
      total: number;
      ojTotal?: number;
      items: GaragePnlItem[];
    };
    items: GaragePnlItem[];
  };
  netProfitAfterCommission: number;
  netMarginRate: number;
  oj?: {
    caseCount: number;
    revenue: number;
    revenueRatio: number;
    cogs: number;
    cogsDirect: number;
    cogsGeneralCommission?: number;
    cogsAdjustmentTotal: number;
    grossProfit: number;
    grossMarginRate: number;
    sellingExpensesTotal?: number;
    opexTotal: number;
    financialExpensesTotal?: number;
    netProfit?: number;
    netProfitBeforeCommission: number;
    serviceCommissionTotal?: number;
    commissionTotal: number;
    commissionAuto?: {
      kyGuiProfitRate: number;
      saleCommission: number;
      dvCommission: number;
      totalAuto: number;
    };
    netProfitAfterCommission: number;
    netMarginRate: number;
  };
}

const BASE = "/api/v1/greenway/dashboard";

export const garageOpexApi = {
  getList: async (params?: {
    year?: number;
    month?: number;
    date_from?: string;
    date_to?: string;
    page?: number;
    pageSize?: number;
    cost_group?: string;
    sorts?: string[];
    column_filters?: string;
    column_search?: string;
  }): Promise<GarageOpexListResponse> => {
    const { data } = await axiosInstance.get<GarageOpexListResponse>(
      `${BASE}/opex`,
      { params },
    );
    return data;
  },

  getColumnOptions: async (params: {
    column: string;
    search?: string;
    page?: number;
    pageSize?: number;
    filtersStr?: string;
  }): Promise<GarageColumnOptionsResponse> => {
    const { data } = await axiosInstance.get<GarageColumnOptionsResponse>(
      `${BASE}/opex/column-options`,
      { params },
    );
    return data;
  },

  getById: async (id: string): Promise<GarageOpexItem> => {
    const { data } = await axiosInstance.get<GarageOpexItem>(
      `${BASE}/opex/${id}`,
    );
    return data;
  },

  create: async (dto: CreateGarageOpexDto): Promise<GarageOpexItem> => {
    const { data } = await axiosInstance.post<GarageOpexItem>(
      `${BASE}/opex`,
      dto,
    );
    return data;
  },

  update: async (
    id: string,
    dto: UpdateGarageOpexDto,
  ): Promise<GarageOpexItem> => {
    const { data } = await axiosInstance.put<GarageOpexItem>(
      `${BASE}/opex/${id}`,
      dto,
    );
    return data;
  },

  applyRecurring: async (
    id: string,
    dto: ApplyRecurringOpexDto,
  ): Promise<ApplyRecurringOpexResponse> => {
    const { data } = await axiosInstance.post<ApplyRecurringOpexResponse>(
      `${BASE}/opex/${id}/apply-recurring`,
      dto,
    );
    return data;
  },

  delete: async (id: string): Promise<{ success: boolean; id: string }> => {
    const { data } = await axiosInstance.delete<{
      success: boolean;
      id: string;
    }>(`${BASE}/opex/${id}`);
    return data;
  },

  getPnlReport: async (params?: {
    year?: number;
    month?: number;
  }): Promise<GaragePnlReportResponse> => {
    const { data } = await axiosInstance.get<GaragePnlReportResponse>(
      `${BASE}/pnl-report`,
      { params },
    );
    return data;
  },

  getPnlTrend: async (params: {
    year: number;
    month: number;
    count?: number;
  }): Promise<GaragePnlTrendPoint[]> => {
    const { data } = await axiosInstance.get<GaragePnlTrendPoint[]>(
      `${BASE}/pnl-trend`,
      { params },
    );
    return data;
  },

  exportPnlExcel: async (params?: {
    year?: number;
    month?: number;
  }): Promise<Blob> => {
    const { data } = await axiosInstance.get(`${BASE}/pnl-report/export`, {
      params,
      responseType: "blob",
    });
    return data;
  },
};
