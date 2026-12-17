import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { InvoiceBranchRef } from "@/v2/core/invoices";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import { invoicesFinanceApi } from "../financeInvoiceV2Api";
import { isInvoiceSampleMode } from "../sampleMode";

const SAMPLE_BRANCHES: InvoiceBranchRef[] = [
  { id: "hn", code: "HN", name: "Chi nhánh Hà Nội" },
  { id: "hcm", code: "HCM", name: "Chi nhánh TP.HCM" },
  { id: "dn", code: "DN", name: "Chi nhánh Đà Nẵng" },
];

export const INVOICE_BRANCHES_QUERY_KEY = [
  "invoices-finance",
  "branches",
] as const;

/** Tải danh sách chi nhánh thật từ `/api/v2/branches` (hoặc dữ liệu mẫu ở sampleMode) */
export function useInvoiceBranchesQuery() {
  const sampleMode = isInvoiceSampleMode();
  const query = useQuery<InvoiceBranchRef[]>({
    queryKey: [...INVOICE_BRANCHES_QUERY_KEY, sampleMode],
    queryFn: () =>
      sampleMode
        ? Promise.resolve(SAMPLE_BRANCHES)
        : invoicesFinanceApi.listBranches(),
    staleTime: 5 * 60_000,
  });

  const branches = query.data ?? [];

  const branchOptions = React.useMemo<V2FilterOption[]>(
    () =>
      branches.map((branch) => ({
        value: branch.id,
        label: branch.name || branch.code,
      })),
    [branches],
  );

  const branchMap = React.useMemo(
    () => new Map(branches.map((branch) => [branch.id, branch])),
    [branches],
  );

  return {
    branches,
    branchOptions,
    branchMap,
    isLoading: query.isLoading,
  };
}
