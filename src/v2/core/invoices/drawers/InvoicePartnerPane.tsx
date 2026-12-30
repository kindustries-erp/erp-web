import * as React from "react";
import { BarChart3, FileText, ListOrdered } from "lucide-react";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceDetailTabKey, InvoiceRow } from "../domain/invoice.types";
import { InvoicePartiesSection } from "../components/organisms/invoice-parties";

const K = "v2.invoices";

export interface InvoicePartnerPaneProps {
  invoice: InvoiceRow;
  tab: InvoiceDetailTabKey;
  onTabChange: (tab: InvoiceDetailTabKey) => void;
  invoices?: React.ReactNode;
  lines?: React.ReactNode;
  debt?: React.ReactNode;
}

/** Tab theo đối tác: thông tin hai bên, rồi hóa đơn, bảng kê dòng hàng hoặc phân tích công nợ. */
export const InvoicePartnerPane: React.FC<InvoicePartnerPaneProps> = ({
  invoice,
  tab,
  onTabChange,
  invoices,
  lines,
  debt,
}) => {
  const { t } = useV2Translation();
  const tabs = [
    {
      key: "partner",
      label:
        invoice.direction === "OUT"
          ? t(`${K}.partnerInvoices.titleOut`, "Hóa đơn cùng khách hàng")
          : t(`${K}.partnerInvoices.titleIn`, "Hóa đơn cùng nhà cung cấp"),
      icon: FileText,
      content: invoices,
    },
    {
      key: "partnerLines",
      label: t(`${K}.partnerLines.title`, "Bảng kê HHDV"),
      icon: ListOrdered,
      content: lines,
    },
    {
      key: "partnerDebt",
      label: t(`${K}.partnerDebt.title`, "Phân tích công nợ"),
      icon: BarChart3,
      content: debt,
    },
  ].filter((item) => Boolean(item.content));
  const active = tabs.find((item) => item.key === tab) ?? tabs[0];
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <InvoicePartiesSection invoice={invoice} />
      {tabs.length > 1 && (
        <V2TabBar
          variant={V2TabBarVariant.UNDERLINE}
          tabs={tabs.map(({ key, label, icon }) => ({ key, label, icon }))}
          activeTabKey={active.key}
          onTabChange={(key) => onTabChange(key as InvoiceDetailTabKey)}
          ariaLabel={t(
            `${K}.partnerInvoices.tabsLabel`,
            "Dữ liệu theo đối tác",
          )}
        />
      )}
      {active?.content}
    </div>
  );
};
InvoicePartnerPane.displayName = "InvoicePartnerPane";
