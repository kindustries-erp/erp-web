import type * as React from "react";
import { FileText, History, Receipt, Users, Wallet } from "lucide-react";
import type { V2TabItemData } from "@/v2/shared/components/molecules/v2-tab-bar";
import {
  GarageCaseDrawerSection,
  type GarageCaseDrawerProps,
} from "./CasesGarageDrawer.type";

type Translate = (key: string, fallback: string) => string;

type TabInput = Pick<
  GarageCaseDrawerProps,
  "badges" | "panels" | "rightPanel" | "financialsRightPanel"
>;

export function buildGarageCaseDrawerTabs(
  t: Translate,
  { badges, panels, rightPanel, financialsRightPanel }: TabInput,
  detailAnchorRef?: React.RefObject<HTMLDivElement>,
): V2TabItemData[] {
  const detailContent = panels.entry;
  const tabs: V2TabItemData[] = [
    {
      key: GarageCaseDrawerSection.DETAIL,
      label: t("v2.garageCases.caseDrawer.tabs.detail", "Chi tiết"),
      icon: FileText,
      content:
        detailContent && detailAnchorRef ? (
          <div
            ref={detailAnchorRef}
            data-testid="garage-case-drawer-detail-body"
            className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col"
          >
            {detailContent}
          </div>
        ) : (
          detailContent
        ),
      rightPanel,
    },
    {
      key: GarageCaseDrawerSection.FINANCIALS,
      label: t("v2.garageCases.caseDrawer.views.financials", "Tài chính"),
      icon: Wallet,
      badgeCount: badges?.documents,
      content: panels.financials,
      rightPanel: financialsRightPanel ?? rightPanel,
    },
    {
      key: GarageCaseDrawerSection.INVOICE_LINES,
      label: t("v2.garageCases.caseDrawer.tabs.invoiceLines", "Xuất hóa đơn"),
      icon: Receipt,
      content: panels.invoiceLines,
    },
    {
      key: GarageCaseDrawerSection.CUSTOMER,
      label: t(
        "v2.garageCases.caseDrawer.tabs.customer",
        "Chi tiết theo khách hàng",
      ),
      icon: Users,
      badgeCount: badges?.customerCases,
      content: panels.customer,
    },
    {
      key: GarageCaseDrawerSection.HISTORY,
      label: t("v2.garageCases.caseDrawer.tabs.history", "Lịch sử & đồng bộ"),
      icon: History,
      badgeCount: badges?.historyItems,
      content: panels.history,
    },
  ];
  return panels.invoiceLines
    ? tabs
    : tabs.filter((tab) => tab.key !== GarageCaseDrawerSection.INVOICE_LINES);
}
