import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SheetGridColumn } from "../../../domain/types/sheetGrid.types";
import { ReconciliationColumnsButton } from "./ReconciliationColumnsButton";

const columns: SheetGridColumn[] = [
  { key: "code", header: "Mã", width: 1, format: "text", required: true },
  { key: "plate", header: "Biển số", width: 1, format: "text" },
  { key: "newDate", header: "Ngày", width: 1, format: "date" },
];

describe("ReconciliationColumnsButton", () => {
  it("báo cột ẩn có ô đã điền; hiện lại từng cột, khôi phục; cột bắt buộc không ẩn được", () => {
    const onToggle = vi.fn();
    const onReset = vi.fn();
    render(
      <ReconciliationColumnsButton
        columns={columns}
        hiddenKeys={["newDate"]}
        filledKeys={["newDate"]}
        customized
        onToggle={onToggle}
        onReorder={vi.fn()}
        onReset={onReset}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Cột (ẩn 1, có ô đã điền)" }),
    );
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Ngày (có ô đã điền)" }),
    );
    expect(onToggle).toHaveBeenCalledWith("newDate");
    expect(screen.getByRole("checkbox", { name: "Mã" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Khôi phục" }));
    expect(onReset).toHaveBeenCalled();
  });
});
