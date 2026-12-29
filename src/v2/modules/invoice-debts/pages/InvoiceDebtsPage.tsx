import { Scale } from "lucide-react";
import { useV2PageTabs } from "@/v2/shared/components/molecules/v2-tab-panel";
import { V2PermissionGate } from "@/v2/shared/components/organisms/v2-permission-gate";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { InvoiceDebt } from "../domain/entities/invoiceDebt";
import { PartnerDebtDrawer } from "../drawers/partner-debt-drawer";
import { InvoiceDebtsFilters } from "./InvoiceDebtsFilters";
import {
  useInvoiceDebtsPage,
  type InvoiceDebtsPageState,
} from "./useInvoiceDebtsPage";
import {
  PENDING_INVOICES_TAB,
  useInvoiceDebtsTabs,
} from "./useInvoiceDebtsTabs";
import "../invoiceDebts.locale";

const K = "v2.invoiceDebts";

function InvoiceDebtsContent() {
  const state = useInvoiceDebtsPage();
  const { t } = state;

  const tabs = useInvoiceDebtsTabs(state);

  return (
    <V2ModulePage<InvoiceDebt>
      title={t(`${K}.title`, "Công nợ")}
      description={t(
        `${K}.description`,
        "Công nợ phải thu, phải trả theo đối tác trên sổ cái 131/331, gồm cả khoản không hóa đơn; đối chiếu với hóa đơn",
      )}
      icon={<Scale className="h-4 w-4" />}
      tabs={tabs}
      actions={<InvoiceDebtsActions state={state} />}
      overlays={
        <PartnerDebtDrawer target={state.drawer} onClose={state.closeDrawer} />
      }
    />
  );
}

/** Bộ lọc của trang; tab Chờ hóa đơn không dùng. */
function InvoiceDebtsActions({ state }: { state: InvoiceDebtsPageState }) {
  const page = useV2PageTabs();
  return page?.activeTab === PENDING_INVOICES_TAB ? null : (
    <InvoiceDebtsFilters state={state} />
  );
}

export function InvoiceDebtsPage() {
  return (
    <V2PermissionGate
      permission={[
        {
          collection: V2ErpResource.INVOICE_DEBTS,
          action: V2ErpAction.READ,
        },
        {
          collection: V2ErpResource.INVOICES,
          action: V2ErpAction.READ,
        },
      ]}
    >
      <InvoiceDebtsContent />
    </V2PermissionGate>
  );
}
