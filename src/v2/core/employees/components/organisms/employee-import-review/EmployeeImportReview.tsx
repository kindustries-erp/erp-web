import * as React from "react";
import { CheckCircle2, SkipForward, XCircle } from "lucide-react";
import {
  DrawerSection,
  V2AlertBanner,
  V2Spinner,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import {
  groupErrorsByRow,
  groupWarningsByColumn,
} from "./employeeImportReview.helpers";
import type { EmployeeImportReviewProps } from "./EmployeeImportReview.type";
import { ImportBulkSkipBar } from "./ImportBulkSkipBar";
import { ImportErrorRowCard } from "./ImportErrorRowCard";
import { ImportSkippedList } from "./ImportSkippedList";
import { ImportWarningGroup } from "./ImportWarningGroup";
import { useImportRowSelection } from "./useImportRowSelection";

/** Hàng ngang icon + chữ của dòng tóm tắt */
const ROW_CLASS = "flex-row items-center gap-1.5";

/**
 * Màn kiểm tra file import theo việc cần làm: tóm tắt, "Cần xử lý" (lỗi chặn, sửa hoặc bỏ qua từng người),
 * "Vẫn import, để trống thông tin" (cảnh báo gom theo cột, thu gọn), "Đã bỏ qua" (hoàn tác).
 */
export function EmployeeImportReview(props: EmployeeImportReviewProps) {
  const { preview, t, skippedRows, rowNames, checking } = props;
  const errors = React.useMemo(
    () => groupErrorsByRow(preview.errors, preview.issueRows),
    [preview.errors, preview.issueRows],
  );
  const warnings = React.useMemo(
    () => groupWarningsByColumn(preview.warnings, preview.issueRows),
    [preview.warnings, preview.issueRows],
  );
  const warningPeople = new Set(
    warnings.flatMap((g) => g.rows.map((r) => r.row)),
  ).size;
  const blocking = errors.rows.length + errors.fileErrors.length;
  const errorRowNumbers = React.useMemo(
    () => errors.rows.map((r) => r.row),
    [errors.rows],
  );
  const errorSelection = useImportRowSelection(errorRowNumbers);

  return (
    <div className="flex flex-col gap-3" data-testid="employee-import-summary">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <V2Stack className={ROW_CLASS + " text-success"}>
          <CheckCircle2 className="h-4 w-4" />
          <V2Text weight="medium" color="success">
            {preview.validCount}{" "}
            {t("v2.employees.import.review.ready", "người sẵn sàng import")}
          </V2Text>
        </V2Stack>
        <V2Stack
          className={
            ROW_CLASS + (blocking ? " text-destructive" : " text-muted-fg")
          }
        >
          <XCircle className="h-4 w-4" />
          <V2Text weight="medium" color={blocking ? "destructive" : "muted"}>
            {blocking}{" "}
            {t("v2.employees.import.review.blocking", "dòng cần xử lý")}
          </V2Text>
        </V2Stack>
        <V2Stack className={ROW_CLASS + " text-muted-fg"}>
          <SkipForward className="h-4 w-4" />
          <V2Text color="muted">
            {skippedRows.length}{" "}
            {t("v2.employees.import.review.skipped", "dòng bỏ qua")}
          </V2Text>
        </V2Stack>
        {checking && (
          <V2Stack className={ROW_CLASS + " text-muted-fg"} role="status">
            <V2Spinner
              size="sm"
              className="text-muted-fg"
              role="presentation"
            />
            <V2Text variant="body-sm" color="muted">
              {t("v2.employees.import.review.rechecking", "Đang kiểm tra lại…")}
            </V2Text>
          </V2Stack>
        )}
      </div>

      <DrawerSection
        title={t(
          "v2.employees.import.review.errorsTitle",
          "Cần xử lý trước khi import",
        )}
        count={blocking}
        collapsible={false}
      >
        <div className="flex flex-col gap-2">
          {errors.fileErrors.map((e, i) => (
            <V2AlertBanner key={`file-${i}`}>{e.message}</V2AlertBanner>
          ))}
          {errors.rows.length > 1 && (
            <ImportBulkSkipBar
              selection={errorSelection}
              t={t}
              disabled={props.disabled}
              onSkip={(rows) => props.setSkipped(rows, true)}
            />
          )}
          {errors.rows.map((item) => (
            <ImportErrorRowCard
              key={item.row}
              item={item}
              t={t}
              actions={props}
              selected={errorSelection.isSelected(item.row)}
              onSelect={(on) => errorSelection.toggle(item.row, on)}
            />
          ))}
          {blocking === 0 && (
            <V2Text variant="body-sm" color="success">
              {t(
                "v2.employees.import.review.noErrors",
                "Không còn lỗi, có thể import.",
              )}
            </V2Text>
          )}
        </div>
      </DrawerSection>

      {warnings.length > 0 && (
        <DrawerSection
          title={t(
            "v2.employees.import.review.warningsTitle",
            "Vẫn import, để trống thông tin",
          )}
          count={warningPeople}
        >
          <V2Text variant="helper" className="mb-2 block">
            {t(
              "v2.employees.import.review.warningsHint",
              "Những người này vẫn được tạo; ô sai để trống, giá trị gốc được lưu lại. Mở nhóm để sửa hoặc bỏ qua.",
            )}
          </V2Text>
          <div className="flex flex-col gap-2">
            {warnings.map((group) => (
              <ImportWarningGroup
                key={group.key}
                group={group}
                t={t}
                actions={props}
              />
            ))}
          </div>
        </DrawerSection>
      )}

      {skippedRows.length > 0 && (
        <DrawerSection
          title={t(
            "v2.employees.import.review.skippedTitle",
            "Đã bỏ qua (không import)",
          )}
          count={skippedRows.length}
        >
          <ImportSkippedList
            rows={skippedRows}
            rowNames={rowNames}
            disabled={props.disabled}
            onRestore={(row) => props.setSkipped([row], false)}
            t={t}
          />
        </DrawerSection>
      )}
    </div>
  );
}
