import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createDefaultSheet } from "../../../hooks/spreadsheetState.helper";
import {
  SpreadsheetGridCell,
  type SpreadsheetGridCellProps,
} from "./SpreadsheetGridCell";

const noop = () => {};

function renderCell(extra: Partial<SpreadsheetGridCellProps>) {
  const props: SpreadsheetGridCellProps = {
    row: 0,
    col: 0,
    width: 100,
    sheet: createDefaultSheet(1),
    isSelected: false,
    isActive: false,
    isEditing: false,
    editingValue: "",
    showFilterButton: false,
    evalMap: {},
    onMouseDown: noop,
    onMouseEnter: noop,
    onDoubleClick: noop,
    onChangeEditingValue: noop,
    onCommitEdit: noop,
    onCancelEdit: noop,
    onApplyFilter: noop,
    onSort: noop,
    ...extra,
  };
  render(
    <table>
      <tbody>
        <tr>
          <SpreadsheetGridCell {...props} />
        </tr>
      </tbody>
    </table>,
  );
  return document.querySelector('[data-cell="A1"]') as HTMLElement;
}

describe("SpreadsheetGridCell", () => {
  it("uses the theme border token for grid lines", () => {
    expect(renderCell({}).className).toContain("border-border");
  });

  it("tints and outlines a cell inside the selected range", () => {
    const cell = renderCell({
      isSelected: true,
      rangeShadow: "inset 0 1px 0 0 red",
    });
    expect(cell.style.backgroundImage).toContain("linear-gradient");
    expect(cell.style.boxShadow).toBe("inset 0 1px 0 0 red");
  });

  it("leaves cells outside the range untinted", () => {
    const cell = renderCell({});
    expect(cell.style.backgroundImage).toBe("");
    expect(cell.style.boxShadow).toBe("");
  });
});
