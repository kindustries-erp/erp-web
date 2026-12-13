import * as React from "react";
import { ChevronLeft, ChevronRight, Download, Undo2 } from "lucide-react";
import {
  V2Button,
  V2ConfirmModal,
  V2StandardTable,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../reconciliation.locale";
import type {
  ReconciliationBatch,
  ReconciliationRevertResult,
} from "../../../domain/types/reconciliation.types";
import { buildHistoryColumns } from "./ReconciliationHistory.columns";
import type { ReconciliationHistoryProps } from "./ReconciliationHistory.type";

/** Lịch sử các lô: tải lại file, hoàn tác lô upload đã áp (xem trước rồi xác nhận). */
export const ReconciliationHistory: React.FC<ReconciliationHistoryProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.reconciliation.${key}`, v);
  const columns = React.useMemo(() => buildHistoryColumns(t), [t]);
  const [target, setTarget] = React.useState<{
    batch: ReconciliationBatch;
    result: ReconciliationRevertResult;
  } | null>(null);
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
      <V2StandardTable
        tableId="reconciliation-history"
        columns={columns}
        items={props.data?.items ?? []}
        loading={props.loading}
        getRowKey={(row) => row.id}
        emptyLabel={k("history.empty")}
        rowActions={(row) => [
          {
            items: [
              {
                label: k("history.download"),
                icon: <Download aria-hidden className="h-4 w-4" />,
                onClick: () => props.onDownload(row),
                disabled: !row.fileName,
              },
              ...(props.canRevert &&
              row.kind === "UPLOAD" &&
              row.status === "APPLIED"
                ? [
                    {
                      label: k("history.revert"),
                      icon: <Undo2 aria-hidden className="h-4 w-4" />,
                      onClick: () => void askRevert(row),
                      variant: "danger" as const,
                    },
                  ]
                : []),
            ],
          },
        ]}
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
    </section>
  );
};
ReconciliationHistory.displayName = "ReconciliationHistory";
