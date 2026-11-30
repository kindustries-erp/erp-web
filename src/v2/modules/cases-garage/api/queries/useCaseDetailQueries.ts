import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { CaseListParams } from "../../domain/caseQuery.type";
import { casesApi } from "../casesApi";
import { caseFinancialsApi } from "../caseFinancialsApi";
import { casesKeys } from "./casesKeys";

const STALE_TIME = 30_000;

/** Một lần tải theo phiếu; `enabled = false` để chỉ tải khi tab cần tới. */
function useCaseResource<T>(
  id: string,
  resource: string,
  queryFn: () => Promise<T>,
  enabled: boolean,
) {
  return useQuery({
    queryKey: casesKeys.detailResource(id, resource),
    queryFn,
    enabled: enabled && Boolean(id),
    staleTime: STALE_TIME,
  });
}

export const useCaseDetailQuery = (id: string) =>
  useCaseResource(id, "record", () => casesApi.detail(id), true);

export const useCaseFinancialSummaryQuery = (id: string, enabled = true) =>
  useCaseResource(
    id,
    "financial-summary",
    () => caseFinancialsApi.summary(id),
    enabled,
  );

export const useCaseSettlementsQuery = (id: string, enabled = true) =>
  useCaseResource(
    id,
    "settlements",
    () => caseFinancialsApi.settlements(id),
    enabled,
  );

export const useCaseLinkedInvoicesQuery = (id: string, enabled = true) =>
  useCaseResource(
    id,
    "linked-invoices",
    () => caseFinancialsApi.linkedInvoices(id),
    enabled,
  );

export const useCaseGrossProfitQuery = (id: string, enabled = true) =>
  useCaseResource(
    id,
    "gross-profit",
    () => caseFinancialsApi.grossProfit(id),
    enabled,
  );

export const useCaseTraceabilityQuery = (id: string, enabled = true) =>
  useCaseResource(
    id,
    "traceability-graph",
    () => caseFinancialsApi.traceabilityGraph(id),
    enabled,
  );

/**
 * `keepPrevious` giữ trang cũ khi lật trang, lọc. Chỉ bật ở nơi được dựng lại khi đổi phiếu,
 * nếu không sẽ thoáng hiện dữ liệu khách của phiếu trước.
 */
export const useCaseCustomerCasesQuery = (
  id: string,
  params: CaseListParams,
  { keepPrevious = false }: { keepPrevious?: boolean } = {},
) =>
  useQuery({
    queryKey: casesKeys.detailResource(
      id,
      `customer-cases:${JSON.stringify(params)}`,
    ),
    queryFn: () => casesApi.customerCases(id, params),
    enabled: Boolean(id),
    staleTime: STALE_TIME,
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  });
