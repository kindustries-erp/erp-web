import * as React from "react";
import { FunctionSquare, HelpCircle } from "lucide-react";
import { V2Input, V2Popover, V2Text, V2Tooltip } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CellCoord } from "../../../model";
import { useFormulaInputKeys } from "../../../hooks/useFormulaInputKeys";
import type { FormulaPointBounds } from "../../../hooks/useFormulaPointKeys";
import { FormulaAssistFloating } from "../formula-assist";
import { SpreadsheetToolbarButton } from "../spreadsheet-toolbar";
import { FormulaHelpContent } from "./FormulaHelpContent";
import { cn } from "@/v2/shared/utils/cn";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";

export interface FormulaBarProps {
  selectionRef: string;
  value: string;
  caretPos?: number;
  onChange: (val: string) => void;
  onCaretChange?: (pos: number) => void;
  /** Enter: (1, 0) xuống ô dưới; Shift+Enter: (-1, 0); Tab: (0, ±1). */
  /** fillSelection: Ctrl+Enter, điền giá trị vào cả vùng đang chọn. */
  onCommit: (dRow: number, dCol: number, fillSelection?: boolean) => void;
  onCancel: () => void;
  /** Ô hiện hành + kích thước sheet: mũi tên trỏ ô khi đang gõ công thức trên thanh fx. */
  pointOrigin?: CellCoord;
  pointBounds?: FormulaPointBounds;
}

const FORMULA_SAFE_TARGETS = "[data-spreadsheet-cell], [data-formula-assist]";

export const FormulaBar: React.FC<FormulaBarProps> = ({
  selectionRef,
  value,
  caretPos,
  onChange,
  onCaretChange,
  onCommit,
  onCancel,
  pointOrigin,
  pointBounds,
}) => {
  const { t } = useV2Translation();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [focused, setFocused] = React.useState(false);
  const keys = useFormulaInputKeys({
    value,
    caretPos: caretPos ?? value.length,
    assistEnabled: focused,
    inputRef,
    onChangeValue: onChange,
    onCaretChange,
    onCommit,
    onCancel,
    pointOrigin,
    pointBounds,
  });

  const syncCaret = (el: HTMLInputElement) =>
    onCaretChange?.(el.selectionStart ?? el.value.length);

  return (
    <div
      data-formula-bar="true"
      className="relative flex h-11 items-center gap-2 px-2"
    >
      <V2Text
        as="div"
        variant="caption"
        weight="semibold"
        className={cn(
          TONE.subtleBg,
          "min-w-[76px] rounded-md border border-border px-2 py-1 text-center font-mono text-xs text-foreground",
        )}
      >
        {selectionRef}
      </V2Text>

      <V2Tooltip
        content={t("v2.spreadsheet.formula.fxTooltip")}
        side="bottom"
        asChild
      >
        <FunctionSquare className="h-4 w-4 shrink-0 cursor-help text-primary" />
      </V2Tooltip>

      <FormulaAssistFloating
        context={keys.assistContext}
        selectedIndex={keys.assistIdx}
        onSelectFunction={keys.selectFunction}
      >
        <div className="flex-1">
          <V2Input
            ref={inputRef}
            value={value}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              const next = e.relatedTarget as HTMLElement | null;
              if (value.startsWith("=") && next?.closest(FORMULA_SAFE_TARGETS))
                return;
              setFocused(false);
            }}
            onChange={(e) => {
              onChange(e.target.value);
              syncCaret(e.target);
            }}
            onSelect={(e) => syncCaret(e.currentTarget)}
            onKeyUp={(e) => syncCaret(e.currentTarget)}
            onKeyDown={keys.handleKeyDown}
            placeholder={t("v2.spreadsheet.formula.placeholder")}
            containerClassName="flex-1"
            className="h-8 border-0 bg-transparent font-mono text-sm shadow-none focus-visible:ring-0"
          />
        </div>
      </FormulaAssistFloating>

      <V2Popover
        content={<FormulaHelpContent />}
        align="end"
        className="w-auto p-3"
        trigger={
          <SpreadsheetToolbarButton
            label={t("v2.spreadsheet.formula.helpButtonTooltip")}
            icon={<HelpCircle className="h-4 w-4" />}
          />
        }
      />
    </div>
  );
};
