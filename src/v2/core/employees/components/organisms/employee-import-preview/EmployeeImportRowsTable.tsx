import * as React from "react";
import { V2StandardTable, V2Text, type V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { EmployeeImportPreviewRowDto } from "../../../api/dtos/employeeImport.dto";
import {
  IMPORT_NO_PREFERENCES,
  IMPORT_NO_VIEW_PRESETS,
} from "./importTableStorages";
import type { EmployeeImportTranslate } from "./employeeImportPreview.type";

const text = (value: string | null) => <V2Text truncate>{value || "—"}</V2Text>;

/** Các dòng hợp lệ sẽ được ghi (CCCD chỉ hiện bản che) */
export function EmployeeImportRowsTable({
  rows,
  t,
}: {
  rows: EmployeeImportPreviewRowDto[];
  t: EmployeeImportTranslate;
}) {
  const columns = React.useMemo<V2Column<EmployeeImportPreviewRowDto>[]>(
    () => [
      {
        key: "rowNumber",
        label: t("v2.employees.import.colRow", "Dòng"),
        size: 72,
        align: TableColumnAlign.RIGHT,
        cell: (r) => r.rowNumber,
      },
      {
        key: "fullName",
        label: t("v2.employees.columns.fullName", "Họ tên"),
        size: 200,
        cell: (r) => text(r.fullName),
      },
      {
        key: "nationalIdMasked",
        label: t("v2.employees.columns.nationalId", "CCCD"),
        size: 140,
        cell: (r) => text(r.nationalIdMasked),
      },
      {
        key: "branchCode",
        label: t("v2.employees.import.colBranch", "Nơi làm"),
        size: 100,
        cell: (r) => text(r.branchCode),
      },
      {
        key: "jobTitle",
        label: t("v2.employees.columns.jobTitle", "Chức danh"),
        size: 180,
        cell: (r) => text(r.jobTitle),
      },
      {
        key: "employmentType",
        label: t("v2.employees.columns.employmentType", "Hình thức"),
        size: 120,
        cell: (r) => text(r.employmentTypeLabel ?? null),
      },
      {
        key: "statusText",
        label: t("v2.employees.import.colStatusText", "Tình trạng"),
        size: 200,
        cell: (r) => text(r.statusText),
      },
    ],
    [t],
  );

  return (
    <V2StandardTable<EmployeeImportPreviewRowDto>
      tableId="employee-import-rows"
      mode="client"
      columns={columns}
      items={rows}
      getRowKey={(r) => String(r.rowNumber)}
      enableColumnVisibility={false}
      initialQuery={{ pageSize: 50 }}
      preferencesStorage={IMPORT_NO_PREFERENCES}
      viewPresetStorage={IMPORT_NO_VIEW_PRESETS}
      toolbar={{ enableFullscreen: false }}
    />
  );
}
