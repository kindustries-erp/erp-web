import { FileText, History, Users, Wallet } from "lucide-react";
import type { V2TabItemData } from "@/v2/shared/components/molecules/v2-tab-bar";
import {
  GarageCaseDrawerSection,
  type GarageCaseDrawerProps,
} from "./GarageCaseDrawer.type";

type Translate = (key: string, fallback: string) => string;

type TabInput = Pick<
  GarageCaseDrawerProps,
  "badges" | "panels" | "rightPanel" | "financialsRightPanel"
>;

export function buildGarageCaseDrawerTabs(
  t: Translate,
  { badges, panels, rightPanel, financialsRightPanel }: TabInput,
): V2TabItemData[] {
  return [
    {
      key: GarageCaseDrawerSection.DETAIL,
      label: t("v2.garageCases.caseDrawer.tabs.detail", "Chi tiết"),
      icon: FileText,
      content: panels.entry ?? panels.quote,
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
