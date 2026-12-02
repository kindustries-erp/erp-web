import { SkipForward, XCircle } from "lucide-react";
import {
  V2Button,
  V2Stack,
  V2TableSelectCheckbox,
  V2Text,
} from "@/v2/shared/components";
import { EmployeeImportEditCell } from "../../molecules/employee-import-edit-cell";
import {
  stripIssuePrefix,
  type ImportErrorRow,
} from "./employeeImportReview.helpers";
import {
  displayValue,
  type ImportReviewActions,
  type ImportReviewTranslate,
} from "./EmployeeImportReview.type";

/** Thẻ lỗi của một người: các lỗi của dòng, ô sửa ngay tại chỗ, nút bỏ qua dòng */
export function ImportErrorRowCard({
  item,
  t,
  actions,
  selected,
  onSelect,
}: {
  item: ImportErrorRow;
  t: ImportReviewTranslate;
  actions: ImportReviewActions;
  selected: boolean;
  onSelect: (on: boolean) => void;
}) {
  return (
    <div
      className="rounded-lg border border-destructive bg-surface p-3"
      data-testid={`import-error-row-${item.row}`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <V2Stack className="min-w-0 flex-row items-center gap-2">
          <V2TableSelectCheckbox
            checked={selected}
            onCheckedChange={onSelect}
            disabled={actions.disabled}
            aria-label={`${t("v2.employees.import.review.selectRow", "Chọn dòng")} ${item.row}`}
          />
          <V2Text weight="semibold">
            {t("v2.employees.import.review.row", "Dòng")} {item.row}
            {item.name ? ` · ${item.name}` : ""}
          </V2Text>
        </V2Stack>
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<SkipForward className="h-3.5 w-3.5" />}
          disabled={actions.disabled}
          onClick={() => actions.setSkipped([item.row], true)}
        >
          {t("v2.employees.import.review.skipRow", "Bỏ qua dòng này")}
        </V2Button>
      </div>
      <div className="flex flex-col gap-2">
        {item.issues.map((issue, i) => {
          const cell = issue.key
            ? displayValue(actions, item.row, issue.key, item.values[issue.key])
            : null;
          return (
            <div
              key={`${issue.key ?? "row"}-${i}`}
              className="flex flex-col gap-1"
            >
              <div className="flex items-start gap-1.5 text-destructive">
                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <V2Text variant="body-sm" color="destructive">
                  {issue.column ? `${issue.column}: ` : ""}
                  {stripIssuePrefix(issue.message)}
                </V2Text>
              </div>
              {issue.key && cell && (
                <div className="max-w-sm pl-5">
                  <EmployeeImportEditCell
                    fieldKey={issue.key}
                    value={cell.value}
                    edited={cell.edited}
                    disabled={actions.disabled}
                    branchOptions={actions.branchOptions}
                    bankOptions={actions.bankOptions}
                    catalogOptions={actions.catalogOptions}
                    emptyLabel={t("v2.employees.import.editEmpty", "Để trống")}
                    onCommit={(value) =>
                      actions.editCell(item.row, issue.key as string, value)
                    }
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
