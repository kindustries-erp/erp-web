import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { evaluateWorkbook } from "../../../model";
import {
  createDefaultSheet,
  updateCellInSheet,
} from "../../../hooks/spreadsheetState.helper";
import { SpreadsheetColumnFilterPopover } from "./SpreadsheetColumnFilterPopover";

function buildSheet() {
  let sheet = createDefaultSheet(1);
  sheet = updateCellInSheet(sheet, "A1", "Loại");
  sheet = updateCellInSheet(sheet, "A2", "Xăng");
  sheet = updateCellInSheet(sheet, "A3", "Ăn uống");
  return { ...sheet, filterRow: 0 };
}

describe("SpreadsheetColumnFilterPopover", () => {
  it("applies only the values left checked", () => {
    const sheet = buildSheet();
    const evalMap = evaluateWorkbook([sheet])[sheet.id];
    const onApply = vi.fn();
    render(
      <SpreadsheetColumnFilterPopover
        col={0}
        sheet={sheet}
        evalMap={evalMap}
        onApplyFilter={onApply}
        onSort={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /lọc|filter/i }));
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(2);
    fireEvent.click(boxes[0]); // bỏ chọn "Ăn uống" (sắp theo vi)
    fireEvent.click(screen.getByRole("button", { name: /áp dụng|apply/i }));

    expect(onApply).toHaveBeenCalledWith(0, ["Xăng"]);
  });

  it("excludes values after filterRowEnd from filter options", () => {
    const sheet = {
      ...updateCellInSheet(buildSheet(), "A4", "Ngoài vùng"),
      filterRowEnd: 2,
    };
    const evalMap = evaluateWorkbook([sheet])[sheet.id];
    render(
      <SpreadsheetColumnFilterPopover
        col={0}
        sheet={sheet}
        evalMap={evalMap}
        onApplyFilter={() => {}}
        onSort={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /lọc|filter/i }));
    expect(screen.queryByText("Ngoài vùng")).toBeNull();
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
  });
});
