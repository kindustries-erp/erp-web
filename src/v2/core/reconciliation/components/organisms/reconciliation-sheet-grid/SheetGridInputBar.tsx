import * as React from "react";
import { FormulaBarFrame } from "@/v2/core/spreadsheet-core";
import { V2Input } from "@/v2/shared/components";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { SheetGridStep } from "./ReconciliationSheetGrid.type";

export interface SheetGridInputBarProps {
  selectionRef: string;
  text: string;
  editable: boolean;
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

  return (
    <FormulaBarFrame selectionRef={selectionRef}>
      <V2Input
        aria-label={k("sheetGrid.cellInput")}
        value={draft ?? text}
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
    </FormulaBarFrame>
  );
};
SheetGridInputBar.displayName = "SheetGridInputBar";
