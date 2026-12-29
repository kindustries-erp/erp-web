import * as React from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Dropdown } from "@/v2/shared/components/molecules/v2-dropdown";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableFilterDrawerPresets } from "./V2TableFilterDrawer.type";

interface V2TableSavedFiltersProps {
  presets: V2TableFilterDrawerPresets;
}

/** Hàng bộ lọc đã lưu: bấm để áp dụng, bấm lại để bỏ; sửa và xóa nằm trong menu. */
export const V2TableSavedFilters: React.FC<V2TableSavedFiltersProps> = ({
  presets,
}) => {
  const { t } = useV2Translation();
  const { presets: items, activeKey, onSelect, onClearActive } = presets;
  if (items.length === 0) return null;

  const manageLabel = t(
    "v2.table.manageSavedFilters",
    "Sửa hoặc xóa bộ lọc đã lưu",
  );
  const groups = items.map((item) => ({
    groupLabel: item.label,
    items: [
      {
        key: `${item.key}-edit`,
        label: t("v2.table.editFilterPreset", "Sửa bộ lọc"),
        icon: <Pencil className="h-3.5 w-3.5" />,
        onClick: () => presets.onEdit?.(item.key),
        hidden: !presets.onEdit,
      },
      {
        key: `${item.key}-delete`,
        label: t("v2.table.deleteFilterPreset", "Xóa bộ lọc"),
        icon: <Trash2 className="h-3.5 w-3.5" />,
        variant: "danger" as const,
        onClick: () => presets.onDelete?.(item.key),
        hidden: !presets.onDelete,
      },
    ],
  }));

  return (
    <div className="flex items-start gap-2">
      <V2Text as="span" variant="caption" className="shrink-0 leading-7">
        {t("v2.table.savedFilters", "Đã lưu")}
      </V2Text>
      <div
        role="group"
        aria-label={t("v2.table.savedFilters", "Đã lưu")}
        className="flex max-h-24 min-w-0 flex-1 flex-wrap gap-1.5 overflow-y-auto"
      >
        {items.map((item) => {
          const active = item.key === activeKey;
          return (
            <V2Button
              key={item.key}
              type="button"
              size="sm"
              variant={active ? "primary" : "outline"}
              aria-pressed={active}
              title={item.label}
              onClick={() => (active ? onClearActive() : onSelect(item.key))}
              className="h-7 max-w-[12rem] px-2.5"
            >
              <V2Text as="span" variant="body-sm" color="inherit" truncate>
                {item.label}
              </V2Text>
            </V2Button>
          );
        })}
      </div>
      {(presets.onEdit || presets.onDelete) && (
        <V2Dropdown
          align="end"
          title={manageLabel}
          groups={groups}
          className="max-h-80 overflow-y-auto"
          trigger={
            <V2Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={manageLabel}
              title={manageLabel}
              className="h-7 w-7 shrink-0 text-muted-fg"
            >
              <MoreHorizontal className="h-4 w-4" />
            </V2Button>
          }
        />
      )}
    </div>
  );
};
