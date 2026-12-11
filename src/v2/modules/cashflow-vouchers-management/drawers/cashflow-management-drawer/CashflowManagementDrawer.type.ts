export interface CashflowManagementDrawerProps {
  /** Id dòng đang xem; `null` là đóng. */
  recordId: string | null;
  onClose: () => void;
}
