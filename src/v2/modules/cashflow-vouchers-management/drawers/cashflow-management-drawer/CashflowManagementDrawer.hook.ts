import * as React from "react";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2OwnerFilesQuery } from "@/v2/shared/files";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import "../../cashflowManagement.locale";
import { cashflowManagementFilesApi } from "../../api/cashflowManagementFilesApi";
import { useCashflowManagementDetailQuery } from "../../api/queries/useCashflowManagementQueries";
import {
  cashflowRecordFormValues,
  useCashflowFormNav,
} from "../cashflow-voucher-form";
import { buildCashflowDrawerActions } from "./CashflowManagementDrawer.actions";
import { useCashflowDrawerLabels } from "./CashflowManagementDrawer.labels.hook";
import type { CashflowDrawerTab } from "./cashflowDrawerTabs.rule";
import { useCashflowDrawerNav } from "./CashflowManagementDrawer.nav.hook";
import { useCashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff.hook";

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
  const nav = useCashflowDrawerNav(
    record?.id ?? "",
    canReadInvoices,
    initialTab,
  );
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
    active: nav.main === "detail" && nav.sub === "netoff",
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
    nav,
    labels,
    netoff,
    canUpdate,
    mobileEdit: isMobile ? edit : undefined,
    onCancel: () => (labels.dirty ? setDiscarding(true) : labels.stop()),
  });
  const filesApi = React.useMemo(
    () => cashflowManagementFilesApi(record?.id ?? "_"),
    [record?.id],
  );
  const attachmentCount =
    useV2OwnerFilesQuery(filesApi, !!record).data?.items.length ?? 0;
  /** Giá trị của form khi đang sửa, `null` khi xem. */
  const form =
    record && labels.draft
      ? cashflowRecordFormValues(record, labels.draft)
      : null;
  const formNav = useCashflowFormNav({ form, attachmentCount });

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
    attachmentCount,
    form,
    formNav,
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
