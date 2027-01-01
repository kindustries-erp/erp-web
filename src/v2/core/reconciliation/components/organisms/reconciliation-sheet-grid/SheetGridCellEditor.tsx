import * as React from "react";
import {
  V2Combobox,
  V2DatePicker,
  V2Input,
  V2NumberInput,
} from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import {
  coerceSheetValue,
  filterSheetOptions,
} from "../../../domain/rules/sheetGrid.rule";
import type {
  SheetGridEditor,
  SheetGridValue,
} from "../../../domain/types/sheetGrid.types";
import { SHEET_EDITOR_FIELD, SHEET_EDITOR_PANEL } from "./SheetGrid.styles";
import { SheetGridEditorExtra } from "./SheetGridEditorExtra";
import type { SheetGridStep } from "./ReconciliationSheetGrid.type";

export interface SheetGridCellEditorProps {
  editor: SheetGridEditor;
  value: SheetGridValue;
  initial?: string;
  ariaLabel: string;
  /** `undefined`: chữ gõ vào không nhận được. */
  onCommit: (value: SheetGridValue | undefined, next?: SheetGridStep) => void;
  onCancel: () => void;
}

/** Vẽ hàng nghìn lựa chọn thì mở ô mất hơn một giây; phần sau vẫn tìm được bằng cách gõ. */
const MAX_OPTIONS = 200;

const stepOf = (event: React.KeyboardEvent): SheetGridStep | null => {
  if (event.key === "Enter") return event.shiftKey ? "up" : "down";
  if (event.key === "Tab") return event.shiftKey ? "left" : "right";
  return null;
};

/**
 * Ô đang sửa. Chữ và số ghi khi rời ô, Enter hoặc Tab; ngày và danh sách ghi ngay khi chọn. Gõ thẳng số vào ô ngày thì
 * nhập bằng chữ, gõ chữ vào ô danh sách thì tìm luôn. Esc bỏ.
 */
export const SheetGridCellEditor: React.FC<SheetGridCellEditorProps> = ({
  editor,
  value,
  initial,
  ariaLabel,
  onCommit,
  onCancel,
}) => {
  // `=` ở ô tiền: gõ phép tính bằng chữ, ghi kết quả.
  const [formula, setFormula] = React.useState(
    editor.type === "money" && initial === "=",
  );
  const [draft, setDraft] = React.useState<SheetGridValue>(() => {
    if (initial === undefined) return value;
    if (editor.type !== "money" || formula) return initial;
    return /\d/.test(initial) ? Number(initial) : value;
  });
  const [query, setQuery] = React.useState(initial ?? "");
  const [more, setMore] = React.useState(false);
  const done = React.useRef(false);
  const finish = (act: () => void) => {
    if (done.current) return;
    done.current = true;
    act();
  };

  const typedDate = editor.type === "date" && /\d/.test(initial ?? "");

  if (editor.type === "date" && !typedDate) {
    return (
      <V2DatePicker
        aria-label={ariaLabel}
        value={value === null ? null : String(value)}
        clearable
        open
        onOpenChange={(open) => !open && finish(onCancel)}
        onValueChange={(next) => finish(() => onCommit(next))}
        triggerClassName={SHEET_EDITOR_FIELD}
        panelClassName={SHEET_EDITOR_PANEL}
      />
    );
  }
  if (editor.type === "select") {
    const shown = more
      ? editor.options
      : editor.options.filter((o) => !o.extra);
    return (
      <V2Combobox
        aria-label={ariaLabel}
        value={editor.current ?? (value === null ? null : String(value))}
        options={filterSheetOptions(shown, query).slice(0, MAX_OPTIONS)}
        clientFilter={false}
        searchDebounceMs={0}
        onSearchChange={setQuery}
        searchPlaceholder={editor.searchPlaceholder}
        emptyLabel={editor.emptyLabel}
        fallbackLabel={value === null ? undefined : String(value)}
        clearable
        triggerClassName={SHEET_EDITOR_FIELD}
        panelClassName={SHEET_EDITOR_PANEL}
        panelExtra={
          <SheetGridEditorExtra
            editor={editor}
            filled={value !== null}
            more={more}
            onMoreChange={setMore}
            onClear={() => finish(() => onCommit(null))}
          />
        }
        defaultOpen
        defaultSearch={initial}
        onValueChange={(next) => finish(() => onCommit(next))}
      />
    );
  }
  const result = () =>
    typedDate || formula
      ? coerceSheetValue(editor, String(draft ?? ""))
      : draft;
  const keys = {
    autoFocus: true,
    "aria-label": ariaLabel,
    onKeyDown: (event: React.KeyboardEvent) => {
      event.stopPropagation();
      const step = stepOf(event);
      if (step) {
        event.preventDefault();
        finish(() => onCommit(result(), step));
      }
      if (event.key === "Escape") finish(onCancel);
      if (event.key === "=" && editor.type === "money" && !formula) {
        event.preventDefault();
        setFormula(true);
        setDraft("=");
      }
    },
  };
  if (editor.type === "money" && !formula) {
    return (
      <V2NumberInput
        {...keys}
        value={draft === null || draft === "" ? null : Number(draft)}
        onValueChange={setDraft}
        onBlur={() => finish(() => onCommit(draft))}
        min={0}
        showCalculator={false}
        className={`${SHEET_EDITOR_FIELD} text-right`}
      />
    );
  }
  return (
    <V2Input
      {...keys}
      value={String(draft ?? "")}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => finish(() => onCommit(result()))}
      className={cn(SHEET_EDITOR_FIELD, formula && "text-right")}
    />
  );
};
SheetGridCellEditor.displayName = "SheetGridCellEditor";
