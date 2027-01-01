import * as React from "react";
import { V2Input } from "@/v2/shared/components";
import type { CellCoord, SpreadsheetEditMode } from "../../../model";
import {
  isStaleSelect,
  useFormulaInputKeys,
} from "../../../hooks/useFormulaInputKeys";
import type { FormulaPointBounds } from "../../../hooks/useFormulaPointKeys";
import { FormulaAssistFloating } from "../../molecules/formula-assist";

export interface SpreadsheetCellEditorProps {
  value: string;
  caretPos: number;
  onChangeValue: (val: string) => void;
  onCaretChange: (pos: number) => void;
  /** dRow/dCol: hướng di chuyển sau khi commit; bỏ trống khi commit do blur. */
  onCommit: (dRow?: number, dCol?: number, fillSelection?: boolean) => void;
  onCancel: () => void;
  /** Ô đang sửa + kích thước sheet: mũi tên trỏ ô khi đang gõ công thức. */
  pointOrigin?: CellCoord;
  pointBounds?: FormulaPointBounds;
  initialMode?: SpreadsheetEditMode;
}

/** Phần tử nhận focus mà không làm commit công thức đang gõ dở. */
const FORMULA_SAFE_TARGETS =
  "[data-spreadsheet-cell], [data-formula-bar], [data-formula-assist]";

export const SpreadsheetCellEditor: React.FC<SpreadsheetCellEditorProps> = ({
  value,
  caretPos,
  onChangeValue,
  onCaretChange,
  onCommit,
  onCancel,
  pointOrigin,
  pointBounds,
  initialMode,
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const keys = useFormulaInputKeys({
    value,
    caretPos,
    inputRef,
    onChangeValue,
    onCaretChange,
    onCommit,
    onCancel,
    pointOrigin,
    pointBounds,
    initialMode,
  });

  // Focus khi mở editor, không cuộn trang (autoFocus mặc định sẽ cuộn).
  const initialCaretRef = React.useRef(caretPos);
  React.useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(initialCaretRef.current, initialCaretRef.current);
  }, []);

  // Đồng bộ caret khi giá trị bị đổi từ bên ngoài (chèn tham chiếu bằng chuột, chọn gợi ý).
  React.useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el || document.activeElement !== el) return;
    const pos = Math.max(0, Math.min(caretPos, value.length));
    if (el.selectionStart !== pos || el.selectionEnd !== pos)
      el.setSelectionRange(pos, pos);
  }, [caretPos, value]);

  const syncCaret = (el: HTMLInputElement) =>
    onCaretChange(el.selectionStart ?? el.value.length);

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const next = e.relatedTarget as HTMLElement | null;
    if (value.startsWith("=") && next?.closest(FORMULA_SAFE_TARGETS)) return;
    onCommit();
  };

  return (
    <FormulaAssistFloating
      context={keys.assistContext}
      selectedIndex={keys.assistIdx}
      onSelectFunction={keys.selectFunction}
    >
      <div className="relative h-full w-full">
        <V2Input
          ref={inputRef}
          variant="ghost"
          data-cell-editor="true"
          value={value}
          onChange={(e) => {
            onChangeValue(e.target.value);
            syncCaret(e.target);
          }}
          onSelect={(e) => {
            if (!isStaleSelect(e)) syncCaret(e.currentTarget);
          }}
          onKeyUp={(e) => {
            if (e.key !== "Tab" && e.key !== "Enter" && e.key !== "F4")
              syncCaret(e.currentTarget);
          }}
          onKeyDown={keys.handleKeyDown}
          onBlur={handleBlur}
          containerClassName="h-full"
          inputClassName="h-full rounded-none bg-background px-0.5 font-mono text-base outline-none hover:bg-background sm:text-xs"
        />
      </div>
    </FormulaAssistFloating>
  );
};
