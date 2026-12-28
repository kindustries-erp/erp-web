import * as React from "react";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2TabBar,
  V2TabBarVariant,
  type V2TabItemData,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../cashflow-vouchers.locale";

export interface CashflowDetailSubTab extends Pick<
  V2TabItemData,
  "icon" | "badgeCount"
> {
  key: string;
  label: string;
  content: React.ReactNode;
}

export interface CashflowVoucherDetailPaneProps {
  /** Lưới thông tin chung ở trên các tab con. */
  info: React.ReactNode;
  tabs: CashflowDetailSubTab[];
  /** Khóa tab con đang mở; khóa lạ thì mở tab đầu. */
  activeKey?: string;
  onTabChange: (key: string) => void;
}

/** Cột trái của drawer dòng tiền khi xem: thông tin chung, rồi một hàng tab con. */
export const CashflowVoucherDetailPane: React.FC<
  CashflowVoucherDetailPaneProps
> = ({ info, tabs, activeKey, onTabChange }) => {
  const { t } = useV2Translation();
  const active = tabs.find((tab) => tab.key === activeKey) ?? tabs[0];
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <DrawerSection
        title={t("v2.cashflowVouchers.detail.info")}
        className="mb-0"
      >
        {info}
      </DrawerSection>
      {tabs.length > 0 && (
        <>
          <V2TabBar
            variant={V2TabBarVariant.UNDERLINE}
            tabs={tabs.map(({ key, label, icon, badgeCount }) => ({
              key,
              label,
              icon,
              badgeCount: badgeCount || undefined,
            }))}
            activeTabKey={active.key}
            onTabChange={onTabChange}
            ariaLabel={t("v2.cashflowVouchers.detail.subTabs")}
          />
          <div
            key={active.key}
            className="min-w-0"
            data-testid={`cashflow-detail-${active.key}`}
          >
            {active.content}
          </div>
        </>
      )}
    </div>
  );
};
CashflowVoucherDetailPane.displayName = "CashflowVoucherDetailPane";
