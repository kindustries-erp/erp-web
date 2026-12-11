import * as React from "react";
import type { DebtGroupBy, DebtHorizon } from "@/v2/core/debts";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { useDebtHorizonCasesQuery } from "../../api";
import { buildDebtHorizonColumns } from "./debtHorizonDrawer.columns";

export const DEBT_HORIZON_PAGE_SIZE = 50;

/** Query đầu tiên của bảng phiếu theo mốc (story nạp cache theo khóa này). */
export const debtHorizonInitialQuery = (): V2TableQuery => ({
  page: 1,
  pageSize: DEBT_HORIZON_PAGE_SIZE,
  sorts: [],
  columnFilters: {},
  columnSearch: {},
  columnOperators: {},
  dateRanges: {},
});

/** Trạng thái drawer phiếu theo mốc: query của bảng (về trang 1 khi đổi mốc) và dữ liệu. */
export function useDebtHorizonDrawer(
  horizon: DebtHorizon | null,
  groupBy: DebtGroupBy,
) {
  const { t } = useV2Translation();
  const [query, setQuery] = React.useState<V2TableQuery>(
    debtHorizonInitialQuery,
  );
  React.useEffect(() => setQuery(debtHorizonInitialQuery()), [horizon]);
  const result = useDebtHorizonCasesQuery(horizon, query, groupBy);
  const columns = React.useMemo(() => buildDebtHorizonColumns(t), [t]);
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
