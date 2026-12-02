import * as React from "react";
import { ChevronRight, SkipForward } from "lucide-react";
import {
  V2Button,
  V2TableSelectCheckbox,
  V2Text,
} from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { EmployeeImportEditCell } from "../../molecules/employee-import-edit-cell";
import type { ImportWarningGroupData } from "./employeeImportReview.helpers";
import { ImportBulkSkipBar } from "./ImportBulkSkipBar";
import { useImportRowSelection } from "./useImportRowSelection";
import {
  displayValue,
  type ImportReviewActions,
  type ImportReviewTranslate,
} from "./EmployeeImportReview.type";

/** Một nhóm cảnh báo cùng cột (ví dụ 68 người chưa có CCCD); thu gọn mặc định, mở ra để sửa từng người */
export function ImportWarningGroup({
  group,
  t,
  actions,
}: {
  group: ImportWarningGroupData;
  t: ImportReviewTranslate;
  actions: ImportReviewActions;
}) {
  const [open, setOpen] = React.useState(false);
  const rowNumbers = React.useMemo(
    () => group.rows.map((r) => r.row),
    [group.rows],
  );
  const selection = useImportRowSelection(rowNumbers);
  return (
    <div
      className="rounded-lg border border-border"
      data-testid={`import-warning-group-${group.key}`}
    >
      <V2Button
        variant="ghost"
        aria-expanded={open}
        className="h-auto w-full justify-start gap-2 rounded-lg px-3 py-2 text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <ChevronRight
          className={cn("h-4 w-4 transition-transform", open && "rotate-90")}
        />
        <V2Text weight="medium">
          {group.column}: {group.rows[0]?.message}
        </V2Text>
        <V2Text variant="body-sm" color="muted" className="ml-auto shrink-0">
          {group.rows.length} {t("v2.employees.import.review.people", "người")}
        </V2Text>
      </V2Button>
      {open && (
        <div className="flex flex-col divide-y divide-border border-t border-border">
          <ImportBulkSkipBar
            selection={selection}
            t={t}
            disabled={actions.disabled}
            onSkip={(rows) => actions.setSkipped(rows, true)}
            className="px-3 py-1.5"
          />
          {group.rows.map((r) => {
            const cell = displayValue(actions, r.row, group.key, r.value);
            return (
              <div
                key={r.row}
                className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 px-3 py-1.5"
              >
                <V2TableSelectCheckbox
                  checked={selection.isSelected(r.row)}
                  onCheckedChange={(on) => selection.toggle(r.row, on)}
                  disabled={actions.disabled}
                  aria-label={`${t("v2.employees.import.review.selectRow", "Chọn dòng")} ${r.row}`}
                />
                <V2Text variant="body-sm" truncate>
                  {t("v2.employees.import.review.row", "Dòng")} {r.row}
                  {r.name ? ` · ${r.name}` : ""}
                </V2Text>
                <EmployeeImportEditCell
                  fieldKey={group.key}
                  value={cell.value}
                  edited={cell.edited}
                  disabled={actions.disabled}
                  branchOptions={actions.branchOptions}
                  bankOptions={actions.bankOptions}
                  catalogOptions={actions.catalogOptions}
                  emptyLabel={t("v2.employees.import.editEmpty", "Để trống")}
                  onCommit={(value) =>
                    actions.editCell(r.row, group.key, value)
                  }
                />
                <V2Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<SkipForward className="h-3.5 w-3.5" />}
                  disabled={actions.disabled}
                  onClick={() => actions.setSkipped([r.row], true)}
                >
                  {t("v2.employees.import.review.skip", "Bỏ qua")}
                </V2Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
