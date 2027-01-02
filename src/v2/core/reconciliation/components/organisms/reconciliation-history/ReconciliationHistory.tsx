import * as React from "react";
import { GitCompare } from "lucide-react";
import {
  V2Button,
  V2ConfirmModal,
  V2InfoHint,
  V2StandardTable,
  V2Text,
} from "@/v2/shared/components";
import "../../../reconciliation.locale";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { canCompareBatch } from "../../../domain/rules/reconciliationHistory.rule";
import type {
  ReconciliationBatch,
  ReconciliationRevertResult,
} from "../../../domain/types/reconciliation.types";
import { buildHistoryActions } from "./ReconciliationHistory.actions";
import { buildHistoryColumns } from "./ReconciliationHistory.columns";
import { ReconciliationHistoryPager } from "./ReconciliationHistoryPager";
import type { ReconciliationHistoryProps } from "./ReconciliationHistory.type";

/** Lịch sử các lô: xem lại, so sánh hai lần, tải lại file, file kết quả, bỏ lô chờ, hoàn tác lô upload đã áp (xem trước rồi xác nhận). */
export const ReconciliationHistory: React.FC<ReconciliationHistoryProps> = (
  props,
) => {
  const k = useReconciliationText();
  const withSource = Boolean(props.data?.items.some((row) => row.channel));
  const columns = React.useMemo(
    () => buildHistoryColumns(k, withSource),
    [k, withSource],
  );
  const [target, setTarget] = React.useState<{
    batch: ReconciliationBatch;
    result: ReconciliationRevertResult;
  } | null>(null);
  const [discardTarget, setDiscardTarget] =
    React.useState<ReconciliationBatch | null>(null);
  const page = props.data?.pagination.page ?? 1;
  const totalPages = props.data?.pagination.totalPages ?? 1;

  const askRevert = async (batch: ReconciliationBatch) => {
    const result = await props.onPreviewRevert(batch);
    if (result) setTarget({ batch, result });
  };
  const [picked, setPicked] = React.useState<string[]>([]);
  const pair = (props.data?.items ?? []).filter(
    (row) => picked.includes(row.id) && canCompareBatch(row),
  );

  const skipped = target?.result.skipped ?? [];
  const revertable = target?.result.revertable.length ?? 0;

  return (
    <section className="flex flex-col gap-2">
      <div className="sticky top-0 z-10 flex items-center gap-1 bg-card py-1">
        <V2Text variant="body-sm" color="muted">
          {k("history.statusHintTitle")}
        </V2Text>
        <V2InfoHint
          content={k("history.statusHint")}
          ariaLabel={k("history.statusHintTitle")}
          title={k("history.statusHintTitle")}
        />
        {props.onCompare && (
          <V2Button
            size="sm"
            variant="outline"
            className="ml-auto"
            disabled={pair.length !== 2}
            title={k("compare.pickHint")}
            // Lịch sử xếp mới nhất trước.
            onClick={() => props.onCompare?.(pair[0], pair[1])}
          >
            <GitCompare aria-hidden className="h-4 w-4" />
            {k("compare.pick")}
          </V2Button>
        )}
      </div>
      <V2StandardTable
        tableId="reconciliation-history"
        columns={columns}
        items={props.data?.items ?? []}
        loading={props.loading}
        getRowKey={(row) => row.id}
        emptyLabel={k("history.empty")}
        enableRowSelection={Boolean(props.onCompare)}
        selectedKeys={picked}
        onSelectionChange={setPicked}
        rowActions={(row) =>
          buildHistoryActions(row, props, k, {
            discard: setDiscardTarget,
            revert: (b) => void askRevert(b),
          })
        }
      />
      <ReconciliationHistoryPager
        page={page}
        totalPages={totalPages}
        onPageChange={props.onPageChange}
      />
      <V2ConfirmModal
        open={Boolean(target)}
        variant="danger"
        className="z-[1201]"
        overlayClassName="z-[1200]"
        title={k("revert.title")}
        confirmLabel={k("revert.action")}
        confirmDisabled={!revertable}
        isLoading={props.reverting}
        message={[
          revertable
            ? k("revert.message", { count: revertable })
            : k("revert.nothing"),
          skipped.length
            ? k("revert.skipped", {
                count: skipped.length,
                codes: [...new Set(skipped.map((c) => c.entityCode))].join(
                  ", ",
                ),
              })
            : "",
        ].join(" ")}
        onCancel={() => setTarget(null)}
        onConfirm={async () => {
          if (target && (await props.onRevert(target.batch))) setTarget(null);
        }}
      />
      <V2ConfirmModal
        open={Boolean(discardTarget)}
        variant="danger"
        className="z-[1201]"
        overlayClassName="z-[1200]"
        title={k("history.discardTitle")}
        confirmLabel={k("history.discard")}
        isLoading={props.discarding}
        message={k("history.discardMessage")}
        onCancel={() => setDiscardTarget(null)}
        onConfirm={async () => {
          if (discardTarget && (await props.onDiscard?.(discardTarget)))
            setDiscardTarget(null);
        }}
      />
    </section>
  );
};
ReconciliationHistory.displayName = "ReconciliationHistory";
