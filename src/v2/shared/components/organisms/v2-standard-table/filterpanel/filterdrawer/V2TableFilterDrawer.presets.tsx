import * as React from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableFilterDrawerPresets } from "./V2TableFilterDrawer.type";

interface V2TableFilterPresetsTabProps {
  presets: V2TableFilterDrawerPresets;
  showCreateButton?: boolean;
}

/** Danh sách bộ lọc đã lưu trong drawer: tạo, chọn, sửa, xóa và bỏ lọc đang chọn. */
export function V2TableFilterPresetsTab({
  presets,
  showCreateButton = true,
}: V2TableFilterPresetsTabProps) {
  const { t } = useV2Translation();

  return (
    <div className="flex flex-col gap-2">
      {showCreateButton && presets.onCreate && (
        <V2Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={presets.onCreate}
          className="w-full justify-start"
        >
          {t("v2.table.createFilterPreset", "Tạo bộ lọc mới")}
        </V2Button>
      )}
      {presets.presets.length === 0 ? (
        <V2Text as="p" variant="caption" className="py-6 text-center">
          {t("v2.table.filterPresetsEmpty")}
        </V2Text>
      ) : (
        <ul role="list" className="flex flex-col gap-1.5">
          {presets.presets.map((item) => {
            const active = item.key === presets.activeKey;
            return (
              <li key={item.key} className="flex items-center gap-1">
                <V2Button
                  type="button"
                  variant={active ? "secondary" : "ghost"}
                  aria-pressed={active}
                  onClick={() => presets.onSelect(item.key)}
                  className="h-10 min-w-0 flex-1 justify-start gap-2 px-3 text-sm"
                >
                  <V2Text
                    as="span"
                    variant="body-sm"
                    className="flex-1 truncate text-left"
                  >
                    {item.label}
                  </V2Text>
                  {active && <Check className="h-4 w-4 text-primary" />}
                </V2Button>
                {presets.onEdit && (
                  <V2Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={t("v2.table.editFilterPreset", "Sửa bộ lọc")}
                    onClick={() => presets.onEdit?.(item.key)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </V2Button>
                )}
                {presets.onDelete && (
                  <V2Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={t("v2.table.deleteFilterPreset", "Xóa bộ lọc")}
                    onClick={() => presets.onDelete?.(item.key)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </V2Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {presets.activeKey !== undefined && (
        <V2Button
          type="button"
          variant="ghost"
          onClick={presets.onClearActive}
          className="h-11 justify-start px-3 text-sm"
        >
          {t("v2.table.filterPresetClear")}
        </V2Button>
      )}
    </div>
  );
}
