import { FileSpreadsheet, Plus } from "lucide-react";
import { V2Button } from "@/v2/shared/components";
import type { EmployeesManagementPageState } from "./EmployeesManagementPage.hook";

/** Nút trên header màn Quản lý nhân viên: Import Excel (cần quyền tạo và sửa) và Thêm nhân viên */
export function EmployeesManagementActions({
  state,
}: {
  state: EmployeesManagementPageState;
}) {
  const { t } = state;
  return state.canCreate ? (
    <div className="flex gap-2">
      {state.canUpdate && (
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<FileSpreadsheet className="h-4 w-4" />}
          onClick={() => state.setImportOpen(true)}
        >
          {t("v2.employees.import.open", "Import Excel")}
        </V2Button>
      )}
      <V2Button
        size="sm"
        leftIcon={<Plus className="h-4 w-4" />}
        onClick={() => state.open(null, "edit")}
      >
        {t("v2.employeesManagement.create", "Thêm nhân viên")}
      </V2Button>
    </div>
  ) : undefined;
}
