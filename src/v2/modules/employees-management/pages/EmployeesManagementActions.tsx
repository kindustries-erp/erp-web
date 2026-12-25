import { FileSpreadsheet, Plus } from "lucide-react";
import {
  V2Button,
  V2Dropdown,
  V2Icon,
  V2SplitButton,
} from "@/v2/shared/components";
import type { EmployeesManagementPageState } from "./EmployeesManagementPage.hook";

/**
 * Nút trên header màn Quản lý nhân viên: nút chia đôi "+ Thêm nhân viên".
 * Mũi tên mở menu "Thao tác" có Import Excel (cần thêm quyền sửa); không có quyền sửa thì chỉ còn nút thêm.
 * Đang xem theo chi nhánh (`?branch=`) thì có thêm nút quay về toàn công ty,
 * trừ khi quyền chỉ cho một số chi nhánh.
 */
export function EmployeesManagementActions({
  state,
}: {
  state: EmployeesManagementPageState;
}) {
  const { t } = state;
  const showAll =
    state.branchScope && !state.branchScopeLocked ? (
      <V2Button
        size="sm"
        variant="outline"
        data-testid="employees-branch-clear"
        onClick={state.clearBranchScope}
      >
        {t("v2.employeesManagement.branchScopeClear", "Xem toàn công ty")}
      </V2Button>
    ) : null;
  if (!state.canCreate) return showAll ?? undefined;
  return (
    <div className="flex items-center gap-2">
      {showAll}
      <V2SplitButton
        label={t("v2.employeesManagement.create", "Thêm nhân viên")}
        icon={<V2Icon icon={Plus} size={16} />}
        onClick={() => state.open(null, "edit")}
        renderMenu={
          state.canUpdate
            ? (trigger) => (
                <V2Dropdown
                  trigger={trigger}
                  align="end"
                  groups={[
                    {
                      groupLabel: t("v2.common.actions", "Thao tác"),
                      items: [
                        {
                          key: "import-excel",
                          label: t("v2.employees.import.open", "Import Excel"),
                          icon: (
                            <V2Icon
                              icon={FileSpreadsheet}
                              size={15}
                              className="text-success"
                            />
                          ),
                          onClick: () => state.setImportOpen(true),
                        },
                      ],
                    },
                  ]}
                />
              )
            : undefined
        }
      />
    </div>
  );
}
