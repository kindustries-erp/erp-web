import * as React from "react";
import type { V2FilterPanelController } from "../filterpanel/V2StandardTable.filterpanel.hook";
import { V2FilterDrawerTab } from "../filterpanel/filterdrawer/V2TableFilterDrawer.ui.hook";
import type { V2ViewPresetsApi } from "../hooks/V2StandardTable.views.hook";
import type { useV2DesktopToolbar } from "../toolbar/V2StandardTable.toolbar.hook";

type ToolbarProps = ReturnType<typeof useV2DesktopToolbar>["toolbarProps"];

/** Điều phối tab mở mặc định và chế độ tạo nhanh trong drawer lọc & cài đặt bảng. */
export function useV2DesktopDrawerRoutes<T>(
  panel: V2FilterPanelController<T>,
  toolbarProps: ToolbarProps,
  viewPresets: V2ViewPresetsApi,
  hasTableSettings: boolean,
) {
  const [requestedTab, setRequestedTab] = React.useState<
    V2FilterDrawerTab | undefined
  >(undefined);
  const [inlineCreateMode, setInlineCreateMode] = React.useState<
    "filter" | "view" | null
  >(null);

  const effectiveViewPresets = React.useMemo<V2ViewPresetsApi>(() => {
    if (!hasTableSettings || !panel.enabled) return viewPresets;
    return {
      ...viewPresets,
      viewModes: viewPresets.viewModes
        ? {
            ...viewPresets.viewModes,
            onCreate: () => {
              setInlineCreateMode("view");
              setRequestedTab(V2FilterDrawerTab.COLUMN_VISIBILITY);
              panel.setOpen(true);
            },
          }
        : undefined,
      filterPresets: viewPresets.filterPresets
        ? {
            ...viewPresets.filterPresets,
            openCreate: () => {
              setInlineCreateMode("filter");
              setRequestedTab(V2FilterDrawerTab.PRESETS);
              panel.setOpen(true);
            },
          }
        : undefined,
    };
  }, [hasTableSettings, panel, viewPresets]);

  const resolvedToolbarProps = React.useMemo(() => {
    const baseFilterToggle = toolbarProps.config?.onFilterToggle;
    const configWithTab =
      toolbarProps.config && baseFilterToggle
        ? {
            ...toolbarProps.config,
            onFilterToggle: () => {
              setInlineCreateMode(null);
              setRequestedTab(V2FilterDrawerTab.COLUMNS);
              baseFilterToggle();
            },
          }
        : toolbarProps.config;
    return {
      ...toolbarProps,
      viewPresets: effectiveViewPresets,
      config: configWithTab,
      ...(hasTableSettings
        ? {
            onOpenTableSettings: () => {
              setInlineCreateMode(null);
              setRequestedTab(V2FilterDrawerTab.COLUMN_VISIBILITY);
              panel.setOpen(true);
            },
          }
        : {}),
    };
  }, [toolbarProps, effectiveViewPresets, hasTableSettings, panel]);

  return {
    resolvedToolbarProps,
    requestedTab,
    inlineCreateMode,
    setInlineCreateMode,
  };
}
