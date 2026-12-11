import * as React from "react";
import { Plus, X } from "lucide-react";
import type { SpreadsheetSheet } from "../../../model";
import { V2Button, V2Input, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";
import { SpreadsheetToolbarButton } from "../spreadsheet-toolbar";

export interface SheetTabsBarProps {
  sheets: SpreadsheetSheet[];
  activeSheetId: string;
  stats: { sum: number; avg: number; count: number; numericCount: number };
  onSelectSheet: (id: string) => void;
  onAddSheet: () => void;
  onRenameSheet: (id: string, name: string) => void;
  onRemoveSheet: (id: string) => void;
}

export const SheetTabsBar: React.FC<SheetTabsBarProps> = ({
  sheets,
  activeSheetId,
  stats,
  onSelectSheet,
  onAddSheet,
  onRenameSheet,
  onRemoveSheet,
}) => {
  const { t } = useV2Translation();
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draftName, setDraftName] = React.useState("");

  const fmt = (n: number) =>
    new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 4 }).format(n);

  return (
    <div
      data-sheet-tabs-bar="true"
      className="flex h-11 shrink-0 items-center justify-between gap-2 rounded-xl border border-border bg-card px-2 shadow-xs"
    >
      <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
        {sheets.map((sheet) => {
          const isActive = sheet.id === activeSheetId;
          if (editingId === sheet.id) {
            return (
              <V2Input
                key={sheet.id}
                value={draftName}
                autoFocus
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={() => {
                  if (draftName.trim())
                    onRenameSheet(sheet.id, draftName.trim());
                  setEditingId(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    if (draftName.trim())
                      onRenameSheet(sheet.id, draftName.trim());
                    setEditingId(null);
                  } else if (e.key === "Escape") {
                    setEditingId(null);
                  }
                }}
                className="h-7 w-28 text-xs"
              />
            );
          }

          return (
            <div
              key={sheet.id}
              className={cn(
                "group flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs cursor-pointer transition-colors",
                isActive
                  ? cn(TONE.activeChip, "font-semibold")
                  : cn(
                      "border-transparent text-muted-foreground",
                      TONE.hoverBg,
                    ),
              )}
              onClick={() => onSelectSheet(sheet.id)}
              onDoubleClick={() => {
                setEditingId(sheet.id);
                setDraftName(sheet.name);
              }}
            >
              <V2Text as="span" variant="body-sm" color="inherit">
                {sheet.name}
              </V2Text>
              {sheets.length > 1 && (
                <V2Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={t("v2.spreadsheet.action.closeSheet", {
                    name: sheet.name,
                  })}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveSheet(sheet.id);
                  }}
                  className="h-4 w-4 opacity-60 hover:bg-transparent hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </V2Button>
              )}
            </div>
          );
        })}

        {sheets.length < 10 && (
          <SpreadsheetToolbarButton
            label={t("v2.spreadsheet.action.addSheet", "Thêm trang tính")}
            icon={<Plus className="h-3.5 w-3.5" />}
            onClick={onAddSheet}
            className="h-7 w-7 shrink-0 p-0"
          />
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3 whitespace-nowrap text-xs text-muted-foreground">
        {stats.count > 0 && (
          <V2Text as="span" color="inherit" className="text-xs">
            {t("v2.spreadsheet.stats.count", "Số lượng")}:{" "}
            <V2Text as="span" weight="semibold" className="text-foreground">
              {stats.count}
            </V2Text>
          </V2Text>
        )}
        {stats.numericCount > 0 && (
          <>
            <V2Text as="span" color="inherit" className="text-xs">
              {t("v2.spreadsheet.stats.avg", "Trung bình")}:{" "}
              <V2Text as="span" weight="semibold" className="text-foreground">
                {fmt(stats.avg)}
              </V2Text>
            </V2Text>
            <V2Text as="span" color="inherit" className="text-xs">
              {t("v2.spreadsheet.stats.sum", "Tổng")}:{" "}
              <V2Text as="span" weight="semibold" className="text-primary">
                {fmt(stats.sum)}
              </V2Text>
            </V2Text>
          </>
        )}
      </div>
    </div>
  );
};
