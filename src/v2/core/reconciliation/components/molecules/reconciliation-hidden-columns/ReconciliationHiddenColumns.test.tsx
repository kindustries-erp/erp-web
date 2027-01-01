import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SheetGridColumn } from "../../../domain/types/sheetGrid.types";
import { ReconciliationHiddenColumns } from "./ReconciliationHiddenColumns";

const columns: SheetGridColumn[] = [
  { key: "plate", header: "Biển số", width: 1, format: "text" },
  { key: "newDate", header: "Ngày", width: 1, format: "date" },
];

describe("ReconciliationHiddenColumns", () => {
  it("báo số cột ẩn có ô đã điền, hiện lại một cột hoặc tất cả", () => {
    const onShow = vi.fn();
    render(
      <ReconciliationHiddenColumns
        columns={columns}
        filledKeys={["newDate"]}
        onShow={onShow}
      />,
    );
    const open = () =>
      fireEvent.click(
        screen.getByRole("button", { name: "2 cột đang ẩn, có ô đã điền" }),
      );
    open();
    fireEvent.click(screen.getByText("Ngày (có ô đã điền)"));
    expect(onShow).toHaveBeenLastCalledWith(["newDate"]);
    open();
    fireEvent.click(screen.getByText("Hiện tất cả"));
    expect(onShow).toHaveBeenLastCalledWith();
  });

  it("không ẩn cột nào thì không có nút", () => {
    const { container } = render(
      <ReconciliationHiddenColumns columns={[]} onShow={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
