import { Car, DownloadCloud } from "lucide-react";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2PageTabs } from "@/v2/shared/components/molecules/v2-tab-panel";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  GARAGE_CASES_TAB_KEY,
  GARAGE_OJ_TAB_KEY,
} from "../../hooks/useGarageCaseStatusGroup";

/**
 * Bộ chọn nguồn phiếu trên thanh công cụ của tab Phiếu dịch vụ: phiếu lập ở garage hoặc phiếu OJ
 * (đồng bộ từ TK2 KGara). Hai nguồn là hai bảng riêng (cột, bộ lọc, nút chính khác nhau) nhưng
 * dùng chung một chip trên thanh tab; bộ chọn này đổi qua lại giữa `?tab=cases` và `?tab=oj`.
 */
export function GarageCaseSourceSwitch() {
  const { t } = useV2Translation();
  const page = useV2PageTabs();
  if (!page?.selectTab) return null;
  const active =
    page.activeTab === GARAGE_OJ_TAB_KEY
      ? GARAGE_OJ_TAB_KEY
      : GARAGE_CASES_TAB_KEY;
  return (
    <V2TabBar
      variant={V2TabBarVariant.SUB}
      ariaLabel={t("v2.garageCasesPage.source.label", "Nguồn phiếu")}
      activeTabKey={active}
      onTabChange={page.selectTab}
      className="pb-0"
      data-testid="garage-case-source-switch"
      tabs={[
        {
          key: GARAGE_CASES_TAB_KEY,
          label: t("v2.garageCasesPage.source.regular", "Garage"),
          icon: Car,
          alwaysShowIcon: true,
        },
        {
          key: GARAGE_OJ_TAB_KEY,
          label: t("v2.garageCasesPage.source.oj", "OJ"),
          icon: DownloadCloud,
          alwaysShowIcon: true,
        },
      ]}
    />
  );
}
