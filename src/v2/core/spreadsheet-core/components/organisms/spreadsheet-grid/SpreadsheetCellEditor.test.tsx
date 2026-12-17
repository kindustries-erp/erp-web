import { describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import {
  SpreadsheetCellEditor,
  type SpreadsheetCellEditorProps,
} from "./SpreadsheetCellEditor";

function renderEditor(overrides: Partial<SpreadsheetCellEditorProps> = {}) {
  const props: SpreadsheetCellEditorProps = {
    value: "12",
    caretPos: 2,
    onChangeValue: vi.fn(),
    onCaretChange: vi.fn(),
    onCommit: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
  const utils = render(<SpreadsheetCellEditor {...props} />);
  const input = utils.container.querySelector(
    '[data-cell-editor="true"]',
  ) as HTMLInputElement;
  return { props, input };
}

describe("SpreadsheetCellEditor", () => {
  it("focuses itself on mount without the native autoFocus scroll", () => {
    const focusSpy = vi.spyOn(HTMLElement.prototype, "focus");
    const { input } = renderEditor();
    expect(document.activeElement).toBe(input);
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    focusSpy.mockRestore();
  });

  it("commits with direction on Enter / Shift+Enter / Tab and cancels on Escape", () => {
    const { props, input } = renderEditor();
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    fireEvent.keyDown(input, { key: "Tab" });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(props.onCommit).toHaveBeenNthCalledWith(1, 1, 0);
    expect(props.onCommit).toHaveBeenNthCalledWith(2, -1, 0);
    expect(props.onCommit).toHaveBeenNthCalledWith(3, 0, 1);
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it("keeps a formula open when focus moves to a grid cell, commits otherwise", () => {
    const cell = document.createElement("td");
    cell.setAttribute("data-spreadsheet-cell", "true");
    cell.tabIndex = -1;
    document.body.appendChild(cell);

    const formula = renderEditor({ value: "=SUM(", caretPos: 5 });
    fireEvent.blur(formula.input, { relatedTarget: cell });
    expect(formula.props.onCommit).not.toHaveBeenCalled();

    const plain = renderEditor({ value: "abc", caretPos: 3 });
    fireEvent.blur(plain.input, { relatedTarget: cell });
    expect(plain.props.onCommit).toHaveBeenCalledWith();
    cell.remove();
  });

  it("shows formula suggestions while typing a function name", () => {
    renderEditor({ value: "=SU", caretPos: 3 });
    expect(document.querySelector("[data-formula-assist]")).not.toBeNull();
  });
});
