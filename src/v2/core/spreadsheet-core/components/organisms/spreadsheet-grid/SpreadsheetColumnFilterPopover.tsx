import * as React from "react";
import { ArrowDownZA, ArrowUpAZ, Filter } from "lucide-react";
import { type EvaluatedCell, type SpreadsheetSheet } from "../../../model";
import { V2Button, V2Input, V2Popover, V2Text } from "@/v2/shared/components";
import { Checkbox } from "@/v2/shared/ui";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { columnDisplayValues } from "./spreadsheetGrid.helper";
import { SpreadsheetToolbarButton } from "../../molecules/spreadsheet-toolbar";

/** Số giá trị hiện trong danh sách; còn lại tìm bằng ô tìm. */
const MAX_SHOWN = 200;

export interface SpreadsheetColumnFilterPopoverProps {
  col: number;
  sheet: SpreadsheetSheet;
  evalMap: Record<string, EvaluatedCell>;
  onApplyFilter: (col: number, values: string[] | null) => void;
  onSort: (col: number, dir: "asc" | "desc") => void;
}

export const SpreadsheetColumnFilterPopover: React.FC<
  SpreadsheetColumnFilterPopoverProps
> = ({ col, sheet, evalMap, onApplyFilter, onSort }) => {
  const { t } = useV2Translation();
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  // Chỉ gom khi mở: bảng 10.000 dòng mà gom ở mọi cột mỗi lần gõ thì chậm.
  const uniqueValues = React.useMemo(() => {
    if (!open) return [];
    return columnDisplayValues(sheet, col, evalMap);
  }, [open, col, evalMap, sheet]);

  const activeList = sheet.columnFilters?.[String(col)];
  const [selected, setSelected] = React.useState<Set<string>>(
    () => new Set(activeList ?? uniqueValues),
  );

  React.useEffect(() => {
    if (open) {
      setSelected(new Set(activeList ?? uniqueValues));
      setSearch("");
    }
  }, [activeList, open, uniqueValues]);

  const filteredOptions = uniqueValues.filter((v) =>
    v.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <V2Popover
      open={open}
      onOpenChange={setOpen}
      className="w-56 p-2"
      trigger={
        <SpreadsheetToolbarButton
          label={t("v2.spreadsheet.action.toggleFilter", "Lọc cột")}
          icon={<Filter className="h-3 w-3" />}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "ml-1 h-4 w-4 p-0",
            activeList ? "text-primary" : "text-muted-foreground",
          )}
        />
      }
      content={
        <div className="space-y-2 text-xs">
          <div className="flex gap-1">
            <V2Button
              variant="outline"
              size="xs"
              className="flex-1 h-7 gap-1 text-xs"
              onClick={() => {
                onSort(col, "asc");
                setOpen(false);
              }}
            >
              <ArrowUpAZ className="h-3 w-3" />A → Z
            </V2Button>
            <V2Button
              variant="outline"
              size="xs"
              className="flex-1 h-7 gap-1 text-xs"
              onClick={() => {
                onSort(col, "desc");
                setOpen(false);
              }}
            >
              <ArrowDownZA className="h-3 w-3" />Z → A
            </V2Button>
          </div>

          <V2Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(
              "v2.spreadsheet.filter.searchValues",
              "Tìm giá trị...",
            )}
            className="h-7 text-xs"
          />

          <div className="max-h-36 space-y-1 overflow-y-auto rounded-md border border-border p-1.5">
            {filteredOptions.slice(0, MAX_SHOWN).map((val) => {
              const checked = selected.has(val);
              return (
                <V2Text
                  key={val}
                  as="label"
                  variant="body-sm"
                  className="flex cursor-pointer items-center gap-1.5 truncate"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => {
                      const next = new Set(selected);
                      if (checked) next.delete(val);
                      else next.add(val);
                      setSelected(next);
                    }}
                  />
                  <V2Text
                    as="span"
                    color="inherit"
                    truncate
                    className="text-xs"
                  >
                    {val}
                  </V2Text>
                </V2Text>
              );
            })}
            {filteredOptions.length > MAX_SHOWN && (
              <V2Text variant="caption" color="muted">
                {t("v2.spreadsheet.filter.moreValues", {
                  count: filteredOptions.length - MAX_SHOWN,
                })}
              </V2Text>
            )}
          </div>

          <div className="flex items-center justify-between gap-1">
            <V2Button
              variant="ghost"
              size="xs"
              className="h-7 text-xs"
              onClick={() => {
                onApplyFilter(col, null);
                setOpen(false);
              }}
            >
              {t("v2.spreadsheet.filter.clearFilter", "Bỏ lọc")}
            </V2Button>
            <V2Button
              variant="primary"
              size="xs"
              className="h-7 text-xs"
              onClick={() => {
                const next = Array.from(selected);
                onApplyFilter(
                  col,
                  next.length === uniqueValues.length ? null : next,
                );
                setOpen(false);
              }}
            >
              {t("v2.spreadsheet.filter.apply", "Áp dụng")}
            </V2Button>
          </div>
        </div>
      }
    />
  );
};
