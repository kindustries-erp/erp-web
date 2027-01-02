import type { EmployeeModuleConfig } from "../employees.config.type";

export interface EmployeeDrawerProps {
  open: boolean;
  mode: "view" | "edit";
  recordId?: string | null;
  canUpdate: boolean;
  onClose: () => void;
  config: EmployeeModuleConfig;
  /** Chi nhánh điền sẵn khi tạo mới (mở từ trang nhân sự của một chi nhánh) */
  defaultBranchIds?: string[];
  /** z-index tầng đầu, khi mở từ trong lớp phủ cao hơn drawer thường */
  baseZIndex?: number;
}
