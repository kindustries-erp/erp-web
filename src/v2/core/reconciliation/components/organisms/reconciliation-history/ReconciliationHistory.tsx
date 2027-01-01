import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  V2Button,
  V2ConfirmModal,
  V2InfoHint,
  V2StandardTable,
  V2Text,
} from "@/v2/shared/components";
import "../../../reconciliation.locale";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type {
  ReconciliationBatch,
  ReconciliationRevertResult,
} from "../../../domain/types/reconciliation.types";
import { buildHistoryActions } from "./ReconciliationHistory.actions";
import { buildHistoryColumns } from "./ReconciliationHistory.columns";
import type { ReconciliationHistoryProps } from "./ReconciliationHistory.type";

/** Lịch sử các lô: tải lại file, file kết quả, bỏ lô chờ, hoàn tác lô upload đã áp (xem trước rồi xác nhận). */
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
  const skipped = target?.result.skipped ?? [];
  const revertable = target?.result.revertable.length ?? 0;

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        <V2Text variant="body-sm" color="muted">
          {k("history.statusHintTitle")}
        </V2Text>
        <V2InfoHint
          content={k("history.statusHint")}
          ariaLabel={k("history.statusHintTitle")}
          title={k("history.statusHintTitle")}
        />
      </div>
      <V2StandardTable
        tableId="reconciliation-history"
        columns={columns}
        items={props.data?.items ?? []}
        loading={props.loading}
        getRowKey={(row) => row.id}
        emptyLabel={k("history.empty")}
        rowActions={(row) =>
          buildHistoryActions(row, props, k, {
            discard: setDiscardTarget,
            revert: (b) => void askRevert(b),
          })
        }
      />
      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <V2Button
            variant="outline"
            size="sm"
            aria-label={k("history.previous")}
            disabled={page <= 1}
            onClick={() => props.onPageChange(page - 1)}
          >
            <ChevronLeft aria-hidden className="h-4 w-4" />
          </V2Button>
          <V2Text color="muted">
            {page}/{totalPages}
          </V2Text>
          <V2Button
            variant="outline"
            size="sm"
            aria-label={k("history.next")}
            disabled={page >= totalPages}
            onClick={() => props.onPageChange(page + 1)}
          >
            <ChevronRight aria-hidden className="h-4 w-4" />
          </V2Button>
        </div>
      )}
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
