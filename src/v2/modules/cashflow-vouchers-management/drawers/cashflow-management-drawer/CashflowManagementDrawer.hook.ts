import * as React from "react";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import "../../cashflowManagement.locale";
import { useCashflowManagementDetailQuery } from "../../api/queries/useCashflowManagementQueries";
import { buildCashflowDrawerActions } from "./CashflowManagementDrawer.actions";
import { useCashflowDrawerLabels } from "./CashflowManagementDrawer.labels.hook";
import {
  useCashflowDrawerNav,
  type CashflowDrawerTab,
} from "./CashflowManagementDrawer.nav.hook";
import { useCashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff.hook";
import { buildCashflowDrawerSteps } from "./CashflowManagementDrawer.steps";

/** Ghép dữ liệu, quyền, state sửa và nút footer của drawer dòng tiền. */
export function useCashflowManagementDrawer(
  recordId: string | null,
  onClose: () => void,
  initialTab: CashflowDrawerTab = "detail",
  initialMode: "view" | "edit" = "view",
) {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const detail = useCashflowManagementDetailQuery(recordId);
  const record = detail.data;
  const canUpdate = useV2HasPermission({
    collection:
      record?.sourceType === "CASH"
        ? V2ErpResource.CASH_STATEMENTS
        : V2ErpResource.BANK_STATEMENTS,
    action: V2ErpAction.UPDATE,
  });
  const canReadInvoices = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.READ,
  });
  const nav = useCashflowDrawerNav(record?.id ?? "", initialTab);
  const labels = useCashflowDrawerLabels(recordId);
  const autoEditRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (
      initialMode === "edit" &&
      canUpdate &&
      record &&
      !labels.editing &&
      autoEditRef.current !== record.id
    ) {
      autoEditRef.current = record.id;
      nav.onTabChange("detail");
      labels.start(record);
    }
    if (!recordId) {
      autoEditRef.current = null;
    }
  }, [initialMode, canUpdate, record, recordId, labels, nav]);
  const netoff = useCashflowDrawerNetoff({
    record,
    canUpdate,
    canReadInvoices,
    active: nav.tab === "netoff",
  });
  const [discarding, setDiscarding] = React.useState(false);

  const edit =
    canUpdate && record && !labels.editing
      ? () => {
          nav.onTabChange("detail");
          labels.start(record);
        }
      : undefined;
  const actions = buildCashflowDrawerActions({
    t,
    tab: nav.tab,
    labels,
    netoff,
    partnerId: record?.partnerId ?? null,
    canUpdate,
    mobileEdit: isMobile ? edit : undefined,
    onCancel: () => (labels.dirty ? setDiscarding(true) : labels.stop()),
  });
  const steps = record
    ? buildCashflowDrawerSteps({
        t,
        record,
        tab: nav.tab,
        canReadInvoices,
        netoffSource: netoff.detail.data?.source,
      })
    : [];

  return {
    detail,
    record,
    isMobile,
    canUpdate,
    canReadInvoices,
    nav,
    labels,
    netoff,
    edit,
    actions,
    // Một bước thì thanh bước không giúp gì.
    steps: steps.length > 1 ? steps : [],
    dirty: labels.dirty || netoff.dirty,
    discarding,
    cancelDiscard: () => setDiscarding(false),
    discard: () => {
      setDiscarding(false);
      labels.stop();
    },
    close: () => {
      labels.stop();
      netoff.reset();
      onClose();
    },
  };
}
