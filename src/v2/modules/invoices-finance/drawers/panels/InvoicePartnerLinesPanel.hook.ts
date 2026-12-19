import * as React from "react";
import {
  buildInvoicePartnerItemColumns,
  buildInvoicePartnerLineColumns,
  type InvoiceSummariesDto,
} from "@/v2/core/invoices";
import {
  createInitialQuery,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import {
  applyV2ColumnSummaries,
  getV2SummaryKeys,
} from "@/v2/shared/components/templates/v2-module-page";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { InvoicePartnerScope } from "../../api/invoiceDrawerApi";
import {
  createPartnerItemFetchOptions,
  createPartnerLineFetchOptions,
} from "../../api/queries/useInvoiceColumnOptions";
import {
  usePartnerItemsQuery,
  usePartnerLinesQuery,
} from "../../api/queries/useInvoiceDrawerQueries";
import { openInvoiceDocument } from "./openInvoiceDocument";

export const PARTNER_LINES_PAGE_SIZE = 50;

export const partnerLinesInitialQuery = (): V2TableQuery =>
  createInitialQuery({ pageSize: PARTNER_LINES_PAGE_SIZE });

interface ServerPage<T> {
  data?: { items: T[]; total: number; summaries?: InvoiceSummariesDto };
  isFetching: boolean;
  error: unknown;
  refetch: () => unknown;
}

/** Phần chung của hai bảng: cột kèm tổng từ server, dòng, trạng thái tải. */
const useServerTable = <T>(
  baseColumns: V2Column<T>[],
  result: ServerPage<T>,
) => {
  const summaries = result.data?.summaries;
  return {
    columns: React.useMemo(
      () => applyV2ColumnSummaries(baseColumns, summaries),
      [baseColumns, summaries],
    ),
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    loading: result.isFetching,
    error: result.error,
    refetch: () => void result.refetch(),
  };
};

/** Bảng "Theo dòng"; query do panel giữ để đổi chế độ không mất bộ lọc và để xuất Excel dùng chung. */
export function useInvoicePartnerLines(
  scope: InvoicePartnerScope,
  query: V2TableQuery,
) {
  const { t } = useV2Translation();
  const baseColumns = React.useMemo(
    () => buildInvoicePartnerLineColumns(t, openInvoiceDocument),
    [t],
  );
  const result = usePartnerLinesQuery(scope, {
    ...query,
    summaryKeys: getV2SummaryKeys(baseColumns),
  });
  return {
    ...useServerTable(baseColumns, result),
    notes: result.data?.notes,
    fetchOptions: React.useMemo(
      () => createPartnerLineFetchOptions(scope),
      [scope],
    ),
  };
}

/** Bảng "Theo mặt hàng". */
export function useInvoicePartnerItems(
  scope: InvoicePartnerScope,
  query: V2TableQuery,
) {
  const { t } = useV2Translation();
  const baseColumns = React.useMemo(
    () => buildInvoicePartnerItemColumns(t),
    [t],
  );
  const result = usePartnerItemsQuery(scope, {
    ...query,
    summaryKeys: getV2SummaryKeys(baseColumns),
  });
  return {
    ...useServerTable(baseColumns, result),
    fetchOptions: React.useMemo(
      () => createPartnerItemFetchOptions(scope),
      [scope],
    ),
  };
}
