import { SkipForward } from "lucide-react";
import {
  V2Button,
  V2Stack,
  V2TableSelectCheckbox,
  V2Text,
} from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import type { ImportReviewTranslate } from "./EmployeeImportReview.type";
import type { ImportRowSelection } from "./useImportRowSelection";

const fill = (text: string, count: number) =>
  text.replace("{{count}}", String(count));

/** Thanh chọn tất cả + bỏ qua nhiều dòng đã chọn của một khu review */
export function ImportBulkSkipBar({
  selection,
  t,
  disabled,
  onSkip,
  className,
}: {
  selection: ImportRowSelection;
  t: ImportReviewTranslate;
  disabled?: boolean;
  onSkip: (rows: number[]) => void;
  className?: string;
}) {
  const count = selection.selected.length;
  return (
    <V2Stack
      className={cn(
        "min-h-9 flex-row flex-wrap items-center gap-x-3 gap-y-1",
        className,
      )}
      data-testid="import-bulk-skip-bar"
    >
      <V2TableSelectCheckbox
        checked={selection.allState}
        onCheckedChange={selection.setAll}
        disabled={disabled}
        aria-label={t("v2.employees.import.review.selectAll", "Chọn tất cả")}
      />
      <V2Text variant="body-sm" color="muted">
        {count
          ? fill(
              t(
                "v2.employees.import.review.selectedCount",
                "Đã chọn {{count}}",
              ),
              count,
            )
          : t("v2.employees.import.review.selectAll", "Chọn tất cả")}
      </V2Text>
      {count > 0 && (
        <>
          <V2Button
            size="sm"
            variant="outline"
            leftIcon={<SkipForward className="h-3.5 w-3.5" />}
            disabled={disabled}
            onClick={() => {
              onSkip(selection.selected);
              selection.clear();
            }}
          >
            {fill(
              t(
                "v2.employees.import.review.skipSelected",
                "Bỏ qua {{count}} người",
              ),
              count,
            )}
          </V2Button>
          <V2Button
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={selection.clear}
          >
            {t("v2.employees.import.review.clearSelection", "Bỏ chọn")}
          </V2Button>
        </>
      )}
    </V2Stack>
  );
}
