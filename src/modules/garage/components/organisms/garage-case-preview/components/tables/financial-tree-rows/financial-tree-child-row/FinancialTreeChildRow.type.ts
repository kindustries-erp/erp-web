import type { FinancialTreeItem } from "../FinancialTree.type";

export interface FinancialTreeChildRowProps {
  item: FinancialTreeItem;
  canRemove?: boolean;
  disabledReason?: string;
  onRemoveSettlement?: (id: string) => void;
  onRemoveInvoice?: (id: string) => void;
  onOpenStatement?: (transactionId: string) => void;
  onOpenInvoice?: (invoiceId: string) => void;
  className?: string;
}
