import * as React from "react";
import { Maximize2, Minimize2, RefreshCw, Settings2 } from "lucide-react";
import { V2ToolbarIconButton } from "@/v2/shared/components/atoms/v2-toolbar-icon-button";
import { V2TableFilterButton } from "@/v2/shared/components/atoms/v2-table-filter-button";
import { V2ColumnToggle } from "@/v2/shared/components/molecules/v2-column-toggle";
import type { V2ColumnToggleProps } from "@/v2/shared/components/molecules/v2-column-toggle";
import { V2Dropdown } from "@/v2/shared/components/molecules/v2-dropdown";
import type { V2DropdownGroup } from "@/v2/shared/components/molecules/v2-dropdown";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { V2SplitButton } from "@/v2/shared/components/molecules/v2-split-button";
import { V2TableSelectionChip } from "@/v2/shared/components/molecules/v2-table-selection-chip";
import { V2TableFilterChip } from "@/v2/shared/components/molecules/v2-table-filter-chip";
import { V2ViewModeCombobox } from "@/v2/shared/components/molecules/v2-view-mode-combobox";
import { useV2SearchShortcut } from "@/v2/shared/hooks/useV2SearchShortcut";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useMinimumSpin } from "@/v2/shared/hooks/useMinimumSpin";
import type { V2ViewPresetsApi } from "../hooks/V2StandardTable.views.hook";
import type { V2TableToolbarConfig } from "../V2StandardTable.type";
import { V2TableViewModes } from "./V2StandardTable.viewmodes";

export interface V2TableToolbarClusterProps {
  config: V2TableToolbarConfig;
  /** Có thì chế độ xem tùy chỉnh (tạo/sửa/xóa, lưu) do bảng quản lý; không có thì chỉ hiện config */
  viewPresets?: V2ViewPresetsApi;
  activeFilterCount: number;
  onClearAllFilters: () => void;
  selectedCount: number;
  onClearSelection: () => void;
  columnToggle?: V2ColumnToggleProps;
  loading?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  /** Có thì hiện ô tìm kiếm toàn cục ở đầu cụm */
  search?: { value: string; onChange: (text: string) => void };
  /** Mở drawer cài đặt bảng (ẩn/hiện & sắp xếp cột) từ dropdown action menu */
  onOpenTableSettings?: () => void;
}

const menuOf = (groups?: V2DropdownGroup[], align: "start" | "end" = "end") =>
  groups && groups.length > 0
    ? (trigger: React.ReactElement) => (
        <V2Dropdown groups={groups} trigger={trigger} align={align} />
      )
    : undefined;

export const V2TableToolbarCluster: React.FC<V2TableToolbarClusterProps> = ({
  config,
  viewPresets,
  activeFilterCount,
  onClearAllFilters,
  selectedCount,
  onClearSelection,
  columnToggle,
  loading,
  isFullscreen,
  onToggleFullscreen,
  search,
  onOpenTableSettings,
}) => {
  const { t } = useV2Translation();
  const { spinning: refreshSpinning, trigger: triggerRefreshSpin } =
    useMinimumSpin(Boolean(loading));
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const { shortcutKeys } = useV2SearchShortcut({
    enabled: Boolean(search),
    inputRef: searchInputRef,
  });
  const { filterGroup, viewModes, create } = config;
  const fsLabel = isFullscreen
    ? t("v2.table.exitFullscreen", "Thoát toàn màn hình")
    : t("v2.table.fullscreen", "Toàn màn hình");
  const refreshLabel = t("v2.table.refresh", "Làm mới");
  const useSettingsDrawer = Boolean(
    config.tableSettings && onOpenTableSettings && columnToggle,
  );
  const createActions = React.useMemo(() => {
    if (!create) return undefined;
    if (!useSettingsDrawer || !onOpenTableSettings) return create.actions;
    const settingsGroup: V2DropdownGroup = {
      groupLabel: t("v2.table.tableSettingsGroup", "Cài đặt"),
      items: [
        {
          key: "table-settings",
          label: t("v2.table.tableSettings", "Cài đặt bảng"),
          icon: <Settings2 className="h-4 w-4" />,
          onClick: onOpenTableSettings,
        },
      ],
    };
    return [...(create.actions ?? []), settingsGroup];
  }, [create, useSettingsDrawer, onOpenTableSettings, t]);

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0 sm:flex-initial flex-nowrap sm:flex-wrap">
      {search && (
        <V2SearchInput
          inputRef={searchInputRef}
          shortcutKeys={shortcutKeys}
          value={search.value}
          onChange={search.onChange}
          placeholder={config.search?.placeholder}
          className="flex-1 min-w-0 sm:w-64 lg:w-72 sm:focus-within:w-80"
        />
      )}
      <V2TableSelectionChip
        count={selectedCount}
        onClear={onClearSelection}
        renderMenu={menuOf(config.bulkActions, "start")}
      />
      {viewPresets
        ? (viewPresets.viewModes || viewPresets.filterGroup) && (
            <V2TableViewModes
              presets={viewPresets}
              columns={columnToggle?.columns ?? []}
            />
          )
        : (viewModes || filterGroup) && (
            <V2ViewModeCombobox
              viewModesTitle={viewModes?.title}
              items={viewModes?.items}
              activeKey={viewModes?.activeKey}
              onSelect={viewModes?.onSelect}
              filterGroup={filterGroup}
            />
          )}
      {activeFilterCount > 0 && onClearAllFilters ? (
        <V2TableFilterChip
          count={activeFilterCount}
          onClear={onClearAllFilters}
          onToggleFilter={config.onFilterToggle}
        />
      ) : (
        config.onFilterToggle && (
          <V2TableFilterButton
            activeCount={activeFilterCount}
            onClick={config.onFilterToggle}
          />
        )
      )}
      {columnToggle && !useSettingsDrawer && (
        <V2ColumnToggle {...columnToggle} />
      )}
      {onToggleFullscreen && (
        <V2ToolbarIconButton
          label={fsLabel}
          icon={
            isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )
          }
          onClick={onToggleFullscreen}
        />
      )}
      {config.onRefresh && (
        <V2ToolbarIconButton
          label={refreshLabel}
          icon={
            <RefreshCw
              className={refreshSpinning ? "h-4 w-4 animate-spin" : "h-4 w-4"}
            />
          }
          disabled={loading}
          onClick={() => {
            triggerRefreshSpin();
            config.onRefresh?.();
          }}
        />
      )}
      {create && (
        <V2SplitButton
          label={create.label}
          icon={create.icon}
          onClick={create.onClick}
          renderMenu={menuOf(createActions)}
        />
      )}
    </div>
  );
};
