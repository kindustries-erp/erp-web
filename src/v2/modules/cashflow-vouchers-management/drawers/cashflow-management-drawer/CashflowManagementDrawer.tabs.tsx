import * as React from "react";
import type { V2TabItemData } from "@/v2/shared/components/molecules/v2-tab-bar";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { CashflowDrawerDocumentsPanel } from "./CashflowManagementDrawer.documents";
import {
  CashflowDrawerHistoryPanel,
  CashflowDrawerLinksPanel,
  CashflowDrawerNetoffPanel,
} from "./CashflowManagementDrawer.panels";
import type { CashflowDrawerNetoffState } from "./CashflowManagementDrawer.netoff.hook";

export interface CashflowDrawerTabsInput {
  /** `t` của nhóm `v2.cashflowManagement.drawer`. */
  k: (key: string) => string;
  record: CashflowManagementDetail;
  canUpdate: boolean;
  canReadInvoices: boolean;
  netoff: CashflowDrawerNetoffState;
  onGoToPartnerEdit?: () => void;
  /** Nội dung tab đầu: thông tin giao dịch và nhãn quản lý. */
  summary: React.ReactNode;
  /** Bọc nội dung mỗi tab (thanh bước trên mobile, gốc để cuộn tới mục). */
  pane: (content: React.ReactNode) => React.ReactNode;
}

/**
 * Bốn tab chính: chi tiết, cấn trừ & liên kết, sơ đồ chứng từ, lịch sử (cần quyền xem hóa đơn).
 * Sơ đồ luôn có vì API tự che chứng từ ngoài quyền.
 */
export function buildCashflowDrawerTabs({
  k,
  record,
  canUpdate,
  canReadInvoices,
  netoff,
  onGoToPartnerEdit,
  summary,
  pane,
}: CashflowDrawerTabsInput): V2TabItemData[] {
  const detail = record.sourceType === "CASH" ? "tabCash" : "tabBank";
  return [
    { key: "detail", label: k(detail), content: pane(summary) },
    {
      key: "netoff",
      label: k(canReadInvoices ? "tabNetoff" : "tabLinks"),
      content: pane(
        <>
          {canReadInvoices && (
            <CashflowDrawerNetoffPanel
              record={record}
              canUpdate={canUpdate}
              netoff={netoff}
              onGoToPartnerEdit={onGoToPartnerEdit}
            />
          )}
          <CashflowDrawerLinksPanel
            record={record}
            canUpdate={canUpdate}
            canReadInvoices={canReadInvoices}
          />
        </>,
      ),
    },
    {
      key: "documents",
      label: k("tabDocuments"),
      content: pane(<CashflowDrawerDocumentsPanel recordId={record.id} />),
    },
    ...(canReadInvoices
      ? [
          {
            key: "history",
            label: k("tabHistory"),
            content: pane(<CashflowDrawerHistoryPanel recordId={record.id} />),
          },
        ]
      : []),
  ];
}
