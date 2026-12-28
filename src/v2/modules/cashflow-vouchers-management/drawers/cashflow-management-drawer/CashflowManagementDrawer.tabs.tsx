import type * as React from "react";
import type { V2TabItemData } from "@/v2/shared/components/molecules/v2-tab-bar";
import { CashflowDrawerHistoryPanel } from "./CashflowManagementDrawer.panels";

export interface CashflowDrawerTabsInput {
  /** `t` của nhóm `v2.cashflowManagement.drawer`. */
  k: (key: string) => string;
  recordId: string;
  isCash: boolean;
  canReadInvoices: boolean;
  main: React.ReactNode;
  side: React.ReactNode;
}

/** Hai tab chính: Chi tiết (hai cột) và Lịch sử cấn trừ (cần quyền xem hóa đơn). */
export const buildCashflowDrawerTabs = ({
  k,
  recordId,
  isCash,
  canReadInvoices,
  main,
  side,
}: CashflowDrawerTabsInput): V2TabItemData[] => [
  {
    key: "detail",
    label: k(isCash ? "tabCash" : "tabBank"),
    content: main,
    rightPanel: side,
  },
  ...(canReadInvoices
    ? [
        {
          key: "history",
          label: k("tabHistory"),
          content: <CashflowDrawerHistoryPanel recordId={recordId} />,
        },
      ]
    : []),
];
