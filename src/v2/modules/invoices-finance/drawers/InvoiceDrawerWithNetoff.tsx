import * as React from "react";
import {
  InvoiceShapeDetailDrawer,
  mainTabOf,
  type InvoiceDetailTabKey,
  type InvoiceShapeDetailDrawerProps,
} from "@/v2/core/invoices";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { isForbiddenError } from "@/v2/shared/utils/v2ApiError";
import { InvoiceExportExcelDrawer } from "./export-excel/InvoiceExportExcelDrawer";
import { InvoiceDrawerNetoffTab } from "./InvoiceDrawerNetoffTab";
import { InvoiceAccountingPanel } from "./panels/InvoiceAccountingPanel";
import { InvoiceHistoryPanel } from "./panels/InvoiceHistoryPanel";
import { InvoicePartnerDebtPanel } from "./panels/InvoicePartnerDebtPanel";
import { InvoicePartnerInvoicesPanel } from "./panels/InvoicePartnerInvoicesPanel";
import { InvoicePartnerLinesPanel } from "./panels/InvoicePartnerLinesPanel";
import { InvoiceTraceabilityPanel } from "./panels/InvoiceTraceabilityPanel";
import { openInvoiceDocument } from "./panels/openInvoiceDocument";
import { useInvoiceDrawerMenu } from "./panels/useInvoiceDrawerMenu";
import { useInvoiceHistory } from "./panels/useInvoiceHistory";
import { InvoiceOriginalPdfPanel } from "./original-pdf/InvoiceOriginalPdfPanel";
import { useInvoiceDrawerItems } from "./useInvoiceDrawerItems";
import { useInvoiceNetoff } from "./useInvoiceNetoff";
import { useInvoiceVoucherLinks } from "./useInvoiceVoucherLinks";

/**
 * Drawer hóa đơn ghép dữ liệu của module: bút toán, chứng từ liên kết, cấn trừ (không có quyền
 * xem dòng tiền thì ẩn phần cấn trừ), hóa đơn cùng đối tác, lịch sử và PDF gốc.
 */
export function InvoiceDrawerWithNetoff(
  props: Omit<
    InvoiceShapeDetailDrawerProps,
    | "netoffTab"
    | "onTabChange"
    | "itemsState"
    | "panels"
    | "menuItems"
    | "onOpenInvoice"
    | "originalPdfSection"
  >,
) {
  const { t } = useV2Translation();
  const initialTab = props.initialTab ?? "info";
  const targetId = props.invoice?.id ?? props.invoiceId ?? "";
  const [tab, setTab] = React.useState<InvoiceDetailTabKey>(initialTab);
  React.useEffect(() => setTab(initialTab), [initialTab, targetId]);
  const canBank = useV2HasPermission({
    collection: V2ErpResource.BANK_STATEMENTS,
    action: V2ErpAction.UPDATE,
  });
  const canCash = useV2HasPermission({
    collection: V2ErpResource.CASH_STATEMENTS,
    action: V2ErpAction.UPDATE,
  });
  const canUpdate = canBank || canCash;
  const canEditInvoice = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.UPDATE,
  });
  const active = Boolean(props.invoice) && tab === "netoff";
  const netoff = useInvoiceNetoff(targetId, canUpdate, active);
  const links = useInvoiceVoucherLinks(targetId, canUpdate, active);
  const lines = netoff.draft.lines.length;
  const itemsState = useInvoiceDrawerItems(props.invoice);
  const { invoice } = props;
  const history = useInvoiceHistory(invoice);
  const menu = useInvoiceDrawerMenu(invoice, canEditInvoice);

  return (
    <>
      <InvoiceShapeDetailDrawer
        {...props}
        onTabChange={setTab}
        itemsState={itemsState}
        onOpenInvoice={openInvoiceDocument}
        menuItems={menu.items}
        panels={
          invoice
            ? {
                accounting: <InvoiceAccountingPanel invoiceId={invoice.id} />,
                traceability: (
                  <InvoiceTraceabilityPanel invoiceId={invoice.id} />
                ),
                partnerInvoices: (
                  <InvoicePartnerInvoicesPanel
                    key={invoice.id}
                    invoice={invoice}
                  />
                ),
                partnerLines: (
                  <InvoicePartnerLinesPanel
                    key={invoice.id}
                    invoice={invoice}
                  />
                ),
                partnerDebt: (
                  <InvoicePartnerDebtPanel key={invoice.id} invoice={invoice} />
                ),
                history: <InvoiceHistoryPanel {...history} />,
                historyCount: history.items.length,
              }
            : undefined
        }
        originalPdfSection={
          props.invoice ? (
            <InvoiceOriginalPdfPanel
              invoice={props.invoice}
              active={mainTabOf(tab) === "detail"}
              canEdit={canEditInvoice}
            />
          ) : undefined
        }
        netoffTab={
          isForbiddenError(netoff.detail.error)
            ? undefined
            : {
                content: (
                  <InvoiceDrawerNetoffTab
                    netoff={netoff}
                    links={links}
                    canUpdate={canUpdate}
                  />
                ),
                actions:
                  netoff.open && lines
                    ? [
                        {
                          label: t("v2.netoff.submit"),
                          primary: true,
                          disabled: netoff.busy || !netoff.draft.summary.valid,
                          onClick: () => netoff.draft.setConfirming(true),
                        },
                      ]
                    : [],
                dirty: lines > 0,
              }
        }
      />
      {menu.exportOpen && invoice && (
        <InvoiceExportExcelDrawer
          onClose={menu.closeExport}
          baseQuery={{
            direction: invoice.direction,
            search: invoice.invoiceNo,
            date_from: invoice.invoiceDate || undefined,
            date_to: invoice.invoiceDate || undefined,
          }}
        />
      )}
    </>
  );
}
