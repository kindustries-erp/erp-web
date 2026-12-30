import * as React from "react";
import { FileText, History, Users } from "lucide-react";
import type { V2TabItemData } from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import type { InvoiceDetailTabKey, InvoiceRow } from "../domain/invoice.types";
import { InvoiceDetailPane } from "./InvoiceDetailPane";
import { InvoiceDrawerSidePanel } from "./InvoiceDrawerSidePanel";
import { InvoiceLinkedPane } from "./InvoiceLinkedPane";
import { InvoicePartnerPane } from "./InvoicePartnerPane";
import type { InvoiceDrawerState } from "./InvoiceShapeDetailDrawer.hook";
import type { InvoiceShapeDetailDrawerProps } from "./InvoiceShapeDetailDrawer.type";

const K = "v2.invoices.detail";

type InvoiceDrawerTabsInput = Pick<
  InvoiceShapeDetailDrawerProps,
  | "branchMap"
  | "netoffTab"
  | "panels"
  | "originalPdfSection"
  | "itemsState"
  | "onOpenInvoice"
  | "matching"
> &
  Required<Pick<InvoiceShapeDetailDrawerProps, "branchOptions">> & {
    invoice: InvoiceRow;
    state: InvoiceDrawerState;
    tab: InvoiceDetailTabKey;
    onTabChange: (tab: InvoiceDetailTabKey) => void;
  };

/** Ba tab chính của drawer hóa đơn; cột phải chỉ có ở tab Chi tiết. */
export function useInvoiceDrawerTabs({
  invoice,
  state,
  tab,
  onTabChange,
  branchOptions,
  branchMap,
  netoffTab,
  panels = {},
  originalPdfSection,
  itemsState,
  onOpenInvoice,
  matching,
}: InvoiceDrawerTabsInput): V2TabItemData[] {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const editing = state.drawerMode === "edit" && tab !== "netoff";
  const hasLinked = Boolean(panels.traceability || netoffTab);

  return [
    {
      key: "detail",
      label: t(`${K}.tabDetail`, "Chi tiết"),
      icon: FileText,
      content: (
        <InvoiceDetailPane
          invoice={invoice}
          tab={tab}
          onTabChange={onTabChange}
          lines={itemsState ?? { items: invoice.items }}
          api={state.api}
          attachmentCount={state.attachmentCount}
          accounting={panels.accounting}
          originalPdf={originalPdfSection}
          linked={
            hasLinked ? (
              <InvoiceLinkedPane
                view={state.linkedView}
                onViewChange={state.setLinkedView}
                diagram={panels.traceability}
                netoffTab={netoffTab}
              />
            ) : undefined
          }
        />
      ),
      // Mobile không có nút thu gọn: tab tài liệu bỏ cột phải, trừ khi đang sửa.
      hideRightPanel: isMobile && tab === "documents" && !editing,
      rightPanel: (
        <InvoiceDrawerSidePanel
          invoice={invoice}
          state={state}
          editing={editing}
          branchOptions={branchOptions}
          branchMap={branchMap}
          hasOriginalPdf={Boolean(originalPdfSection)}
          onOpenDocuments={() => onTabChange("documents")}
          onOpenInvoice={onOpenInvoice}
          matching={matching}
        />
      ),
    },
    {
      key: "partner",
      label:
        invoice.direction === "OUT"
          ? t(`${K}.tabByCustomer`, "Chi tiết theo Khách hàng")
          : t(`${K}.tabBySupplier`, "Chi tiết theo Nhà cung cấp"),
      icon: Users,
      hideRightPanel: true,
      content: (
        <InvoicePartnerPane
          invoice={invoice}
          tab={tab}
          onTabChange={onTabChange}
          invoices={panels.partnerInvoices}
          lines={panels.partnerLines}
          debt={panels.partnerDebt}
        />
      ),
    },
    ...(panels.history
      ? [
          {
            key: "history",
            label: t(`${K}.tabHistory`, "Lịch sử & Kiểm duyệt"),
            icon: History,
            badgeCount: panels.historyCount || undefined,
            hideRightPanel: true,
            content: panels.history,
          },
        ]
      : []),
  ];
}
