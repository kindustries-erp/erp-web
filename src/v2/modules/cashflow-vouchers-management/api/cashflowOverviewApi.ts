import type {
  CashflowOverviewData,
  CashflowPartnerFlowDetail,
  CashflowPartnerFlowPage,
  CashflowPartnerFlowQuery,
} from "@/v2/core/cashflow-vouchers";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  toV2PeriodParams,
  type V2PeriodRange,
} from "@/v2/shared/utils/v2Period";
import {
  CASHFLOW_MANAGEMENT_BASE,
  toCashflowManagementListParams,
} from "./cashflowManagementApi";
import type { CashflowManagementListResultDto } from "./dtos/cashflowManagement.dto";

/** Giao dịch của một đối tượng trong khoảng ngày, gồm mọi nguồn tiền được xem. */
export interface CashflowPartnerVouchersFilter {
  partnerKey: string;
  from: string;
  to: string;
}

/** Bỏ trống `sortBy` thì API xếp theo tổng thu và chi. */
export const toPartnerFlowParams = (
  range: V2PeriodRange,
  query: CashflowPartnerFlowQuery,
) => ({
  ...toV2PeriodParams(range),
  search: query.search.trim() || undefined,
  flow: query.flow === "ALL" ? undefined : query.flow,
  sortBy: query.sort === "size" ? undefined : query.sort,
  sortDir: "DESC",
  page: query.page,
  pageSize: query.pageSize,
});

/** Tab Tổng quan và Theo đối tượng của trang dòng tiền (chỉ đọc). */
export const cashflowOverviewApi = {
  overview: async (range: V2PeriodRange) =>
    (
      await v2HttpClient.get<CashflowOverviewData>(
        `${CASHFLOW_MANAGEMENT_BASE}/overview`,
        { params: toV2PeriodParams(range) },
      )
    ).data,
  partners: async (range: V2PeriodRange, query: CashflowPartnerFlowQuery) =>
    (
      await v2HttpClient.get<CashflowPartnerFlowPage>(
        `${CASHFLOW_MANAGEMENT_BASE}/partners`,
        { params: toPartnerFlowParams(range, query) },
      )
    ).data,
  partnerDetail: async (partnerKey: string, range: V2PeriodRange) =>
    (
      await v2HttpClient.get<CashflowPartnerFlowDetail>(
        `${CASHFLOW_MANAGEMENT_BASE}/partners/detail`,
        { params: { partnerKey, date_from: range.from, date_to: range.to } },
      )
    ).data,
  partnerVouchers: async (
    query: V2TableQuery,
    filter: CashflowPartnerVouchersFilter,
  ) => {
    const { data } = await v2HttpClient.get<CashflowManagementListResultDto>(
      CASHFLOW_MANAGEMENT_BASE,
      {
        params: {
          ...toCashflowManagementListParams(query, {}),
          partnerKey: filter.partnerKey,
          date_from: filter.from,
          date_to: filter.to,
        },
      },
    );
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summaries: data.summaries,
    };
  },
};
