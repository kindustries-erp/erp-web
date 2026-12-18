import * as React from "react";
import { V2Button, V2StandardTable, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type {
  CashflowImportPreview as Preview,
  CashflowImportPreviewRow,
  CashflowImportRowStatus,
} from "../../../api/dtos/cashflowImport.dto";
import { NO_PREFERENCES, NO_VIEW_PRESETS } from "../../../utils/noTableStorage";
import { buildCashflowImportPreviewColumns } from "./cashflowImportPreview.columns";
import { CashflowImportPreviewNotices } from "./CashflowImportPreviewNotices";

export interface CashflowImportPreviewProps {
  preview: Preview;
  /** Khóa các dòng nghi trùng người dùng chọn vẫn ghi. */
  included: ReadonlySet<string>;
  onToggle: (key: string) => void;
  disabled?: boolean;
}

const K = "v2.cashflowManagement.import.preview";

/** Kết quả kiểm tra file trước khi import: số dòng theo trạng thái (bấm để lọc), cảnh báo và từng dòng. */
export const CashflowImportPreview: React.FC<CashflowImportPreviewProps> = ({
  preview,
  included,
  onToggle,
  disabled,
}) => {
  const { t } = useV2Translation();
  const [filter, setFilter] = React.useState<CashflowImportRowStatus | null>(
    null,
  );
  const { summary } = preview;
  const stats: [CashflowImportRowStatus, number][] = [
    ["NEW", summary.newCount],
    ["UPDATE", summary.updateCount],
    ["SUSPECT", summary.suspectCount],
    ["DUPLICATE", summary.duplicateCount],
  ];
  const rows = React.useMemo(
    () =>
      filter ? preview.rows.filter((r) => r.status === filter) : preview.rows,
    [filter, preview.rows],
  );
  const multiFile = preview.files.length > 1;
  const columns = React.useMemo(
    () =>
      buildCashflowImportPreviewColumns({
        t,
        included,
        disabled,
        onToggle,
        multiFile,
      }),
    [t, included, disabled, onToggle, multiFile],
  );

  return (
    <section
      aria-label={t(`${K}.title`)}
      data-testid="import-preview"
      className="flex flex-col gap-3"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map(([status, count]) => (
          <V2Button
            key={status}
            variant="outline"
            aria-pressed={filter === status}
            data-testid={`import-stat-${status}`}
            onClick={() => setFilter((cur) => (cur === status ? null : status))}
            className={cn(
              "h-auto min-h-11 bg-muted p-2 hover:border-primary",
              filter === status && "border-primary ring-1 ring-primary",
            )}
          >
            <span className="flex flex-col items-center">
              <V2Text className="text-lg font-semibold tabular-nums">
                {count}
              </V2Text>
              <V2Text variant="caption" className="text-muted-foreground">
                {t(`${K}.status.${status}`)}
              </V2Text>
            </span>
          </V2Button>
        ))}
      </div>
      <V2Text variant="body-sm" className="text-muted-foreground">
        {t(`${K}.totals`, {
          credit: formatAmount(summary.newCredit),
          debit: formatAmount(summary.newDebit),
        })}
      </V2Text>
      <CashflowImportPreviewNotices preview={preview} included={included} />
      {summary.suspectCount > 0 && (
        <V2Text variant="body-sm">{t(`${K}.suspectHint`)}</V2Text>
      )}
      <V2StandardTable<CashflowImportPreviewRow>
        tableId="cashflow-import-preview"
        mode="client"
        columns={columns}
        items={rows}
        getRowKey={(r) => `${r.fileIndex}-${r.rowNumber}`}
        enableColumnVisibility={false}
        initialQuery={{ pageSize: 50 }}
        preferencesStorage={NO_PREFERENCES}
        viewPresetStorage={NO_VIEW_PRESETS}
        hideToolbar
      />
    </section>
  );
};
CashflowImportPreview.displayName = "CashflowImportPreview";
