import * as React from "react";
import {
  InvoiceShapeDetailDrawer,
  type InvoiceShapeDetailDrawerProps,
} from "@/v2/core/invoices";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { isForbiddenError } from "@/v2/shared/utils/v2ApiError";
import { InvoiceDrawerNetoffTab } from "./InvoiceDrawerNetoffTab";
import { useInvoiceNetoff } from "./useInvoiceNetoff";
import { useInvoiceVoucherLinks } from "./useInvoiceVoucherLinks";

/** Drawer hóa đơn kèm tab Cấn trừ & liên kết; không có quyền xem dòng tiền thì ẩn tab. */
export function InvoiceDrawerWithNetoff(
  props: Omit<InvoiceShapeDetailDrawerProps, "netoffTab" | "onTabChange">,
) {
  const { t } = useV2Translation();
  const initialTab = props.initialTab ?? "info";
  const targetId = props.invoice?.id ?? props.invoiceId ?? "";
  const [tab, setTab] = React.useState<string>(initialTab);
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
  const active = Boolean(props.invoice) && tab === "netoff";
  const netoff = useInvoiceNetoff(targetId, canUpdate, active);
  const links = useInvoiceVoucherLinks(targetId, canUpdate, active);
  const lines = netoff.draft.lines.length;

  return (
    <InvoiceShapeDetailDrawer
      {...props}
      onTabChange={setTab}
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
  );
}
