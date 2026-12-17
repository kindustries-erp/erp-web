import * as React from "react";
import { useEmployeeListController } from "@/v2/core/employees";
import { employeesManagementConfig } from "../employeesManagement.config";

/** Trạng thái màn Quản lý nhân viên: toàn bộ logic nằm ở lõi employees, module chỉ truyền cấu hình và giữ trạng thái mở modal import */
export function useEmployeesManagementPage() {
  const controller = useEmployeeListController(employeesManagementConfig);
  const [importOpen, setImportOpen] = React.useState(false);
  return { ...controller, importOpen, setImportOpen };
}

export type EmployeesManagementPageState = ReturnType<
  typeof useEmployeesManagementPage
>;
