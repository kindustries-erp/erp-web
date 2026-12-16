import type { CashflowDrawerTab } from "./CashflowManagementDrawer.nav.hook";

export interface CashflowManagementDrawerProps {
  /** Id dòng đang xem; `null` là đóng. */
  recordId: string | null;
  initialTab?: CashflowDrawerTab;
  initialMode?: "view" | "edit";
  onClose: () => void;
}
