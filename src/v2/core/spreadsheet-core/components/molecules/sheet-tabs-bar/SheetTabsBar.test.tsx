import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createDefaultSheet } from "../../../hooks/spreadsheetState.helper";
import { SheetTabsBar } from "./SheetTabsBar";

describe("SheetTabsBar", () => {
  it("removes a sheet via its translated close button without selecting it", () => {
    const sheets = [createDefaultSheet(1), createDefaultSheet(2)];
    const onRemove = vi.fn();
    const onSelect = vi.fn();
    render(
      <SheetTabsBar
        sheets={sheets}
        activeSheetId={sheets[0].id}
        stats={{ sum: 0, avg: 0, count: 0, numericCount: 0 }}
        onSelectSheet={onSelect}
        onAddSheet={() => {}}
        onRenameSheet={() => {}}
        onRemoveSheet={onRemove}
      />,
    );

    const closeButtons = screen.getAllByRole("button", {
      name: new RegExp(sheets[1].name),
    });
    fireEvent.click(closeButtons[0]);

    expect(onRemove).toHaveBeenCalledWith(sheets[1].id);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("chế độ chỉ chọn: tab đúng vai trò, không có nút thêm, xóa, không đổi tên", () => {
    const onSelect = vi.fn();
    render(
      <SheetTabsBar
        sheets={[
          { id: "work", name: "Đối soát" },
          { id: "bank", name: "Sao kê" },
        ]}
        activeSheetId="work"
        stats={null}
        onSelectSheet={onSelect}
      />,
    );
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent(
      "Đối soát",
    );
    const bank = screen.getByRole("tab", { name: "Sao kê" });
    fireEvent.doubleClick(bank);
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.click(bank);
    expect(onSelect).toHaveBeenCalledWith("bank");
  });
});
