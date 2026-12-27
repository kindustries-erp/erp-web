import * as React from "react";
import type { DebtExcessKind } from "@/v2/core/debts";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { useDebtExcessCasesQuery } from "../../api";
import { buildDebtExcessColumns } from "./debtExcessDrawer.columns";

export const DEBT_EXCESS_PAGE_SIZE = 50;

/** Query đầu tiên của bảng (story nạp cache theo khóa này). API mặc định sắp số vượt giảm dần. */
export const debtExcessInitialQuery = (): V2TableQuery => ({
  page: 1,
  pageSize: DEBT_EXCESS_PAGE_SIZE,
  sorts: [],
  columnFilters: {},
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
});

/** Trạng thái drawer phiếu thu/chi vượt: query của bảng và dữ liệu. */
export function useDebtExcessDrawer(kind: DebtExcessKind) {
  const { t } = useV2Translation();
  const [query, setQuery] = React.useState<V2TableQuery>(
    debtExcessInitialQuery,
  );
  const result = useDebtExcessCasesQuery(kind, query);
  const columns = React.useMemo(
    () => buildDebtExcessColumns(t, kind),
    [kind, t],
  );
  return {
    t,
    columns,
    setQuery,
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    summary: result.data?.summary,
    loading: result.isFetching,
    isError: result.isError,
  };
}
