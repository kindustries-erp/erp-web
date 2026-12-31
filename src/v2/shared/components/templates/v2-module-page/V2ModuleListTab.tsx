import * as React from "react";
import {
  V2StandardTable,
  createInitialQuery,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2TableUrlState } from "@/v2/shared/hooks/useV2TableUrlState";
import {
  applyV2ColumnSummaries,
  getV2SummaryKeys,
} from "./V2ModulePage.helper";
import type { V2ModuleListTab as V2ModuleListTabConfig } from "./V2ModulePage.type";

interface V2ModuleListTabProps<T> {
  tab: V2ModuleListTabConfig<T>;
  onRefresh?: () => void;
}

/** Mount lazy theo tab: nơi duy nhất gọi `useData`, nên tab chưa mở thì chưa tải dữ liệu */
export function V2ModuleListTab<T>({
  tab,
  onRefresh,
}: V2ModuleListTabProps<T>) {
  const { query, initialQuery, setQuery } = useV2TableUrlState({
    base: createInitialQuery(tab.initialQuery),
    prefix: tab.key,
  });
  const summaryKeys = React.useMemo(
    () => getV2SummaryKeys(tab.table.columns),
    [tab.table.columns],
  );
  const queryWithSummaries = React.useMemo(
    () => ({ ...query, summaryKeys }),
    [query, summaryKeys],
  );
  const data = tab.useData(queryWithSummaries);

  const columns = React.useMemo(
    () => applyV2ColumnSummaries(tab.table.columns, data.summaries),
    [tab.table.columns, data.summaries],
  );

  const toolbar = React.useMemo(() => {
    const base = tab.table.toolbar;
    if (!base) return base;
    const own = base.onRefresh ?? data.refetch;
    if (!own) return base;
    if (!onRefresh) return { ...base, onRefresh: own };
    return {
      ...base,
      onRefresh: () => {
        own();
        onRefresh();
      },
    };
  }, [tab.table.toolbar, data.refetch, onRefresh]);

  return (
    <V2StandardTable<T>
      {...tab.table}
      columns={columns}
      toolbar={toolbar}
      toolbarExtra={data.note ?? tab.table.toolbarExtra}
      toolbarNote={data.footnote ?? tab.table.toolbarNote}
      initialQuery={initialQuery}
      onQueryChange={setQuery}
      items={data.items}
      total={data.total}
      loading={data.loading}
    />
  );
}
