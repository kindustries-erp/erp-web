import { FileSpreadsheet, Plus } from "lucide-react";
import { V2Dropdown, V2Icon, V2SplitButton } from "@/v2/shared/components";
import type { EmployeesManagementPageState } from "./EmployeesManagementPage.hook";

/**
 * Nút trên header màn Quản lý nhân viên: nút chia đôi "+ Thêm nhân viên".
 * Mũi tên mở menu "Thao tác" có Import Excel (cần thêm quyền sửa); không có quyền sửa thì chỉ còn nút thêm.
 * Trang chi nhánh không có nút về toàn công ty: bản đó mở từ menu Quản trị.
 */
export function EmployeesManagementActions({
  state,
}: {
  state: EmployeesManagementPageState;
}) {
  const { t } = state;
  if (!state.canCreate) return undefined;
  return (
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
  );
}
