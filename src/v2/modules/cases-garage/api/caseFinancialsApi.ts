import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { TraceabilityGraphData } from "@/v2/shared/components/organisms/v2-document-traceability";
import type {
  GarageCaseFinancialSummary,
  GarageCaseGrossProfit,
  GarageCaseLinkedInvoiceListResponse,
  GarageCaseSettlementListResponse,
} from "@/v2/core/cases-garage";

import { branchHeaders } from "./garageRequest";

const BASE = "/api/v2/cases-garage";

const getCaseResource = async <T>(
  id: string,
  resource: string,
  branchId?: string,
): Promise<T> => {
  const { data } = await v2HttpClient.get<T>(
    `${BASE}/${id}/${resource}`,
    branchHeaders(branchId),
  );
  return data;
};

/** Tài chính và chứng từ liên kết của một vụ việc (chỉ đọc). */
export const caseFinancialsApi = {
  summary: (id: string, branchId?: string) =>
    getCaseResource<GarageCaseFinancialSummary>(
      id,
      "financial-summary",
      branchId,
    ),

  settlements: (id: string, branchId?: string) =>
    getCaseResource<GarageCaseSettlementListResponse>(
      id,
      "settlements",
      branchId,
    ),

  grossProfit: (id: string, branchId?: string) =>
    getCaseResource<GarageCaseGrossProfit>(id, "gross-profit", branchId),

  linkedInvoices: (id: string, branchId?: string) =>
    getCaseResource<GarageCaseLinkedInvoiceListResponse>(
      id,
      "linked-invoices",
      branchId,
    ),

  traceabilityGraph: (id: string, branchId?: string) =>
    getCaseResource<TraceabilityGraphData>(id, "traceability-graph", branchId),
};
