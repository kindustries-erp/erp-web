import * as React from "react";
import {
  V2Button,
  V2ConfirmModal,
  V2StandardTable,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../reconciliation.locale";
import {
  countConflicts,
  defaultSelection,
} from "../../../domain/rules/reconciliationChange.rule";
import { buildChangeColumns } from "./ReconciliationPreview.columns";
import type { ReconciliationPreviewProps } from "./ReconciliationPreview.type";

/** Màn xác nhận: lỗi theo dòng, bảng khác biệt chọn từng mục, hộp xác nhận trước khi ghi. */
export const ReconciliationPreview: React.FC<ReconciliationPreviewProps> = ({
  preview,
  applying,
  onApply,
}) => {
  const { t } = useV2Translation();
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.reconciliation.preview.${key}`, v);
  const [selected, setSelected] = React.useState(() =>
    defaultSelection(preview.changes),
  );
  const [confirming, setConfirming] = React.useState(false);
  const columns = React.useMemo(() => buildChangeColumns(t), [t]);
  const conflicts = countConflicts(preview.changes, selected);

  return (
    <section className="flex flex-col gap-2">
      <V2Text weight="medium">{k("title")}</V2Text>
      {preview.errors.length > 0 && (
        <div role="alert" className="rounded border border-destructive p-2">
          <V2Text color="destructive" weight="medium">
            {k("errors", { count: preview.errors.length })}
          </V2Text>
          <ul className="max-h-40 overflow-y-auto">
            {preview.errors.map((error, index) => (
              <li key={`${error.rowNumber}-${index}`}>
                <V2Text color="destructive">
                  {k("errorRow", {
                    row: error.rowNumber,
                    message: error.message,
                  })}
                </V2Text>
              </li>
            ))}
          </ul>
        </div>
      )}
      {preview.changes.length === 0 ? (
        <V2Text color="muted">{k("empty")}</V2Text>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <V2Text color="muted">
              {k("selected", {
                selected: selected.length,
                total: preview.changes.length,
              })}
            </V2Text>
            <div className="flex flex-wrap gap-2">
              <V2Button
                variant="ghost"
                size="sm"
                onClick={() => setSelected(defaultSelection(preview.changes))}
              >
                {k("selectSafe")}
              </V2Button>
              <V2Button
                variant="ghost"
                size="sm"
                onClick={() => setSelected([])}
              >
                {k("clear")}
              </V2Button>
              <V2Button
                size="sm"
                disabled={!selected.length || applying}
                onClick={() => setConfirming(true)}
              >
                {k("apply", { count: selected.length })}
              </V2Button>
            </div>
          </div>
          <V2StandardTable
            tableId="reconciliation-changes"
            mode="client"
            columns={columns}
            items={preview.changes}
            getRowKey={(row) => row.id}
            enableRowSelection
            selectedKeys={selected}
            onSelectionChange={setSelected}
            initialQuery={{ pageSize: 20 }}
          />
        </>
      )}
      <V2ConfirmModal
        open={confirming}
        title={k("confirmTitle")}
        message={[
          k("confirmMessage", { count: selected.length }),
          conflicts ? k("conflictWarning", { count: conflicts }) : "",
        ].join(" ")}
        variant={conflicts ? "warning" : "primary"}
        className="z-[1201]"
        overlayClassName="z-[1200]"
        isLoading={applying}
        onCancel={() => setConfirming(false)}
        onConfirm={async () => {
          if (await onApply(selected)) setConfirming(false);
        }}
      />
    </section>
  );
};
ReconciliationPreview.displayName = "ReconciliationPreview";
