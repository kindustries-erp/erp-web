import { FileText, History, Users } from "lucide-react";
import type { V2TabItemData } from "@/v2/shared/components/molecules/v2-tab-bar";
import {
  GarageCaseDetailView,
  GarageCaseDrawerSection,
  type GarageCaseDrawerProps,
} from "./GarageCaseDrawer.type";

type Translate = (key: string, fallback: string) => string;

type TabInput = Pick<
  GarageCaseDrawerProps,
  "badges" | "panels" | "rightPanel" | "financialsRightPanel" | "detailView"
>;

export function buildGarageCaseDrawerTabs(
  t: Translate,
  { badges, panels, rightPanel, financialsRightPanel, detailView }: TabInput,
): V2TabItemData[] {
  return [
    {
      key: GarageCaseDrawerSection.DETAIL,
      label: t("v2.garageCases.caseDrawer.tabs.detail", "Chi tiết"),
      icon: FileText,
      badgeCount: badges?.documents,
      rightPanel:
        detailView === GarageCaseDetailView.FINANCIALS
          ? (financialsRightPanel ?? rightPanel)
          : rightPanel,
      hideRightPanel: detailView === GarageCaseDetailView.LINKED_DOCS,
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
}

export function buildGarageCaseDetailViewTabs(
  t: Translate,
  { badges, panels }: Pick<TabInput, "badges" | "panels">,
): V2TabItemData[] {
  return [
    {
      key: GarageCaseDetailView.QUOTE,
      label: t("v2.garageCases.caseDrawer.views.quote", "Chi tiết báo giá"),
      content: panels.quote,
    },
    {
      key: GarageCaseDetailView.FINANCIALS,
      label: t("v2.garageCases.caseDrawer.views.financials", "Tài chính"),
      badgeCount: badges?.documents,
      content: panels.financials,
    },
    {
      key: GarageCaseDetailView.LINKED_DOCS,
      label: t(
        "v2.garageCases.caseDrawer.views.linkedDocs",
        "Chứng từ liên kết",
      ),
      badgeCount: badges?.documents,
      content: panels.linkedDocs,
    },
  ];
}
