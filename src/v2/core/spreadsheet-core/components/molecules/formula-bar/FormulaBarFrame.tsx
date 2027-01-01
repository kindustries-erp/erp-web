import type * as React from "react";
import { FunctionSquare } from "lucide-react";
import { V2Text, V2Tooltip } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";

export interface FormulaBarFrameProps {
  /** Địa chỉ ô hoặc vùng đang chọn, vd. `C5` hoặc `C5:D8`. */
  selectionRef: string;
  /** Lời giải thích khi rê vào biểu tượng fx. */
  hint?: string;
  /** Ô nhập. */
  children: React.ReactNode;
  end?: React.ReactNode;
}

/** Khung thanh công thức (ô địa chỉ, fx, chỗ đặt ô nhập), dùng chung cho mọi lưới kiểu bảng tính. */
export const FormulaBarFrame: React.FC<FormulaBarFrameProps> = ({
  selectionRef,
  hint,
  children,
  end,
}) => {
  const icon = (
    <FunctionSquare
      aria-hidden
      className={cn("h-4 w-4 shrink-0 text-primary", hint && "cursor-help")}
    />
  );
  return (
    <div
      data-formula-bar="true"
      className="relative flex h-11 items-center gap-2 px-2"
    >
      <V2Text
        as="div"
        variant="caption"
        weight="semibold"
        data-selection-ref="true"
        className={cn(
          TONE.subtleBg,
          "min-h-7 min-w-[76px] rounded-md border border-border px-2 py-1 text-center font-mono text-xs text-foreground",
        )}
      >
        {selectionRef}
      </V2Text>
      {hint ? (
        <V2Tooltip content={hint} side="bottom" asChild>
          {icon}
        </V2Tooltip>
      ) : (
        icon
      )}
      {children}
      {end}
    </div>
  );
};
FormulaBarFrame.displayName = "FormulaBarFrame";
