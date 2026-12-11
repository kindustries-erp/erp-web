import * as React from "react";
import { Filter, Settings2 } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerFooter } from "@/v2/shared/components/molecules/v2-drawer-footer";
import { DrawerHeader } from "@/v2/shared/components/molecules/v2-drawer-header";
import {
  V2DrawerSheet,
  V2DrawerSheetSide,
} from "@/v2/shared/components/molecules/v2-drawer-sheet";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import {
  V2DrawerSize,
  V2_DRAWER_SIZE_CLASSES,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { useV2TableState } from "../../hooks/V2StandardTable.state.hook";
import {
  buildFilterDrawerActions,
  buildFilterDrawerTabs,
} from "./V2TableFilterDrawer.actions";
import { V2TableFilterDrawerBody } from "./V2TableFilterDrawer.body";
import type { V2TableFilterDrawerProps } from "./V2TableFilterDrawer.type";
import {
  V2FilterDrawerTab,
  useV2FilterDrawerTab,
} from "./V2TableFilterDrawer.ui.hook";

/** Bản desktop: Sheet nổi bên phải; bảng phía sau vẫn thấy và cập nhật khi lọc hoặc đổi cột */
export function V2TableFilterDrawerDesktop<T>(
  props: V2TableFilterDrawerProps<T>,
) {
  const { t } = useV2Translation();
  const { panel, state, presets, columnToggle, requestedTab } = props;
  const hasColumnSettings = Boolean(columnToggle);
  const { activeTab, setTab } = useV2FilterDrawerTab(
    Boolean(presets),
    hasColumnSettings,
    requestedTab,
  );
  const tabs = buildFilterDrawerTabs(
    t,
    presets?.presets.length,
    hasColumnSettings,
  );
  const draftState = useV2TableState({ initialQuery: state.query });
  const wasOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (panel.open && !wasOpenRef.current) {
      draftState.applyQuery(state.query);
    }
    wasOpenRef.current = panel.open;
  }, [panel.open, state.query, draftState]);
  const activeCount = draftState.activeFilterCount;
  const isColumnSettingsTab = activeTab === V2FilterDrawerTab.COLUMN_VISIBILITY;
  const title = isColumnSettingsTab
    ? t("v2.table.tableSettings", "Cài đặt bảng")
    : t("v2.table.filterPanelTitle");

  return (
    <V2DrawerSheet
      open={panel.open}
      onRequestClose={panel.close}
      side={V2DrawerSheetSide.FLOATING}
      title={title}
      className={cn(
        "flex flex-col overflow-hidden p-0",
        V2_DRAWER_SIZE_CLASSES[V2DrawerSize.SM],
      )}
    >
      <DrawerHeader
        title={title}
        icon={
          isColumnSettingsTab ? (
            <Settings2 className="h-4 w-4" />
          ) : (
            <Filter className="h-4 w-4" />
          )
        }
        titleExtra={
          !isColumnSettingsTab && activeCount > 0 ? (
            <V2Text
              as="span"
              variant="caption"
              weight="semibold"
              data-testid="filter-drawer-count"
            >
              ({activeCount})
            </V2Text>
          ) : undefined
        }
        onClose={panel.close}
        closeAriaLabel={t("v2.table.closePanel")}
      />
      {tabs && (
        <V2TabBar
          variant={V2TabBarVariant.HEADER}
          tabs={tabs}
          activeTabKey={activeTab}
          onTabChange={(key) => setTab(key as V2FilterDrawerTab)}
        />
      )}
      <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4 md:p-[18px]">
        <V2TableFilterDrawerBody
          {...props}
          state={draftState}
          tab={activeTab}
        />
      </div>
      <DrawerFooter
        actions={buildFilterDrawerActions({
          tab: activeTab,
          activeCount,
          onReset: draftState.resetAll,
          onClose: panel.close,
          onApply: () => {
            state.applyQuery(draftState.query);
            panel.close();
          },
          onResetLayout: columnToggle?.onReset,
          isCustomized: columnToggle?.isCustomized,
          t,
        })}
      />
    </V2DrawerSheet>
  );
}
