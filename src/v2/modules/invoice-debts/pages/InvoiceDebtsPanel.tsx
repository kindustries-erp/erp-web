import * as React from "react";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { V2PageTabsContext } from "@/v2/shared/components/molecules/v2-tab-panel";
import { V2ModuleListTable } from "@/v2/shared/components/templates/v2-module-page";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import { InvoiceDebtsBranchContext } from "../api/useInvoiceDebtsSource";
import type { InvoiceDebt } from "../domain/entities/invoiceDebt";
import { PartnerDebtDrawer } from "../drawers/partner-debt-drawer";
import { InvoiceDebtsFilters } from "./InvoiceDebtsFilters";
import { useInvoiceDebtsPage } from "./useInvoiceDebtsPage";
import {
  PENDING_INVOICES_TAB,
  useInvoiceDebtsTabs,
} from "./useInvoiceDebtsTabs";
import "../invoiceDebts.locale";

export interface InvoiceDebtsPanelProps {
  /** Chi nhánh khóa cho mọi request của phần này. */
  branchId: string;
  /** Khóa tab chủ quản: bộ lọc và phần đang xem nằm trên URL dưới tiền tố `<tabKey>.`. */
  tabKey: string;
}

function InvoiceDebtsPanelContent({ tabKey }: { tabKey: string }) {
  const state = useInvoiceDebtsPage();
  const { t } = state;
  const prefix = `${tabKey}.`;
  const tabs = useInvoiceDebtsTabs(state, {
    keyPrefix: prefix,
    tableIdPrefix: `erp-invoice-debts-${tabKey}`,
  });
  // URL chỉ để giữ khi tải lại: rời tab thì khung cất tham số đi, phần đang xem không được nhảy về đầu.
  const [param, setParam] = useV2UrlParam(`${prefix}view`);
  const [view, setView] = React.useState(param);
  const active = tabs.find((tab) => tab.key === `${prefix}${view}`) ?? tabs[0];

  return (
    <V2Stack grow className="gap-2" data-testid="invoice-debts-panel">
      <V2Text as="p" variant="caption" color="muted">
        {t(
          "v2.invoiceDebts.panelHint",
          "Số trên sổ cái 131/331, để kế toán đối chiếu. Công nợ theo phiếu xem ở hai tab Công nợ.",
        )}
      </V2Text>
      <V2Stack className="flex-row flex-wrap items-center justify-between gap-3">
        <V2TabBar
          variant={V2TabBarVariant.SUB}
          ariaLabel={t("v2.invoiceDebts.title", "Công nợ")}
          activeTabKey={active.key}
          onTabChange={(key) => {
            const next = key.slice(prefix.length);
            setView(next);
            setParam(next);
          }}
          className="pb-0"
          tabs={tabs.map(({ key, label }) => ({ key, label }))}
        />
        {active.key !== `${prefix}${PENDING_INVOICES_TAB}` && (
          <InvoiceDebtsFilters state={state} />
        )}
      </V2Stack>
      <V2Stack grow>
        {active.kind === "dashboard" ? (
          active.content
        ) : (
          <V2ModuleListTable<InvoiceDebt> key={active.key} tab={active} />
        )}
      </V2Stack>
      {/* Bảng trong drawer giữ thanh công cụ tại chỗ, không đẩy lên header của trang. */}
      <V2PageTabsContext.Provider value={null}>
        <PartnerDebtDrawer target={state.drawer} onClose={state.closeDrawer} />
      </V2PageTabsContext.Provider>
    </V2Stack>
  );
}

/** Công nợ sổ cái 131/331 của một chi nhánh, nhúng làm một tab của trang khác. Quyền do trang chủ quản kiểm. */
export function InvoiceDebtsPanel({
  branchId,
  tabKey,
}: InvoiceDebtsPanelProps) {
  return (
    <InvoiceDebtsBranchContext.Provider value={branchId}>
      <InvoiceDebtsPanelContent tabKey={tabKey} />
    </InvoiceDebtsBranchContext.Provider>
  );
}
