import * as React from "react";
import { Settings2 } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2DrawerLayout,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2TableState } from "../../hooks/V2StandardTable.state.hook";
import {
  buildFilterDrawerActions,
  buildFilterDrawerTabs,
} from "./V2TableFilterDrawer.actions";
import { useFilterTabPanels } from "./V2TableFilterDrawer.filters-tab";
import type { V2TableFilterDrawerProps } from "./V2TableFilterDrawer.type";
import {
  V2FilterDrawerTab,
  useV2FilterDrawerTab,
} from "./V2TableFilterDrawer.ui.hook";
import { useViewTabPanels } from "./V2TableFilterDrawer.views-tab";

/** Drawer cài đặt bảng dùng chuẩn V2StandardDrawer 2-column (có collapse cột phải & preview). */
export function V2TableFilterDrawer<T>(props: V2TableFilterDrawerProps<T>) {
  const { t } = useV2Translation();
  const { panel, state, columnToggle, requestedTab } = props;
  const hasColumnSettings = Boolean(columnToggle);
  const { activeTab, setTab } = useV2FilterDrawerTab(
    hasColumnSettings,
    requestedTab,
  );
  const [rightCollapsed, setRightCollapsed] = React.useState(false);

  React.useEffect(() => {
    if (props.inlineCreateMode === "filter") {
      setTab(V2FilterDrawerTab.COLUMNS);
      setRightCollapsed(false);
    } else if (props.inlineCreateMode === "view") {
      setTab(V2FilterDrawerTab.COLUMN_VISIBILITY);
      setRightCollapsed(false);
    }
  }, [props.inlineCreateMode, setTab]);

  const draftState = useV2TableState({ initialQuery: state.query });
  const wasOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (panel.open && !wasOpenRef.current) {
      draftState.applyQuery(state.query);
    }
    wasOpenRef.current = panel.open;
  }, [panel.open, state.query, draftState]);

  const filterPanels = useFilterTabPanels({ ...props, state: draftState });
  const viewPanels = useViewTabPanels({ ...props, state: draftState });
  const isViewsTab =
    activeTab === V2FilterDrawerTab.COLUMN_VISIBILITY && Boolean(columnToggle);
  const activePanels = isViewsTab ? viewPanels : filterPanels;
  const hasRightPanel = Boolean(activePanels.rightPanel);
  const activeCount = draftState.activeFilterCount;
  const tabs = buildFilterDrawerTabs(t, hasColumnSettings, activeCount);

  return (
    <V2StandardDrawer
      open={panel.open}
      onClose={panel.close}
      floating
      layout={
        hasRightPanel ? V2DrawerLayout.TWO_COLUMNS : V2DrawerLayout.ONE_COLUMN
      }
      size={hasRightPanel ? V2DrawerSize.LG : V2DrawerSize.SM}
      collapsibleRightPanel={hasRightPanel}
      isRightPanelCollapsed={rightCollapsed}
      onRightPanelCollapseChange={setRightCollapsed}
      stickyRightPanel
      title={t("v2.table.tableSettings", "Cài đặt bảng")}
      icon={<Settings2 className="h-4 w-4" />}
      titleExtra={
        !isViewsTab && activeCount > 0 ? (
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
      closeAriaLabel={t("v2.table.closePanel")}
      tabs={tabs}
      activeTabKey={activeTab}
      onTabChange={(key) => {
        props.onInlineCreateModeChange?.(null);
        setTab(key as V2FilterDrawerTab);
      }}
      leftPanel={activePanels.leftPanel}
      rightPanel={activePanels.rightPanel}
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
  );
}
