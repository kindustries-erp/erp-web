import * as React from "react";
import { FileText, ListOrdered } from "lucide-react";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceDetailTabKey, InvoiceRow } from "../domain/invoice.types";
import { InvoicePartnerInfoView } from "./InvoicePartnerInfoView";

const K = "v2.invoices";

export interface InvoicePartnerPaneProps {
  invoice: InvoiceRow;
  tab: InvoiceDetailTabKey;
  onTabChange: (tab: InvoiceDetailTabKey) => void;
  invoices?: React.ReactNode;
  lines?: React.ReactNode;
}

/** Tab theo đối tác: thông tin hai bên, rồi danh sách hóa đơn hoặc bảng kê dòng hàng. */
export const InvoicePartnerPane: React.FC<InvoicePartnerPaneProps> = ({
  invoice,
  tab,
  onTabChange,
  invoices,
  lines,
}) => {
  const { t } = useV2Translation();
  const showLines = tab === "partnerLines" && Boolean(lines);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <InvoicePartnerInfoView invoice={invoice} />
      {invoices && lines ? (
        <V2TabBar
          variant={V2TabBarVariant.UNDERLINE}
          tabs={[
            {
              key: "partner",
              label:
                invoice.direction === "OUT"
                  ? t(
                      `${K}.partnerInvoices.titleOut`,
                      "Hóa đơn cùng khách hàng",
                    )
                  : t(
                      `${K}.partnerInvoices.titleIn`,
                      "Hóa đơn cùng nhà cung cấp",
                    ),
              icon: FileText,
            },
            {
              key: "partnerLines",
              label: t(`${K}.partnerLines.title`, "Bảng kê HHDV"),
              icon: ListOrdered,
            },
          ]}
          activeTabKey={showLines ? "partnerLines" : "partner"}
          onTabChange={(key) => onTabChange(key as InvoiceDetailTabKey)}
          ariaLabel={t(
            `${K}.partnerInvoices.tabsLabel`,
            "Dữ liệu theo đối tác",
          )}
        />
      ) : null}
      {showLines ? lines : invoices}
    </div>
  );
};
InvoicePartnerPane.displayName = "InvoicePartnerPane";
