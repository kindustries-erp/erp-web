import * as React from "react";
import { FormulaBarFrame } from "@/v2/core/spreadsheet-core";
import { V2Input, V2Text } from "@/v2/shared/components";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type {
  SheetGridFormulas,
  SheetGridStep,
} from "./ReconciliationSheetGrid.type";

export interface SheetGridInputBarProps {
  selectionRef: string;
  text: string;
  editable: boolean;
  /** Ô tự tính: hiện công thức, kết quả ở cuối thanh. */
  formula?: ReturnType<SheetGridFormulas["cell"]>;
  result?: string;
  /** `raw` là `null` khi không đổi gì, chỉ đi sang ô kế. */
  onCommit: (raw: string | null, step?: SheetGridStep) => void;
  /** Trả con trỏ về lưới. */
  onDone: () => void;
}

/** Thanh địa chỉ và nội dung ô đang đứng. Enter hoặc rời ô thì ghi, Esc bỏ. Cha đổi `key` khi đổi ô. */
export const SheetGridInputBar: React.FC<SheetGridInputBarProps> = ({
  selectionRef,
  text,
  editable,
  formula = null,
  result,
  onCommit,
  onDone,
}) => {
  const k = useReconciliationText();
  const [draft, setDraft] = React.useState<string | null>(null);
  // Ghi xong mới trả con trỏ, lúc đó `onBlur` không được ghi lần nữa.
  const pending = React.useRef<string | null>(null);
  const change = (next: string | null) => {
    pending.current = next;
    setDraft(next);
  };
  const commit = (step?: SheetGridStep) => {
    const raw = pending.current;
    change(null);
    const changed = raw !== null && raw !== text;
    if (changed || step) onCommit(changed ? raw : null, step);
  };

  const shown = !formula
    ? text
    : "formula" in formula
      ? formula.formula
      : k("sheetGrid.formulaFiltered");

  return (
    <FormulaBarFrame selectionRef={selectionRef}>
      <V2Input
        aria-label={k("sheetGrid.cellInput")}
        value={draft ?? shown}
        readOnly={!editable}
        placeholder={k(
          editable ? "sheetGrid.inputHint" : "sheetGrid.readOnlyCell",
        )}
        onChange={(event) => change(event.target.value)}
        onBlur={() => commit()}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter" || event.key === "Tab") {
            if (!editable) return;
            event.preventDefault();
            const back = event.shiftKey;
            if (event.key === "Enter") commit(back ? "up" : "down");
            else commit(back ? "left" : "right");
            onDone();
          } else if (event.key === "Escape") {
            change(null);
            onDone();
          }
        }}
        containerClassName="flex-1"
        className="h-8 border-0 bg-transparent font-mono text-sm shadow-none focus-visible:ring-0"
      />
      {formula && (
        <V2Text
          as="span"
          variant="body-sm"
          weight="semibold"
          className="max-w-[40%] shrink-0 truncate px-3"
          title={result}
        >
          {result}
        </V2Text>
      )}
    </FormulaBarFrame>
  );
};
SheetGridInputBar.displayName = "SheetGridInputBar";
