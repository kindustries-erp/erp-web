import { AlertTriangle, FileSpreadsheet, ListChecks } from "lucide-react";
import {
  V2FileUpload,
  V2Spinner,
  V2Stack,
  V2StandardDrawer,
  V2Text,
} from "@/v2/shared/components";
import {
  EmployeeImportConfirmDialog,
  EmployeeImportRowsTable,
} from "../components/organisms/employee-import-preview";
import { EmployeeImportReview } from "../components/organisms/employee-import-review";
import { buildEmployeeImportActions } from "./employeeImportDrawerActions";
import type {
  EmployeeImportDrawerViewProps,
  EmployeeImportTab,
} from "./EmployeeImportDrawer.type";

const MAX_BYTES = 10 * 1024 * 1024;

/** Drawer import nhân viên (chỉ hiển thị; trạng thái lấy từ `useEmployeeImportDrawer`) */
export function EmployeeImportDrawerView({
  open,
  t,
  state,
  onClose,
}: EmployeeImportDrawerViewProps) {
  const { preview } = state;
  const actions = buildEmployeeImportActions(t, state);

  const tabs = preview
    ? [
        {
          key: "issues",
          label: t("v2.employees.import.review.tab", "Kiểm tra"),
          icon: AlertTriangle,
          badgeCount: preview.errorCount,
        },
        {
          key: "rows",
          label: t("v2.employees.import.review.listTab", "Danh sách import"),
          icon: ListChecks,
          badgeCount: preview.validCount,
        },
      ]
    : undefined;

  return (
    <>
      <V2StandardDrawer
        id="employee-import"
        open={open}
        onClose={onClose}
        mode="edit"
        title={t("v2.employees.import.title", "Import nhân viên từ Excel")}
        subtitle={
          state.file?.name ??
          t(
            "v2.employees.import.description",
            "Chọn file .xlsx hoặc .csv, hệ thống kiểm tra trước khi ghi",
          )
        }
        icon={<FileSpreadsheet className="h-4 w-4" />}
        layout="1-column"
        size="lg"
        tabs={tabs}
        activeTabKey={preview ? state.tab : undefined}
        onTabChange={(key) => state.setTab(key as EmployeeImportTab)}
        confirmOnClose={Boolean(preview) && !state.submitting}
        actions={actions}
      >
        <div className="flex flex-col gap-3">
          {!state.file && (
            <V2FileUpload
              accept={[".xlsx", ".csv"]}
              maxSizeBytes={MAX_BYTES}
              maxFiles={1}
              title={t(
                "v2.employees.import.pickTitle",
                "Kéo thả file vào đây hoặc bấm để chọn",
              )}
              hint={t(
                "v2.employees.import.pickHint",
                "XLSX, CSV, tối đa 10 MB, 1 file",
              )}
              onFilesSelected={state.selectFiles}
            />
          )}
          {state.checking && !preview && (
            <V2Stack className="flex-row items-center gap-2" role="status">
              <V2Spinner
                size="sm"
                className="text-muted-fg"
                role="presentation"
              />
              <V2Text variant="body-sm" color="muted">
                {t("v2.employees.import.checking", "Đang kiểm tra file…")}
              </V2Text>
            </V2Stack>
          )}
          {preview &&
            (state.tab === "issues" ? (
              <EmployeeImportReview
                preview={preview}
                t={t}
                skippedRows={state.edits.edits.skipRows}
                rowNames={state.rowNames}
                checking={state.checking}
                disabled={state.submitting}
                branchOptions={state.branchOptions}
                bankOptions={state.bankOptions}
                catalogOptions={state.catalogOptions}
                cellValue={state.edits.cellValue}
                editCell={state.edits.editCell}
                setSkipped={state.edits.setSkipped}
              />
            ) : (
              <EmployeeImportRowsTable rows={preview.rows} t={t} />
            ))}
        </div>
      </V2StandardDrawer>
      <EmployeeImportConfirmDialog t={t} state={state} />
    </>
  );
}
