import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  buildCostTreeItems,
  FinancialTreeParentRow,
  FinancialTreeChildRow,
  FinancialTreeColumnHeader,
} from "../financial-tree-rows";
import type { QuoteCostTableProps } from "./QuoteCostSummarySection.type";

export const QuoteCostTable: React.FC<QuoteCostTableProps> = ({
  totalCostAmount,
  activeLinkedInvoices,
  activeSettlements,
  canPerformPayment,
  disabledReason,
  onPaymentClick,
  onRemoveInvoice,
  onRemoveSettlement,
  onOpenStatement,
  onOpenInvoice,
  payableAdjustment,
  className,
}) => {
  const { t } = useTranslation(["garage", "common"]);

  const treeItems = useMemo(() => {
    return buildCostTreeItems(
      totalCostAmount,
      activeSettlements,
      activeLinkedInvoices,
      t,
      payableAdjustment,
    );
  }, [
    totalCostAmount,
    activeSettlements,
    activeLinkedInvoices,
    t,
    payableAdjustment,
  ]);

  const parentItem = treeItems[0];
  const childItems = treeItems.slice(1);

  if (!parentItem) return null;

  return (
    <div
      className={`rounded-md border border-border/80 overflow-hidden bg-card ${className || "w-full"}`}
    >
      {/* ── DÒNG CHA MỤC TIÊU ── */}
      <FinancialTreeParentRow
        item={parentItem}
        childCount={childItems.length}
        canPerform={canPerformPayment}
        disabledReason={disabledReason}
        onPay={onPaymentClick}
      />

      {childItems.some((child) => !child.isNote) && (
        <FinancialTreeColumnHeader />
      )}

      {/* ── CÁC DÒNG CON CẤN TRỪ ↳ ── */}
      {childItems.map((child) => (
        <FinancialTreeChildRow
          key={child.id}
          item={child}
          canRemove={canPerformPayment}
          disabledReason={disabledReason}
          onRemoveSettlement={onRemoveSettlement}
          onRemoveInvoice={onRemoveInvoice}
          onOpenStatement={onOpenStatement}
          onOpenInvoice={onOpenInvoice}
        />
      ))}
    </div>
  );
};
