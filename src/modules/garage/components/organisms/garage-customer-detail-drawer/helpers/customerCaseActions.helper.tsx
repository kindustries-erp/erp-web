import React from "react";
import { KGARA_SYNC_UI_ENABLED } from "@/v2/shared/constants";
import type { ActionDropdownItem } from "@/shared/components/ActionDropdown";
import {
  Eye,
  Pencil,
  Scale,
  Receipt,
  RefreshCw,
  Copy,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { getCasePayableAmount } from "../../../../utils/garageCasePayable";

export interface CaseCashflowParams {
  voucherType: "RECEIPT" | "PAYMENT";
  caseId: string;
  licensePlate?: string;
  partnerName?: string;
  amount?: number;
}

export interface CaseActionCallbacks {
  onOpenCaseDetail: (caseCode: string, editMode?: boolean) => void;
  onOpenSettlementModal: (c: any) => void;
  onOpenInvoiceLinkingModal: (c: any) => void;
  onSyncFromKgara?: (caseId: string) => void;
  onCreateCashflow?: (params: CaseCashflowParams) => void;
}

export function buildCustomerCaseRowActions(
  row: any,
  callbacks: CaseActionCallbacks,
  t: (key: string, fallback: string) => string,
  debtType?: "receivables" | "payables",
): ActionDropdownItem[] {
  const caseCode = row.soChungTu || row.id;

  const handleCopy = () => {
    if (!caseCode) return;
    void navigator.clipboard.writeText(caseCode);
    toast.success(t("common:copied", "Đã sao chép vào bộ nhớ tạm"));
  };

  const thuAmount = Number(row.tienCoThue) || 0;
  const chiAmount = getCasePayableAmount(row);

  return [
    {
      groupLabel: t("common:view", "Xem & Tra cứu"),
      items: [
        {
          label: t("customers.actions.viewCase", "Xem chi tiết vụ việc"),
          icon: <Eye className="w-4 h-4 text-primary" />,
          onClick: () => callbacks.onOpenCaseDetail(caseCode, false),
        },
        {
          label: t("customers.actions.editCase", "Chỉnh sửa vụ việc..."),
          icon: (
            <Pencil className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          ),
          onClick: () => callbacks.onOpenCaseDetail(caseCode, true),
        },
        {
          label:
            debtType === "payables"
              ? t(
                  "payables.actions.settlePayable",
                  "Cấn trừ chi phí / Phiếu chi...",
                )
              : t("customers.actions.settlement", "Cấn trừ phiếu thu..."),
          icon: (
            <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          ),
          onClick: () => callbacks.onOpenSettlementModal(row),
        },
        {
          label: t("customers.actions.linkInvoice", "Ghép nối hóa đơn VAT..."),
          icon: (
            <Receipt className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          ),
          onClick: () => callbacks.onOpenInvoiceLinkingModal(row),
        },
      ],
    },
    ...(callbacks.onCreateCashflow
      ? [
          {
            groupLabel: t("debts.actions.cashflowGroup", "PHIẾU THU / CHI"),
            items: [
              {
                label: t(
                  "debts.actions.createReceiptForCase",
                  "Tạo phiếu thu vụ việc...",
                ),
                icon: <ArrowDownLeft className="w-4 h-4 text-emerald-600" />,
                onClick: () =>
                  callbacks.onCreateCashflow?.({
                    voucherType: "RECEIPT",
                    caseId: row.id,
                    licensePlate: row.bienSoXe,
                    partnerName: row.khachHangName,
                    amount: thuAmount > 0 ? thuAmount : undefined,
                  }),
              },
              {
                label: t(
                  "debts.actions.createPaymentForCase",
                  "Tạo phiếu chi vụ việc...",
                ),
                icon: <ArrowUpRight className="w-4 h-4 text-rose-600" />,
                onClick: () =>
                  callbacks.onCreateCashflow?.({
                    voucherType: "PAYMENT",
                    caseId: row.id,
                    licensePlate: row.bienSoXe,
                    amount: chiAmount > 0 ? chiAmount : undefined,
                  }),
              },
            ],
          },
        ]
      : []),
    {
      groupLabel: t("common:utility", "Tiện ích"),
      items: [
        ...(KGARA_SYNC_UI_ENABLED && callbacks.onSyncFromKgara && row.id
          ? [
              {
                label: t("customers.actions.syncKgara", "Đồng bộ lại từ KGara"),
                icon: <RefreshCw className="w-4 h-4 text-muted-foreground" />,
                onClick: () => callbacks.onSyncFromKgara?.(row.id),
              },
            ]
          : []),
        {
          label: t("common:copyCode", "Sao chép mã chứng từ"),
          icon: <Copy className="w-4 h-4 text-muted-foreground" />,
          onClick: handleCopy,
        },
      ],
    },
  ];
}
