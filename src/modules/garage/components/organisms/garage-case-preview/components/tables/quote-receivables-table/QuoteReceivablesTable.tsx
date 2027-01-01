import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  buildReceivablesTreeItems,
  FinancialTreeParentRow,
  FinancialTreeChildRow,
  FinancialTreeColumnHeader,
} from "../financial-tree-rows";
import type { QuoteReceivablesTableProps } from "./QuoteReceivablesTable.type";

export function QuoteReceivablesTable({
  caseData,
  activeSettlements,
  activeLinkedInvoices,
  className,
  canEditFinancial = true,
  canPerformPayment = true,
  disabledReason,
  onPaymentClick,
  onRemoveInvoice,
  onRemoveSettlement,
  onOpenStatement,
  onOpenInvoice,
}: QuoteReceivablesTableProps) {
  const { t } = useTranslation(["garage", "common"]);

  const treeItems = useMemo(() => {
    return buildReceivablesTreeItems(
      caseData,
      activeSettlements,
      activeLinkedInvoices,
      t,
    );
  }, [caseData, activeSettlements, activeLinkedInvoices, t]);

  const parentItem = treeItems[0];
  const childItems = treeItems.slice(1);

  const rawData = caseData?.rawData;
  const khAmount = Number(
    rawData?.TienThanhToanKH ?? caseData?.tienThanhToanKh ?? 0,
  );
  const bhAmount = Number(
    rawData?.TienThanhToanBH ?? caseData?.tienThanhToanBh ?? 0,
  );

  const effectiveCanPerform = Boolean(canPerformPayment && canEditFinancial);

  const handleCollectKH = () => {
    onPaymentClick?.({
      id: "KH",
      stt: 1,
      payer: "KH",
      labelKey: "cases.quotePreview.fin.customerPayment",
      defaultLabel: "Khách hàng thanh toán",
      amount: khAmount > 0 ? khAmount : parentItem?.amount || 0,
    });
  };

  const handleCollectBH = () => {
    onPaymentClick?.({
      id: "BH",
      stt: 2,
      payer: "BH",
      labelKey: "cases.quotePreview.fin.insuranceApproved",
      defaultLabel: "Bảo hiểm thanh toán",
      amount: bhAmount,
    });
  };

  if (!parentItem) return null;

  return (
    <div
      className={`rounded-md border border-border/80 overflow-hidden bg-card ${className || "w-full"}`}
    >
      {/* ── DÒNG CHA MỤC TIÊU ── */}
      <FinancialTreeParentRow
        item={parentItem}
        childCount={childItems.length}
        canPerform={effectiveCanPerform}
        disabledReason={disabledReason}
        hasInsurance={bhAmount > 0}
        onCollect={handleCollectKH}
        onCollectKH={handleCollectKH}
        onCollectBH={handleCollectBH}
      />

      {childItems.some((child) => !child.isNote) && (
        <FinancialTreeColumnHeader />
      )}

      {/* ── CÁC DÒNG CON CẤN TRỪ ↳ ── */}
      {childItems.map((child) => (
        <FinancialTreeChildRow
          key={child.id}
          item={child}
          canRemove={effectiveCanPerform}
          disabledReason={disabledReason}
          onRemoveSettlement={onRemoveSettlement}
          onRemoveInvoice={onRemoveInvoice}
          onOpenStatement={onOpenStatement}
          onOpenInvoice={onOpenInvoice}
        />
      ))}
    </div>
  );
}
