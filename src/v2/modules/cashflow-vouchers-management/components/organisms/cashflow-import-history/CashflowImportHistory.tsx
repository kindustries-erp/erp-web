import * as React from "react";
import { Undo2 } from "lucide-react";
import {
  V2AlertBanner,
  V2Button,
  V2ConfirmModal,
  V2StandardTable,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { CashflowImportBatch } from "../../../api/dtos/cashflowImport.dto";
import { NO_PREFERENCES, NO_VIEW_PRESETS } from "../../../utils/noTableStorage";
import {
  buildCashflowImportHistoryColumns,
  type ImportBatchFile,
} from "./cashflowImportHistory.columns";

export const IMPORT_HISTORY_PAGE_SIZE = 20;

export interface CashflowImportHistoryProps {
  batches: CashflowImportBatch[];
  total: number;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  canRollback: boolean;
  rolling: boolean;
  onQueryChange: (query: Pick<V2TableQuery, "page" | "pageSize">) => void;
  onOpenFile: (batch: CashflowImportBatch, file: ImportBatchFile) => void;
  onRollback: (batch: CashflowImportBatch) => void;
}

const I = "v2.cashflowManagement.import";

/** Bảng các lần import của tài khoản đang chọn: ai, khi nào, bao nhiêu dòng, tệp gốc, hoàn tác (có xác nhận). */
export const CashflowImportHistory: React.FC<CashflowImportHistoryProps> = ({
  batches,
  total,
  loading,
  error,
  onRetry,
  canRollback,
  rolling,
  onQueryChange,
  onOpenFile,
  onRollback,
}) => {
  const { t } = useV2Translation();
  const [confirming, setConfirming] =
    React.useState<CashflowImportBatch | null>(null);
  const columns = buildCashflowImportHistoryColumns(t, onOpenFile);

  return (
    <div data-testid="import-history" className="flex flex-col gap-2">
      {error && (
        <div className="flex flex-wrap items-center gap-2">
          <V2AlertBanner className="flex-1">
            {t(`${I}.history.error`)}
          </V2AlertBanner>
          <V2Button variant="outline" size="sm" onClick={onRetry}>
            {t(`${I}.history.retry`)}
          </V2Button>
        </div>
      )}
      <V2StandardTable<CashflowImportBatch>
        tableId="cashflow-import-history"
        mode="server"
        columns={columns}
        items={batches}
        total={total}
        loading={loading}
        getRowKey={(b) => b.id}
        emptyLabel={t(error ? `${I}.history.error` : `${I}.never`)}
        initialQuery={{ pageSize: IMPORT_HISTORY_PAGE_SIZE }}
        onQueryChange={onQueryChange}
        // Lô đã hoàn tác, hoặc lô chỉ cập nhật dòng cũ, thì không còn gì để hoàn tác.
        rowActions={(b) =>
          canRollback && !b.rolledBackAt && b.createdCount > 0
            ? [
                {
                  items: [
                    {
                      label: t(`${I}.rollback`),
                      icon: <Undo2 className="h-4 w-4" />,
                      variant: "danger",
                      disabled: rolling,
                      onClick: () => setConfirming(b),
                    },
                  ],
                },
              ]
            : []
        }
        enableColumnVisibility={false}
        preferencesStorage={NO_PREFERENCES}
        viewPresetStorage={NO_VIEW_PRESETS}
        hideToolbar
      />
      <V2ConfirmModal
        open={!!confirming}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={t(`${I}.rollbackTitle`)}
        message={[
          confirming && !confirming.files.length
            ? t(`${I}.rollbackNoFile`)
            : "",
          t(`${I}.rollbackMessage`),
        ]
          .filter(Boolean)
          .join(" ")}
        confirmLabel={t(`${I}.rollback`)}
        cancelLabel={t(`${I}.keep`)}
        variant="danger"
        isLoading={rolling}
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => {
          if (confirming) onRollback(confirming);
          setConfirming(null);
        }}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
};
CashflowImportHistory.displayName = "CashflowImportHistory";
