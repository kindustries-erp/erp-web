import * as React from "react";
import { ArrowDown, ArrowUp, ListFilter } from "lucide-react";
import {
  V2Button,
  V2Popover,
  V2SearchInput,
  V2Text,
} from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import type {
  SheetGridColumn,
  SheetGridSort,
  SheetGridViewState,
} from "../../../domain/types/sheetGrid.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";

export interface SheetGridHeaderCellProps {
  column: SheetGridColumn;
  view: SheetGridViewState;
  onViewChange: (view: SheetGridViewState) => void;
}

/** Tên cột; bấm mở ô lọc và sắp xếp. */
export const SheetGridHeaderCell: React.FC<SheetGridHeaderCellProps> = ({
  column,
  view,
  onViewChange,
}) => {
  const k = useReconciliationText();
  const [open, setOpen] = React.useState(false);
  const { key, header } = column;
  const filter = view.filters[key] ?? "";
  const sorted = view.sort?.key === key ? view.sort.direction : null;
  const Icon =
    sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ListFilter;
  const active = Boolean(sorted || filter);
  const sort = (direction: SheetGridSort["direction"]) => {
    onViewChange({
      ...view,
      sort: sorted === direction ? null : { key, direction },
    });
    setOpen(false);
  };

  return (
    <V2Popover
      open={open}
      onOpenChange={setOpen}
      align="start"
      arrow={false}
      glass={false}
      title={header}
      className="w-64 p-3"
      trigger={
        <V2Button
          variant="ghost"
          size="xs"
          title={header}
          aria-label={k("sheetGrid.columnMenu", { name: header })}
          className="h-6 w-full min-w-0 justify-between gap-1 px-0 hover:bg-transparent"
        >
          <V2Text
            as="span"
            variant="body-sm"
            weight="semibold"
            className="min-w-0 truncate"
          >
            {header}
          </V2Text>
          <Icon
            aria-hidden
            className={cn(
              "h-3 w-3 shrink-0",
              active ? "text-primary" : "opacity-40",
            )}
          />
        </V2Button>
      }
      content={
        <div className="flex flex-col gap-2">
          <V2SearchInput
            value={filter}
            placeholder={k("sheetGrid.filter")}
            className="sm:w-full"
            onChange={(value) =>
              onViewChange({
                ...view,
                filters: { ...view.filters, [key]: value },
              })
            }
          />
          <div className="flex gap-2">
            {(["asc", "desc"] as const).map((direction) => (
              <V2Button
                key={direction}
                size="sm"
                variant={sorted === direction ? "default" : "outline"}
                aria-pressed={sorted === direction}
                className="flex-1"
                onClick={() => sort(direction)}
              >
                {k(`sheetGrid.${direction}`)}
              </V2Button>
            ))}
          </div>
        </div>
      }
    />
  );
};
SheetGridHeaderCell.displayName = "SheetGridHeaderCell";
