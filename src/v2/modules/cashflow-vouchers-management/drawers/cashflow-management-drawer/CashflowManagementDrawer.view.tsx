import * as React from "react";
import { ArrowRightLeft, Link2, Paperclip } from "lucide-react";
import {
  CashflowVoucherDetailPane,
  type CashflowDetailSubTab,
} from "@/v2/core/cashflow-vouchers";
import { V2AttachmentsPanel } from "@/v2/shared/components";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";
import {
  CASHFLOW_MANAGEMENT_MAX_FILES,
  cashflowManagementFilesApi,
} from "../../api/cashflowManagementFilesApi";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { CashflowDrawerDocumentsPanel } from "./CashflowManagementDrawer.documents";
import type { CashflowDrawerNav } from "./CashflowManagementDrawer.nav.hook";
import type { CashflowDrawerNetoffState } from "./CashflowManagementDrawer.netoff.hook";
import {
  CashflowDrawerLinksPanel,
  CashflowDrawerNetoffPanel,
} from "./CashflowManagementDrawer.panels";
import { buildCashflowInfoRows } from "./CashflowManagementDrawer.rows";

export interface CashflowDrawerViewProps {
  record: CashflowManagementDetail;
  nav: CashflowDrawerNav;
  netoff: CashflowDrawerNetoffState;
  canUpdate: boolean;
  canReadInvoices: boolean;
  attachmentCount: number;
  onGoToPartnerEdit?: () => void;
}

/** Cột trái khi xem: thông tin giao dịch, rồi tab con Cấn trừ, Liên kết, Đính kèm. */
export const CashflowDrawerView: React.FC<CashflowDrawerViewProps> = ({
  record,
  nav,
  netoff,
  canUpdate,
  canReadInvoices,
  attachmentCount,
  onGoToPartnerEdit,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.cashflowManagement.drawer.${key}`);
  const countOf = (kind: "LINK" | "NET_OFF") =>
    record.linkedInvoices.filter((i) => i.kind === kind).length;
  const linkedInvoices = canReadInvoices
    ? countOf("LINK")
    : record.linkedInvoices.length;

  const tabs: CashflowDetailSubTab[] = [
    ...(canReadInvoices
      ? [
          {
            key: "netoff",
            label: k("tabNetoff"),
            icon: ArrowRightLeft,
            badgeCount: countOf("NET_OFF"),
            content: (
              <CashflowDrawerNetoffPanel
                record={record}
                canUpdate={canUpdate}
                netoff={netoff}
                onGoToPartnerEdit={onGoToPartnerEdit}
              />
            ),
          },
        ]
      : []),
    {
      key: "documents",
      label: k("tabLinks"),
      icon: Link2,
      badgeCount: linkedInvoices + record.linkedGarageVouchers.length,
      content: (
        <div className="flex flex-col gap-3">
          <CashflowDrawerLinksPanel
            record={record}
            canUpdate={canUpdate}
            canReadInvoices={canReadInvoices}
          />
          <CashflowDrawerDocumentsPanel recordId={record.id} />
        </div>
      ),
    },
    {
      key: "attachments",
      label: k("tabAttachments"),
      icon: Paperclip,
      badgeCount: attachmentCount,
      content: (
        <V2AttachmentsPanel
          api={cashflowManagementFilesApi(record.id)}
          canEdit={canUpdate}
          maxFiles={CASHFLOW_MANAGEMENT_MAX_FILES}
        />
      ),
    },
  ];

  return (
    <CashflowVoucherDetailPane
      info={<V2DrawerInfoGrid rows={buildCashflowInfoRows(t, record)} />}
      tabs={tabs}
      activeKey={nav.sub}
      onTabChange={nav.onTabChange}
    />
  );
};
CashflowDrawerView.displayName = "CashflowDrawerView";
