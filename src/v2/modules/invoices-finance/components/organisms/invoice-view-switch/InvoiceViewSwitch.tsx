import * as React from "react";
import { FileText, List, Package, type LucideIcon } from "lucide-react";
import type { InvoiceDirection } from "@/v2/core/invoices";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2PageTabs } from "@/v2/shared/components/molecules/v2-tab-panel";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import {
  invoiceViewTabKey,
  type InvoiceViewKind,
} from "../../../domain/invoiceView.rule";

export interface InvoiceViewSwitchProps {
  direction: InvoiceDirection;
  view: InvoiceViewKind;
  /** Nút đi kèm cách xem (xuất Excel) */
  children?: React.ReactNode;
}

/**
 * Nút ba nấc ở đầu tab mua vào / bán ra: theo hóa đơn, theo dòng hàng, theo mặt hàng.
 * Kiểu nút giống bộ chọn Garage/OJ của trang Phiếu dịch vụ. Mỗi nấc là một tab riêng trên URL nhưng dùng chung một chip của trang (`groupWith`).
 */
export const InvoiceViewSwitch: React.FC<InvoiceViewSwitchProps> = ({
  direction,
  view,
  children,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const page = useV2PageTabs();
  if (!page?.selectTab) return <>{children}</>;
  const tab = (kind: InvoiceViewKind, label: string, icon: LucideIcon) => ({
    key: invoiceViewTabKey(direction, kind),
    label,
    // Điện thoại bỏ biểu tượng để đủ ba nút trong màn hình
    icon: isMobile ? undefined : icon,
    alwaysShowIcon: true,
  });
  return (
    <div className="flex items-center gap-2">
      <V2TabBar
        variant={V2TabBarVariant.SUB}
        ariaLabel={t("v2.invoices.lineViews.label", "Cách xem hóa đơn")}
        activeTabKey={invoiceViewTabKey(direction, view)}
        onTabChange={page.selectTab}
        data-testid="invoice-view-switch"
        tabs={[
          tab(
            "invoices",
            t("v2.invoices.lineViews.byInvoice", "Theo hóa đơn"),
            FileText,
          ),
          tab(
            "lines",
            t("v2.invoices.lineViews.byLine", "Theo dòng hàng"),
            List,
          ),
          tab(
            "items",
            t("v2.invoices.lineViews.byItem", "Theo mặt hàng"),
            Package,
          ),
        ]}
        className="pb-0"
      />
      {children}
    </div>
  );
};
InvoiceViewSwitch.displayName = "InvoiceViewSwitch";
