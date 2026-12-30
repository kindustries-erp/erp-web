import * as React from "react";
import {
  InvoiceShapeDetailDrawer,
  type InvoiceDetailTabKey,
  type InvoiceShapeDetailDrawerProps,
} from "@/v2/core/invoices";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { isForbiddenError } from "@/v2/shared/utils/v2ApiError";
import { InvoiceMatchDrawer } from "./adjustment-match/InvoiceMatchDrawer";
import { InvoiceExportExcelDrawer } from "./export-excel/InvoiceExportExcelDrawer";
import { InvoiceDrawerNetoffTab } from "./InvoiceDrawerNetoffTab";
import { InvoiceDrawerVoucherLinks } from "./InvoiceDrawerVoucherLinks";
import { buildInvoiceDrawerPanels } from "./panels/buildInvoiceDrawerPanels";
import { openInvoiceDocument } from "./panels/openInvoiceDocument";
import { useInvoiceDrawerMenu } from "./panels/useInvoiceDrawerMenu";
import { useInvoiceHistory } from "./panels/useInvoiceHistory";
import { InvoiceOriginalPdfPanel } from "./original-pdf/InvoiceOriginalPdfPanel";
import { useInvoiceDrawerItems } from "./useInvoiceDrawerItems";
import { useInvoiceMatching } from "./useInvoiceMatching";
import { useInvoiceNetoff } from "./useInvoiceNetoff";
import { useInvoiceVoucherLinks } from "./useInvoiceVoucherLinks";

/**
 * Drawer hóa đơn ghép dữ liệu của module: bút toán, chứng từ liên kết, cấn trừ (không có quyền
 * xem dòng tiền thì ẩn phần cấn trừ), ghép hóa đơn điều chỉnh, hóa đơn cùng đối tác, lịch sử và PDF gốc.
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
    | "matching"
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
  const matching = useInvoiceMatching(invoice, canEditInvoice);
  const menu = useInvoiceDrawerMenu(invoice, canEditInvoice);

  return (
    <>
      <InvoiceShapeDetailDrawer
        {...props}
        onTabChange={setTab}
        itemsState={itemsState}
        onOpenInvoice={openInvoiceDocument}
        matching={matching.actions}
        menuItems={menu.items}
        panels={
          invoice
            ? buildInvoiceDrawerPanels(invoice, history, matching.openMatching)
            : undefined
        }
        originalPdfSection={
          props.invoice ? (
            <InvoiceOriginalPdfPanel
              invoice={props.invoice}
              active={tab === "documents"}
              canEdit={canEditInvoice}
            />
          ) : undefined
        }
        netoffTab={
          !invoice || isForbiddenError(netoff.detail.error)
            ? undefined
            : {
                content: (
                  <InvoiceDrawerNetoffTab
                    invoice={invoice}
                    netoff={netoff}
                    canUpdate={canUpdate}
                  />
                ),
                count: netoff.detail.data?.items.length,
                links: (
                  <InvoiceDrawerVoucherLinks
                    links={links}
                    canUpdate={canUpdate}
                  />
                ),
                linksCount: links.linked.length,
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
      {matching.drawerOpen && invoice && (
        <InvoiceMatchDrawer
          onClose={matching.close}
          scope={{ direction: invoice.direction, taxCode: invoice.taxCode }}
          focusId={invoice.id}
        />
      )}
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
