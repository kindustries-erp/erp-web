import type { OperatingExpenseRecord } from "@/v2/core/operating-expenses";

export enum OpexDrawerMode {
  VIEW = "view",
  EDIT = "edit",
  CREATE = "create",
  DUPLICATE = "duplicate",
}

/** Drawer mở theo chế độ; `recordId` khi chỉ có id (mở từ link cột), `record` khi có sẵn dòng. */
export interface OpexDrawerState {
  mode: OpexDrawerMode;
  record?: OperatingExpenseRecord;
  recordId?: string;
}

export interface OpexGarageDrawerProps {
  state: OpexDrawerState | null;
  onClose: () => void;
  onModeChange: (state: OpexDrawerState) => void;
  canUpdate: boolean;
}
