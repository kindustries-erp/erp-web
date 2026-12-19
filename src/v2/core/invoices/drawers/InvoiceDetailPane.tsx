import * as React from "react";
import { BookOpen, FileText, Link2 } from "lucide-react";
import { V2Text } from "@/v2/shared/components";
import {
  V2TabBar,
  V2TabBarVariant,
  type V2TabItemData,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceDetailTabKey, InvoiceRow } from "../domain/invoice.types";
import {
  InvoiceItemsSection,
  type InvoiceItemsState,
} from "../components/organisms/invoice-items-section";
import { InvoiceAttachmentsTab } from "./InvoiceAttachmentsTab";
import { SUB_TAB_KEY, subTabOf } from "./invoiceDrawerTabs.rule";
import type { InvoiceDrawerState } from "./InvoiceShapeDetailDrawer.hook";

const K = "v2.invoices.detail";

export interface InvoiceDetailPaneProps {
  invoice: InvoiceRow;
  tab: InvoiceDetailTabKey;
  onTabChange: (tab: InvoiceDetailTabKey) => void;
  lines: InvoiceItemsState;
  api: InvoiceDrawerState["api"];
  attachmentCount?: number;
  accounting?: React.ReactNode;
  linked?: React.ReactNode;
}

/** Cột trái của tab Chi tiết: ba tab con, riêng tab hóa đơn có nút đổi bảng kê / tài liệu. */
export const InvoiceDetailPane: React.FC<InvoiceDetailPaneProps> = ({
  invoice,
  tab,
  onTabChange,
  lines,
  api,
  attachmentCount,
  accounting,
  linked,
}) => {
  const { t } = useV2Translation();
  const sub = subTabOf(tab);
  const showDocuments = tab === "documents";

  const subTabs: V2TabItemData[] = [
    {
      key: SUB_TAB_KEY.lines,
      label: t(`${K}.subLines`, "Chi tiết hóa đơn"),
      icon: FileText,
      badgeCount: lines.items?.length || undefined,
    },
    ...(accounting
      ? [
          {
            key: SUB_TAB_KEY.accounting,
            label: t(`${K}.subAccounting`, "Hạch toán"),
            icon: BookOpen,
          },
        ]
      : []),
    ...(linked
      ? [
          {
            key: SUB_TAB_KEY.linked,
            label: t(`${K}.subLinked`, "Chứng từ liên kết"),
            icon: Link2,
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <V2TabBar
        variant={V2TabBarVariant.UNDERLINE}
        tabs={subTabs}
        activeTabKey={SUB_TAB_KEY[sub]}
        onTabChange={(key) => onTabChange(key as InvoiceDetailTabKey)}
        ariaLabel={t(`${K}.subTabsLabel`, "Nội dung chi tiết hóa đơn")}
      />
      {sub === "lines" && (
        <>
          <V2TabBar
            variant={V2TabBarVariant.BUTTON_GROUP}
            className="self-start md:self-end"
            tabs={[
              {
                key: "info",
                label: t(`${K}.viewLines`, "Xem trước HĐ thuần"),
              },
              {
                key: "documents",
                label: t(`${K}.viewDocuments`, "Tài liệu & PDF"),
                badgeCount: attachmentCount,
              },
            ]}
            activeTabKey={showDocuments ? "documents" : "info"}
            onTabChange={(key) => onTabChange(key as InvoiceDetailTabKey)}
            ariaLabel={t(`${K}.viewLabel`, "Cách xem hóa đơn")}
          />
          {showDocuments ? (
            <InvoiceAttachmentsTab api={api} />
          ) : (
            <InvoiceItemsSection invoice={invoice} state={lines} />
          )}
        </>
      )}
      {sub === "accounting" && accounting}
      {sub === "linked" &&
        (linked ?? (
          <V2Text as="p" color="muted">
            {t(`${K}.noLinked`, "Chưa có chứng từ liên kết")}
          </V2Text>
        ))}
    </div>
  );
};
InvoiceDetailPane.displayName = "InvoiceDetailPane";
