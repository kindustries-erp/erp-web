import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { CashflowPartnerFlowQuery } from "@/v2/core/cashflow-vouchers";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import {
  cashflowOverviewApi,
  type CashflowPartnerVouchersFilter,
} from "../cashflowOverviewApi";
import { cashflowManagementKeys } from "./cashflowManagementKeys";

/** Số liệu tab Tổng quan; đổi kỳ vẫn giữ số cũ tới khi có số mới. */
export const useCashflowOverviewQuery = (range: V2PeriodRange) =>
  useQuery({
    queryKey: cashflowManagementKeys.overview(range),
    queryFn: () => cashflowOverviewApi.overview(range),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

export const useCashflowPartnersQuery = (
  range: V2PeriodRange,
  query: CashflowPartnerFlowQuery,
) =>
  useQuery({
    queryKey: cashflowManagementKeys.partners(range, query),
    queryFn: () => cashflowOverviewApi.partners(range, query),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

/** `range` trống khi drawer đóng: không gọi API. */
export const useCashflowPartnerDetailQuery = (
  partnerKey: string,
  range: V2PeriodRange | null,
) =>
  useQuery({
    queryKey: cashflowManagementKeys.partnerDetail(partnerKey, range),
    queryFn: () =>
      cashflowOverviewApi.partnerDetail(partnerKey, range as V2PeriodRange),
    enabled: range !== null,
    staleTime: 60_000,
  });

export const useCashflowPartnerVouchersQuery = (
  query: V2TableQuery,
  filter: CashflowPartnerVouchersFilter,
) =>
  useQuery({
    queryKey: cashflowManagementKeys.partnerVouchers(query, filter),
    queryFn: () => cashflowOverviewApi.partnerVouchers(query, filter),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
