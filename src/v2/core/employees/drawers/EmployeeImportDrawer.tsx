import { useEmployeeImportDrawer } from "./EmployeeImportDrawer.hook";
import type { EmployeeImportDrawerProps } from "./EmployeeImportDrawer.type";
import { EmployeeImportDrawerView } from "./EmployeeImportDrawer.view";

/** Import nhân viên từ Excel/CSV dạng drawer: chọn file → kiểm tra → xác nhận → ghi. Gắn khi mở để mỗi lần mở là trạng thái mới. */
export function EmployeeImportDrawer({
  open,
  ...config
}: EmployeeImportDrawerProps) {
  const state = useEmployeeImportDrawer(config);
  return (
    <EmployeeImportDrawerView
      open={open}
      t={config.t}
      state={state}
      onClose={config.onClose}
    />
  );
}
