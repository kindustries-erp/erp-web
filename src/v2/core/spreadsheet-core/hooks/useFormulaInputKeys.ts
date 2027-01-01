import * as React from "react";
import {
  applyFunctionAutocomplete,
  cycleAbsoluteRefAtCaret,
  getActiveFormulaContext,
  SpreadsheetEditMode,
  type ActiveFormulaContext,
  type CellCoord,
} from "../model";
import {
  FORMULA_ARROWS,
  useFormulaPointKeys,
  type FormulaPointBounds,
} from "./useFormulaPointKeys";

export interface UseFormulaInputKeysParams {
  value: string;
  caretPos: number;
  /** Tắt gợi ý (ví dụ thanh fx chưa focus). Mặc định bật. */
  assistEnabled?: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onChangeValue: (val: string) => void;
  onCaretChange?: (pos: number) => void;
  /**
   * dRow/dCol: ô cần di chuyển tới sau khi commit (Enter xuống, Shift+Enter lên, Tab phải...).
   * fillSelection: Ctrl+Enter, điền giá trị vào cả vùng đang chọn và giữ nguyên vùng chọn.
   */
  onCommit: (dRow: number, dCol: number, fillSelection?: boolean) => void;
  onCancel: () => void;
  /** Ô đang sửa và kích thước sheet: bật trỏ ô bằng mũi tên (point mode). */
  pointOrigin?: CellCoord;
  pointBounds?: FormulaPointBounds;
  /** ENTER khi bắt đầu bằng cách gõ thẳng vào ô; mặc định EDIT. F2 đổi qua lại. */
  initialMode?: SpreadsheetEditMode;
}

/**
 * React gộp `onSelect` vào chính lượt `keydown` khi con trỏ vừa đổi vì gõ nhanh. Lúc đó ô chưa nhận
 * giá trị mới (vừa chọn gợi ý bằng Tab), đọc vị trí con trỏ sẽ ra số cũ và đè lên số đúng.
 */
export const isStaleSelect = (e: React.SyntheticEvent) =>
  e.nativeEvent.type === "keydown";

export interface UseFormulaInputKeysResult {
  assistContext: ActiveFormulaContext | null;
  assistIdx: number;
  selectFunction: (fnName: string) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  mode: SpreadsheetEditMode;
}

/**
 * Xử lý phím chung cho ô đang sửa trên lưới và thanh công thức `fx`:
 * điều hướng gợi ý hàm, trỏ ô bằng mũi tên (point mode, xem `SpreadsheetEditMode`),
 * F2 đổi chế độ, F4 khóa `$`, Enter/Tab/Escape để commit hoặc hủy.
 */
export function useFormulaInputKeys(
  params: UseFormulaInputKeysParams,
): UseFormulaInputKeysResult {
  const {
    value,
    caretPos,
    assistEnabled = true,
    inputRef,
    onChangeValue,
    onCaretChange,
    onCommit,
    onCancel,
  } = params;
  const [assistIdx, setAssistIdx] = React.useState(0);
  const [mode, setMode] = React.useState(
    params.initialMode ?? SpreadsheetEditMode.EDIT,
  );
  const point = useFormulaPointKeys({
    value,
    caretPos,
    origin: params.pointOrigin,
    bounds: params.pointBounds,
    inputRef,
    onChangeValue,
    onCaretChange,
  });

  const assistContext = React.useMemo(
    () => (assistEnabled ? getActiveFormulaContext(value, caretPos) : null),
    [assistEnabled, value, caretPos],
  );
  const prefix =
    assistContext?.kind === "autocomplete" ? assistContext.prefix : "";

  React.useEffect(() => {
    setAssistIdx(0);
  }, [prefix]);

  const selectFunction = React.useCallback(
    (fnName: string) => {
      const res = applyFunctionAutocomplete(value, caretPos, fnName);
      onChangeValue(res.nextValue);
      onCaretChange?.(res.nextCaret);
      const el = inputRef?.current;
      if (el) {
        requestAnimationFrame(() => {
          el.focus({ preventScroll: true });
          el.setSelectionRange(res.nextCaret, res.nextCaret);
        });
      }
    },
    [caretPos, inputRef, onCaretChange, onChangeValue, value],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const matches =
      assistContext?.kind === "autocomplete" ? assistContext.matches : [];
    if (matches.length > 0) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setAssistIdx((prev) => (prev + step + matches.length) % matches.length);
        return;
      }
      if (e.key === "Tab" || e.key === "Enter") {
        e.preventDefault();
        const chosen = matches[assistIdx] ?? matches[0];
        if (chosen) selectFunction(chosen.name);
        return;
      }
    }

    if (e.key === "F2") {
      e.preventDefault();
      setMode((m) =>
        m === SpreadsheetEditMode.ENTER
          ? SpreadsheetEditMode.EDIT
          : SpreadsheetEditMode.ENTER,
      );
      return;
    }

    const arrow = FORMULA_ARROWS[e.key];
    if (arrow) {
      if (point.handlePointArrow(e)) return;
      if (mode === SpreadsheetEditMode.ENTER && !e.altKey) {
        e.preventDefault();
        onCommit(arrow[0], arrow[1]);
      }
      return;
    }

    if (e.key === "F4" && value.startsWith("=")) {
      e.preventDefault();
      const cycled = cycleAbsoluteRefAtCaret(
        value,
        e.currentTarget.selectionStart ?? caretPos,
      );
      if (cycled) {
        onChangeValue(cycled.nextValue);
        onCaretChange?.(cycled.nextCaret);
      }
      return;
    }

    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onCommit(0, 0, true);
    } else if (e.key === "Enter") {
      e.preventDefault();
      onCommit(e.shiftKey ? -1 : 1, 0);
    } else if (e.key === "Tab") {
      e.preventDefault();
      onCommit(0, e.shiftKey ? -1 : 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  };

  return { assistContext, assistIdx, selectFunction, handleKeyDown, mode };
}
