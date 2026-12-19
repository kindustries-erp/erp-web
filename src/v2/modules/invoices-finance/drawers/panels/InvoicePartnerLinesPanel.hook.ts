import * as React from "react";
import {
  buildInvoicePartnerLineColumns,
  type InvoiceRow,
} from "@/v2/core/invoices";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import {
  applyV2ColumnSummaries,
  getV2SummaryKeys,
} from "@/v2/shared/components/templates/v2-module-page";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { createPartnerLineFetchOptions } from "../../api/queries/useInvoiceColumnOptions";
import { usePartnerLinesQuery } from "../../api/queries/useInvoiceDrawerQueries";
import { openInvoiceDocument } from "./openInvoiceDocument";

export const PARTNER_LINES_PAGE_SIZE = 50;

export const partnerLinesInitialQuery = (): V2TableQuery =>
  createInitialQuery({ pageSize: PARTNER_LINES_PAGE_SIZE });

/** Query của bảng, dữ liệu, cột kèm tổng từ server và gợi ý bộ lọc theo đối tác. */
export function useInvoicePartnerLines({
  taxCode,
  direction,
}: Pick<InvoiceRow, "taxCode" | "direction">) {
  const { t } = useV2Translation();
  const [query, setQuery] = React.useState(partnerLinesInitialQuery);
  const scope = React.useMemo(
    () => ({ taxCode, direction }),
    [taxCode, direction],
  );
  const baseColumns = React.useMemo(
    () => buildInvoicePartnerLineColumns(t, openInvoiceDocument),
    [t],
  );
  const result = usePartnerLinesQuery(scope, {
    ...query,
    summaryKeys: getV2SummaryKeys(baseColumns),
  });
  const summaries = result.data?.summaries;
  return {
    t,
    setQuery,
    columns: React.useMemo(
      () => applyV2ColumnSummaries(baseColumns, summaries),
      [baseColumns, summaries],
    ),
    fetchOptions: React.useMemo(
      () => createPartnerLineFetchOptions(scope),
      [scope],
    ),
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    notes: result.data?.notes,
    loading: result.isFetching,
    error: result.error,
    refetch: () => void result.refetch(),
  };
}
