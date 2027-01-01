import * as React from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { EvaluatedCell, SpreadsheetSheet } from "../../../model";
import { V2Button, V2Text, V2Tooltip } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";
import { SpreadsheetColumnFilterPopover } from "./SpreadsheetColumnFilterPopover";

export interface SpreadsheetGridCellContentProps {
  col: number;
  sheet: SpreadsheetSheet;
  evalCell?: EvaluatedCell;
  /** Ghi chú của ô: tam giác góc trên-phải, hover thì xem nội dung. */
  note?: string;
  showFilterButton: boolean;
  groupCollapsed?: boolean;
  onToggleGroup?: () => void;
  evalMap: Record<string, EvaluatedCell>;
  onApplyFilter: (col: number, values: string[] | null) => void;
  onSort: (col: number, dir: "asc" | "desc") => void;
}

/** Nút thu gọn/mở nhóm của pivot, đứng trước nhãn. */
const GroupToggle: React.FC<{ collapsed: boolean; onToggle?: () => void }> = ({
  collapsed,
  onToggle,
}) => {
  const { t } = useV2Translation();
  const Icon = collapsed ? ChevronRight : ChevronDown;
  return (
    <V2Button
      variant="ghost"
      size="icon-xs"
      data-pivot-toggle="true"
      aria-expanded={!collapsed}
      aria-label={t(
        `v2.spreadsheet.pivot.${collapsed ? "expandGroup" : "collapseGroup"}`,
      )}
      className="h-5 w-5 shrink-0"
      onMouseDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onClick={onToggle}
    >
      <Icon className="h-3.5 w-3.5" />
    </V2Button>
  );
};

/** Nội dung ô khi không sửa: giá trị hiển thị, tooltip lỗi/ghi chú, nút lọc, dấu ghi chú. */
export const SpreadsheetGridCellContent: React.FC<
  SpreadsheetGridCellContentProps
> = ({
  col,
  sheet,
  evalCell,
  note,
  showFilterButton,
  groupCollapsed,
  onToggleGroup,
  evalMap,
  onApplyFilter,
  onSort,
}) => {
  const error = evalCell?.error ? `${evalCell.error}: ${evalCell.raw}` : null;
  const tip = [error, note].filter(Boolean).join("\n") || null;
  const text = (
    <V2Text
      as="span"
      color="inherit"
      className="flex-1 truncate text-[length:inherit] leading-[inherit]"
    >
      {evalCell?.display ?? ""}
    </V2Text>
  );
  return (
    <>
      <div className="flex items-center justify-between gap-1">
        {groupCollapsed !== undefined && (
          <GroupToggle collapsed={groupCollapsed} onToggle={onToggleGroup} />
        )}
        {tip ? (
          <V2Tooltip content={tip} side="bottom" asChild>
            {text}
          </V2Tooltip>
        ) : (
          text
        )}
        {showFilterButton && (
          <SpreadsheetColumnFilterPopover
            col={col}
            sheet={sheet}
            evalMap={evalMap}
            onApplyFilter={onApplyFilter}
            onSort={onSort}
          />
        )}
      </div>
      {note && (
        <span
          aria-hidden="true"
          data-cell-note="true"
          className={TONE.noteMark}
        />
      )}
    </>
  );
};
