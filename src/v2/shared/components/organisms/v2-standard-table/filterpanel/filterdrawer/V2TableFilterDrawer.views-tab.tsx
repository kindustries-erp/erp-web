import * as React from "react";
import { BookmarkPlus, Check, Pencil, Plus, Trash2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2ColumnToggleList } from "@/v2/shared/components/molecules/v2-column-toggle/V2ColumnToggle.list";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2InlineCreateViewForm } from "./V2TableFilterDrawer.inline-forms";
import { V2TableLeadInfoSection } from "./V2TableFilterDrawer.leadinfo-section";
import type { V2TableFilterDrawerProps } from "./V2TableFilterDrawer.type";

/** Tab Chế độ xem: chế độ xem đã lưu ở trên, bật/tắt và sắp xếp cột ở dưới. */
export function V2TableViewsTab<T>({
  columnToggle,
  leadInfo,
  viewModes,
  viewCreate,
  inlineCreateMode,
  onInlineCreateModeChange,
}: V2TableFilterDrawerProps<T>) {
  const { t } = useV2Translation();
  if (!columnToggle) return null;

  const visibleCols = columnToggle.columns.filter((c) => c.visible);
  const visibleKeys = visibleCols.map((c) => c.key);

  const columnsSection = (
    <DrawerSection
      title={t("v2.table.filterTabColumnVisibility", "Hiển thị cột")}
      count={visibleCols.length}
      bodyClassName="flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2">
        <V2Text
          as="span"
          variant="caption"
          className="text-[10px] font-semibold uppercase tracking-wider"
        >
          {t("v2.table.viewVisibleColumnsCount", {
            visible: visibleCols.length,
            total: columnToggle.columns.length,
          })}
        </V2Text>
        {inlineCreateMode !== "view" && viewCreate?.onCreate && (
          <V2Button
            type="button"
            size="xs"
            variant="ghost"
            leftIcon={<BookmarkPlus className="h-3.5 w-3.5" />}
            onClick={viewCreate.onCreate}
          >
            {t("v2.table.saveViewPreset", "Lưu chế độ xem")}
          </V2Button>
        )}
      </div>
      <V2Text variant="body-sm" color="muted">
        {t(
          "v2.table.tableSettingsColumnsHint",
          "Bật/tắt và kéo thả để sắp xếp thứ tự cột hiển thị",
        )}
      </V2Text>
      <V2ColumnToggleList
        columns={columnToggle.columns}
        onToggle={columnToggle.onToggle}
        onReorder={columnToggle.onReorder}
      />
    </DrawerSection>
  );

  const savedSection =
    viewModes || viewCreate ? (
      <DrawerSection
        title={t("v2.table.filterTabViews", "Chế độ xem")}
        count={viewModes?.items.length}
        bodyClassName="flex flex-col gap-2"
      >
        {inlineCreateMode === "view" && viewCreate ? (
          <V2InlineCreateViewForm
            visibleKeys={visibleKeys}
            groupOptions={viewCreate.groupOptions}
            defaultFilterKey={viewCreate.defaultFilterKey}
            isNameTaken={viewCreate.isNameTaken}
            onSubmit={(input) => {
              viewCreate.onSubmit(input);
              onInlineCreateModeChange?.(null);
            }}
            onCancel={() => onInlineCreateModeChange?.(null)}
          />
        ) : (
          viewCreate?.onCreate && (
            <V2Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={viewCreate.onCreate}
              className="w-full justify-start"
            >
              {t("v2.table.createViewPreset", "Tạo chế độ xem mới")}
            </V2Button>
          )
        )}
        {viewModes && viewModes.items.length > 0 && (
          <ul role="list" className="flex flex-col gap-1.5">
            {viewModes.items.map((item) => {
              const active = item.key === viewModes.activeKey;
              return (
                <li key={item.key} className="flex items-center gap-1">
                  <V2Button
                    type="button"
                    variant={active ? "secondary" : "ghost"}
                    aria-pressed={active}
                    onClick={() => viewModes.onSelect(item.key)}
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
                  {!item.isSystem && viewModes.onEdit && (
                    <V2Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t("v2.table.editView", "Sửa chế độ xem")}
                      onClick={() => viewModes.onEdit?.(item.key)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </V2Button>
                  )}
                  {!item.isSystem && viewModes.onDelete && (
                    <V2Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t("v2.table.deleteView", "Xóa chế độ xem")}
                      onClick={() => viewModes.onDelete?.(item.key)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </V2Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </DrawerSection>
    ) : null;

  return (
    <div className="flex flex-col gap-4">
      {savedSection}
      {leadInfo && <V2TableLeadInfoSection {...leadInfo} />}
      {columnsSection}
    </div>
  );
}
