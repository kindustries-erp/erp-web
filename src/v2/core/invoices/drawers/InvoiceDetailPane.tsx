import * as React from "react";
import { BookOpen, ListOrdered, Link2, Paperclip } from "lucide-react";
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
import { InvoicePartiesSection } from "../components/organisms/invoice-parties";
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
  /** Thanh PDF gốc, nằm trên danh sách tài liệu */
  originalPdf?: React.ReactNode;
}

/** Cột trái của tab Chi tiết: hai bên của hóa đơn, rồi một hàng tab con. */
export const InvoiceDetailPane: React.FC<InvoiceDetailPaneProps> = ({
  invoice,
  tab,
  onTabChange,
  lines,
  api,
  attachmentCount,
  accounting,
  linked,
  originalPdf,
}) => {
  const { t } = useV2Translation();
  const sub = subTabOf(tab);

  const subTabs: V2TabItemData[] = [
    {
      key: SUB_TAB_KEY.lines,
      label: t(`${K}.subLines`, "Dòng hàng"),
      icon: ListOrdered,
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
    {
      key: SUB_TAB_KEY.documents,
      label: t(`${K}.subDocuments`, "Tài liệu & PDF"),
      icon: Paperclip,
      badgeCount: attachmentCount,
    },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <InvoicePartiesSection invoice={invoice} />
      <V2TabBar
        variant={V2TabBarVariant.UNDERLINE}
        tabs={subTabs}
        activeTabKey={SUB_TAB_KEY[sub]}
        onTabChange={(key) => onTabChange(key as InvoiceDetailTabKey)}
        ariaLabel={t(`${K}.subTabsLabel`, "Nội dung chi tiết hóa đơn")}
      />
      {sub === "lines" && (
        <InvoiceItemsSection invoice={invoice} state={lines} />
      )}
      {sub === "documents" && (
        <div className="flex min-w-0 flex-col gap-3">
          {originalPdf}
          <InvoiceAttachmentsTab api={api} />
        </div>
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
