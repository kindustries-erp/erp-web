import * as React from "react";
import type { InvoiceDirection } from "@/v2/core/invoices";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2PageTabs } from "@/v2/shared/components/molecules/v2-tab-panel";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  invoiceViewTabKey,
  type InvoiceViewKind,
} from "../../../domain/invoiceView.rule";

export interface InvoiceViewSwitchProps {
  direction: InvoiceDirection;
  view: InvoiceViewKind;
  /** Nút và ghi chú đi kèm cách xem; màn hẹp thì xuống hàng dưới */
  children?: React.ReactNode;
}

/**
 * Nút ba nấc ở đầu tab mua vào / bán ra: theo hóa đơn, theo dòng hàng, theo mặt hàng.
 * Mỗi nấc là một tab riêng trên URL nhưng dùng chung một chip của trang (`groupWith`).
 */
export const InvoiceViewSwitch: React.FC<InvoiceViewSwitchProps> = ({
  direction,
  view,
  children,
}) => {
  const { t } = useV2Translation();
  const page = useV2PageTabs();
  if (!page?.selectTab) return <>{children}</>;
  const tab = (kind: InvoiceViewKind, label: string) => ({
    key: invoiceViewTabKey(direction, kind),
    label,
  });
  return (
    <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto">
      <V2TabBar
        variant={V2TabBarVariant.BUTTON_GROUP}
        ariaLabel={t("v2.invoices.lineViews.label", "Cách xem hóa đơn")}
        activeTabKey={invoiceViewTabKey(direction, view)}
        onTabChange={page.selectTab}
        data-testid="invoice-view-switch"
        tabs={[
          tab("invoices", t("v2.invoices.lineViews.byInvoice", "Theo hóa đơn")),
          tab("lines", t("v2.invoices.lineViews.byLine", "Theo dòng hàng")),
          tab("items", t("v2.invoices.lineViews.byItem", "Theo mặt hàng")),
        ]}
        className="max-w-full"
      />
      {children}
    </div>
  );
};
InvoiceViewSwitch.displayName = "InvoiceViewSwitch";
