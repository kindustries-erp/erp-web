import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  V2AlertBanner,
  V2Combobox,
  V2StandardDrawer,
  V2StandardTable,
  V2Text,
} from "@/v2/shared/components";
import "../../../reconciliation.locale";
import {
  filterCompareRows,
  RECONCILIATION_COMPARE_TABS,
  type ReconciliationCompareTab,
} from "../../../domain/rules/reconciliationCompare.rule";
import { batchTime } from "../../../domain/rules/reconciliationHistory.rule";
import type { ReconciliationBatch } from "../../../domain/types/reconciliation.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { buildCompareColumns } from "./ReconciliationCompareDrawer.columns";
import type { ReconciliationCompareDrawerProps } from "./ReconciliationCompareDrawer.type";

const serverMessage = (error: unknown) => {
  const message = (error as { response?: { data?: { message?: unknown } } })
    ?.response?.data?.message;
  return typeof message === "string" ? message : null;
};

/** So số liệu sau hai lần ghi, cộng dồn các lần ở giữa. Mặc định chỉ hiện dòng khác nhau. */
export const ReconciliationCompareDrawer: React.FC<
  ReconciliationCompareDrawerProps
> = ({ port, pair, batches, onPairChange, onClose }) => {
  const k = useReconciliationText();
  const [tab, setTab] = React.useState<ReconciliationCompareTab>("DIFF");
  const comparison = useQuery({
    queryKey: [...port.queryKey, "compare", pair?.toId, pair?.fromId],
    queryFn: () => port.compare!(pair!.toId, pair!.fromId),
    enabled: Boolean(pair && port.compare),
    retry: false,
  });
  const { data } = comparison;
  const rows = data?.rows ?? [];
  const columns = React.useMemo(
    () => (data ? buildCompareColumns(k, data) : []),
    [k, data],
  );
  const fromId = data?.from.id ?? pair?.fromId ?? null;
  const toId = data?.to.id ?? pair?.toId ?? null;

  const picker = (side: "from" | "to") => {
    const current = data?.[side];
    const known: ReconciliationBatch[] =
      current && !batches.some((b) => b.id === current.id)
        ? [...batches, current]
        : batches;
    const other = side === "from" ? toId : fromId;
    return (
      <div className="flex min-w-0 items-center gap-2">
        <V2Text as="span" color="muted" className="shrink-0">
          {k(`compare.${side}Batch`)}
        </V2Text>
        <V2Combobox
          className="w-64"
          searchable={false}
          aria-label={k(`compare.${side}Batch`)}
          value={side === "from" ? fromId : toId}
          options={known.map((b) => ({
            value: b.id,
            label: [batchTime(b), b.actorName].filter(Boolean).join(" · "),
            disabled: b.id === other,
          }))}
          onValueChange={(id) => {
            if (!id || !other) return;
            onPairChange(
              side === "from"
                ? { fromId: id, toId: other }
                : { fromId: other, toId: id },
            );
          }}
        />
      </div>
    );
  };

  return (
    <V2StandardDrawer
      open={Boolean(pair)}
      onClose={onClose}
      mode="view"
      layout="1-column"
      size="xl"
      title={k("compare.title")}
      subtitle={k("compare.hint")}
      tabs={RECONCILIATION_COMPARE_TABS.map((key) => ({
        key,
        label: k(`compare.tabs.${key}`),
        badgeCount: filterCompareRows(rows, key).length,
      }))}
      activeTabKey={tab}
      onTabChange={(key) => setTab(key as ReconciliationCompareTab)}
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {picker("from")}
          {picker("to")}
        </div>
        {comparison.isError ? (
          <V2AlertBanner>
            {serverMessage(comparison.error) ?? k("compare.loadError")}
          </V2AlertBanner>
        ) : (
          <V2StandardTable
            tableId="reconciliation-compare"
            mode="client"
            columns={columns}
            items={filterCompareRows(rows, tab)}
            loading={comparison.isLoading}
            getRowKey={(row) => row.key}
            emptyLabel={k("compare.empty")}
            toolbar={{ search: { placeholder: k("detail.search") } }}
          />
        )}
      </div>
    </V2StandardDrawer>
  );
};
ReconciliationCompareDrawer.displayName = "ReconciliationCompareDrawer";
