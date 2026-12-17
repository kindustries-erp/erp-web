import * as React from "react";
import {
  V2Button,
  V2ConfirmModal,
  V2StandardTable,
  V2Text,
} from "@/v2/shared/components";
import "../../../reconciliation.locale";
import {
  countConflicts,
  defaultSelection,
  keepSelectable,
} from "../../../domain/rules/reconciliationChange.rule";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { buildChangeColumns } from "./ReconciliationPreview.columns";
import type { ReconciliationPreviewProps } from "./ReconciliationPreview.type";

/** Màn xác nhận: lỗi theo dòng, bảng khác biệt chọn từng mục, hộp xác nhận trước khi ghi. */
export const ReconciliationPreview: React.FC<ReconciliationPreviewProps> = ({
  preview,
  applying,
  selected,
  onSelectionChange,
  confirming,
  onConfirmingChange,
  onApply,
}) => {
  const text = useReconciliationText();
  const k = (key: string, v?: Record<string, unknown>) =>
    text(`preview.${key}`, v);
  const columns = React.useMemo(() => buildChangeColumns(text), [text]);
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
                onClick={() =>
                  onSelectionChange(defaultSelection(preview.changes))
                }
              >
                {k("selectSafe")}
              </V2Button>
              <V2Button
                variant="ghost"
                size="sm"
                onClick={() => onSelectionChange([])}
              >
                {k("clear")}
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
            onSelectionChange={(ids) =>
              onSelectionChange(keepSelectable(preview.changes, ids))
            }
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
        onCancel={() => onConfirmingChange(false)}
        onConfirm={async () => {
          if (await onApply(selected)) onConfirmingChange(false);
        }}
      />
    </section>
  );
};
ReconciliationPreview.displayName = "ReconciliationPreview";
