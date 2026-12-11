import * as React from "react";
import type { EvaluatedCell, SpreadsheetSheet } from "../../../model";
import { V2Text, V2Tooltip } from "@/v2/shared/components";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";
import { SpreadsheetColumnFilterPopover } from "./SpreadsheetColumnFilterPopover";

export interface SpreadsheetGridCellContentProps {
  col: number;
  sheet: SpreadsheetSheet;
  evalCell?: EvaluatedCell;
  /** Ghi chú của ô: tam giác góc trên-phải, hover thì xem nội dung. */
  note?: string;
  showFilterButton: boolean;
  evalMap: Record<string, EvaluatedCell>;
  onApplyFilter: (col: number, values: string[] | null) => void;
  onSort: (col: number, dir: "asc" | "desc") => void;
}

/** Nội dung ô khi không sửa: giá trị hiển thị, tooltip lỗi/ghi chú, nút lọc, dấu ghi chú. */
export const SpreadsheetGridCellContent: React.FC<
  SpreadsheetGridCellContentProps
> = ({
  col,
  sheet,
  evalCell,
  note,
  showFilterButton,
  evalMap,
  onApplyFilter,
  onSort,
}) => {
  const error = evalCell?.error ? `${evalCell.error}: ${evalCell.raw}` : null;
  const tip = [error, note].filter(Boolean).join("\n") || null;
  return (
    <>
      <div className="flex items-center justify-between gap-1">
        <V2Tooltip content={tip} side="bottom" asChild>
          <V2Text
            as="span"
            color="inherit"
            className="flex-1 truncate text-[length:inherit] leading-[inherit]"
          >
            {evalCell?.display ?? ""}
          </V2Text>
        </V2Tooltip>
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
