import * as React from "react";
import { ArrowRightLeft, Link2, Workflow } from "lucide-react";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../locales/invoices.locale";
import {
  resolveLinkedView,
  type InvoiceLinkedView,
} from "./invoiceDrawerTabs.rule";
import type { InvoiceDrawerNetoffTab } from "./InvoiceShapeDetailDrawer.type";

const K = "v2.invoices.detail.linkedView";

export interface InvoiceLinkedPaneProps {
  view: InvoiceLinkedView;
  onViewChange: (view: InvoiceLinkedView) => void;
  /** Sơ đồ chứng từ */
  diagram?: React.ReactNode;
  netoffTab?: InvoiceDrawerNetoffTab;
}

/** Tab con Chứng từ liên kết: mỗi lần một phần (sơ đồ, cấn trừ, liên kết tra cứu) để không phải cuộn. */
export const InvoiceLinkedPane: React.FC<InvoiceLinkedPaneProps> = ({
  view,
  onViewChange,
  diagram,
  netoffTab,
}) => {
  const { t } = useV2Translation();
  const parts = [
    {
      key: "diagram" as const,
      label: t(`${K}.diagram`, "Sơ đồ"),
      icon: Workflow,
      content: diagram,
    },
    {
      key: "netoff" as const,
      label: t(`${K}.netoff`, "Cấn trừ"),
      icon: ArrowRightLeft,
      badgeCount: netoffTab?.count || undefined,
      // Phiếu cấn đang nhập dở: nhắc khi đang xem phần khác.
      dot: netoffTab?.dirty,
      dotColor: "amber" as const,
      content: netoffTab?.content,
    },
    {
      key: "links" as const,
      label: t(`${K}.links`, "Liên kết tra cứu"),
      icon: Link2,
      badgeCount: netoffTab?.linksCount || undefined,
      content: netoffTab?.links,
    },
  ].filter((part) => Boolean(part.content));
  const active = resolveLinkedView(
    view,
    parts.map((part) => part.key),
  );

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {parts.length > 1 && (
        <V2TabBar
          variant={V2TabBarVariant.SUB}
          tabs={parts}
          activeTabKey={active}
          onTabChange={(key) => onViewChange(key as InvoiceLinkedView)}
          ariaLabel={t(`${K}.label`, "Phần của chứng từ liên kết")}
        />
      )}
      {parts.find((part) => part.key === active)?.content}
    </div>
  );
};
InvoiceLinkedPane.displayName = "InvoiceLinkedPane";
