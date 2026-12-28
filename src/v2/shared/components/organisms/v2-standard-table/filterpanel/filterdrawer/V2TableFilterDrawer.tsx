import * as React from "react";
import { ListFilter } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2DrawerLayout,
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { hasConditions, toPresetQuery } from "../../utils/v2FilterPresets";
import {
  buildFilterDrawerActions,
  buildFilterDrawerTabs,
} from "./V2TableFilterDrawer.actions";
import { V2TableFiltersTab } from "./V2TableFilterDrawer.filters-tab";
import type { V2TableFilterDrawerProps } from "./V2TableFilterDrawer.type";
import {
  V2FilterDrawerTab,
  useV2FilterDrawerDraft,
  useV2FilterDrawerTab,
} from "./V2TableFilterDrawer.ui.hook";
import { V2TableViewsTab } from "./V2TableFilterDrawer.views-tab";

/** Drawer lọc một cột của bảng V2: tab Bộ lọc và tab Chế độ xem (khi bật cấu hình cột). */
export function V2TableFilterDrawer<T>(props: V2TableFilterDrawerProps<T>) {
  const { t } = useV2Translation();
  const {
    panel,
    state,
    columnToggle,
    requestedTab,
    presets,
    inlineCreateMode,
    onInlineCreateModeChange,
  } = props;
  const hasColumnSettings = Boolean(columnToggle);
  const { activeTab, setTab } = useV2FilterDrawerTab(
    hasColumnSettings,
    requestedTab,
  );

  React.useEffect(() => {
    if (inlineCreateMode === "filter") setTab(V2FilterDrawerTab.COLUMNS);
    if (inlineCreateMode === "view") {
      setTab(V2FilterDrawerTab.COLUMN_VISIBILITY);
    }
  }, [inlineCreateMode, setTab]);

  const draft = useV2FilterDrawerDraft(panel.open, state);
  const isViewsTab = activeTab === V2FilterDrawerTab.COLUMN_VISIBILITY;
  const activeCount = draft.activeFilterCount;
  const canSave =
    Boolean(presets?.onCreate) &&
    inlineCreateMode !== "filter" &&
    hasConditions(toPresetQuery(draft.query));

  return (
    <V2StandardDrawer
      open={panel.open}
      onClose={() => {
        onInlineCreateModeChange?.(null);
        panel.close();
      }}
      floating
      layout={V2DrawerLayout.ONE_COLUMN}
      size={V2DrawerSize.SM}
      title={
        isViewsTab
          ? t("v2.table.filterTabViews", "Chế độ xem")
          : t("v2.table.filterPanelTitle", "Bộ lọc")
      }
      icon={<ListFilter className="h-4 w-4" />}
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
      tabs={buildFilterDrawerTabs(t, hasColumnSettings, activeCount)}
      activeTabKey={activeTab}
      onTabChange={(key) => {
        onInlineCreateModeChange?.(null);
        setTab(key as V2FilterDrawerTab);
      }}
      leftPanel={
        isViewsTab ? (
          <V2TableViewsTab {...props} />
        ) : (
          <V2TableFiltersTab {...props} state={draft} />
        )
      }
      actions={buildFilterDrawerActions({
        tab: activeTab,
        activeCount,
        onReset: draft.resetAll,
        onClose: panel.close,
        onApply: () => {
          state.applyQuery(draft.query);
          panel.close();
        },
        canSaveFilters: Boolean(presets && props.filterCreate),
        onSave: canSave
          ? () => onInlineCreateModeChange?.("filter")
          : undefined,
        onResetLayout: columnToggle?.onReset,
        isCustomized: columnToggle?.isCustomized,
        t,
      })}
    />
  );
}
