import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2PageHeader } from "@/v2/shared/components/molecules/v2-page-header";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import {
  V2PageTabsContext,
  V2TabPanel,
} from "@/v2/shared/components/molecules/v2-tab-panel";
import { resolveV2ModulePageAppearance } from "./V2ModulePage.helper";
import { useV2ModulePage } from "./V2ModulePage.hook";
import { V2ModuleListTab } from "./V2ModuleListTab";
import {
  V2ModulePageVariant,
  type V2ModulePageProps,
  type V2ModuleTab,
} from "./V2ModulePage.type";

function renderTabContent<T>(tab: V2ModuleTab<T>, onRefresh?: () => void) {
  return tab.kind === "dashboard" ? (
    tab.content
  ) : (
    <V2ModuleListTab<T> key={tab.resetKey} tab={tab} onRefresh={onRefresh} />
  );
}

export function V2ModulePage<T>({
  title,
  description,
  icon,
  variant = V2ModulePageVariant.DEFAULT,
  headerVariant,
  tabVariant,
  actions,
  tabs,
  onRefresh,
  activeTab,
  defaultTab,
  onTabChange,
  syncUrl,
  overlays,
  className,
  pageTabs,
  activePageTab,
  onPageTabSelect,
  tabBarClassName,
}: V2ModulePageProps<T>) {
  const page = useV2ModulePage({
    tabs,
    activeTab,
    defaultTab,
    onTabChange,
    syncUrl,
  });

  const appearance = resolveV2ModulePageAppearance({
    variant,
    headerVariant,
    tabVariant,
  });

  return (
    <V2PageTabsContext.Provider value={page.context}>
      <V2Stack
        as="section"
        fill
        className={cn(appearance.containerClass, className)}
      >
        <V2PageHeader
          title={title}
          description={description}
          icon={icon}
          variant={appearance.headerVariant}
          actions={actions}
          tabKeys={page.tabKeys}
          activeKey={page.activeKey}
          register={page.register}
          pageTabs={pageTabs}
          activePageTab={activePageTab}
          onPageTabSelect={onPageTabSelect}
        />
        <V2TabBar
          variant={appearance.barTabVariant}
          tabs={
            pageTabs
              ? pageTabs.map((pt) => ({
                  id: pt.value ?? pt.key ?? "",
                  key: pt.value ?? pt.key,
                  label: pt.label,
                  icon: pt.icon,
                  badgeCount: pt.badgeCount,
                  disabled: pt.disabled,
                }))
              : page.barTabs
          }
          activeTabKey={pageTabs ? activePageTab : page.barActiveKey}
          onTabChange={pageTabs ? onPageTabSelect : page.handleTabChange}
          transparent={appearance.barTabVariant === V2TabBarVariant.HEADER}
          className={cn(
            "shrink-0 -mt-0.5",
            appearance.barTabVariant === V2TabBarVariant.HEADER &&
              "px-0 sm:px-0 md:px-0",
            tabBarClassName,
            pageTabs && pageTabs.length > 1 && "hidden sm:flex",
            !pageTabs && page.barTabs.length <= 1 && "hidden",
          )}
        />
        <V2Stack grow>
          {tabs.map((tab) => (
            <V2TabPanel key={tab.key} tabKey={tab.key}>
              {renderTabContent(tab, onRefresh)}
            </V2TabPanel>
          ))}
        </V2Stack>
        {/* Drawer, modal nằm ngoài tab: bảng bên trong giữ thanh công cụ tại chỗ */}
        <V2PageTabsContext.Provider value={null}>
          {overlays}
        </V2PageTabsContext.Provider>
      </V2Stack>
    </V2PageTabsContext.Provider>
  );
}
V2ModulePage.displayName = "V2ModulePage";
