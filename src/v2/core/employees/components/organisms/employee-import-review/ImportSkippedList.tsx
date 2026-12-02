import { Undo2 } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components";
import type { ImportReviewTranslate } from "./EmployeeImportReview.type";

/** Các dòng đang bỏ qua (không import); mỗi dòng hoàn tác được */
export function ImportSkippedList({
  rows,
  rowNames,
  disabled,
  onRestore,
  t,
}: {
  rows: number[];
  rowNames: Record<number, string>;
  disabled?: boolean;
  onRestore: (row: number) => void;
  t: ImportReviewTranslate;
}) {
  return (
    <div
      className="flex flex-col divide-y divide-border"
      data-testid="import-skipped-list"
    >
      {rows.map((row) => (
        <div
          key={row}
          className="flex items-center justify-between gap-2 py-1.5"
        >
          <V2Text variant="body-sm" color="muted" truncate>
            {t("v2.employees.import.review.row", "Dòng")} {row}
            {rowNames[row] ? ` · ${rowNames[row]}` : ""}
          </V2Text>
          <V2Button
            size="sm"
            variant="ghost"
            leftIcon={<Undo2 className="h-3.5 w-3.5" />}
            disabled={disabled}
            onClick={() => onRestore(row)}
          >
            {t("v2.employees.import.review.restore", "Hoàn tác")}
          </V2Button>
        </div>
      ))}
    </div>
  );
}
