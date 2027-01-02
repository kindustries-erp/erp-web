import * as React from "react";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { createEmployeeKeys } from "../api/employeeKeys";
import { employeesV2Api } from "../api/employeesApi";
import { EmployeeDetailContext } from "../components/molecules/employee-link";
import { EMPLOYEE_VIEW_VISIBILITY } from "../components/organisms/employee-table";
import type { EmployeeModuleConfig } from "../employees.config.type";
import { EmployeeDrawer } from "./EmployeeDrawer";

const VIEW_CONFIG: EmployeeModuleConfig = {
  api: employeesV2Api,
  keys: createEmployeeKeys(["v2-employee-detail"]),
  tableId: "employee-detail",
  permissionCollection: V2ErpResource.EMPLOYEES,
  viewVisibility: EMPLOYEE_VIEW_VISIBILITY,
};

/** Link có thể nằm trong V2BottomSheet (z-index 450), hồ sơ phải nổi trên lớp đó. */
const ABOVE_SHEET_Z_INDEX = 460;

/** Đặt ở trang có `EmployeeLink`: giữ một drawer hồ sơ nhân viên chỉ xem. */
export function EmployeeDetailProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const canRead = useV2HasPermission({
    collection: V2ErpResource.EMPLOYEES,
    action: V2ErpAction.READ,
  });
  const [employeeId, setEmployeeId] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const show = React.useCallback((id: string) => {
    setEmployeeId(id);
    setOpen(true);
  }, []);
  return (
    <EmployeeDetailContext.Provider value={canRead ? show : null}>
      {children}
      {employeeId && (
        <EmployeeDrawer
          open={open}
          mode="view"
          recordId={employeeId}
          canUpdate={false}
          onClose={() => setOpen(false)}
          config={VIEW_CONFIG}
          baseZIndex={ABOVE_SHEET_Z_INDEX}
        />
      )}
    </EmployeeDetailContext.Provider>
  );
}
