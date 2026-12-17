import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SpreadsheetFindScope } from "../../../model";
import type { SpreadsheetFindReplace } from "../../../hooks/useSpreadsheetFindReplace";
import { SpreadsheetFindReplacePanel } from "./SpreadsheetFindReplacePanel";

const makeFind = (over: Partial<SpreadsheetFindReplace> = {}) =>
  ({
    open: true,
    showReplace: true,
    openPanel: vi.fn(),
    close: vi.fn(),
    query: "abc",
    setQuery: vi.fn(),
    replacement: "",
    setReplacement: vi.fn(),
    matchCase: false,
    toggleMatchCase: vi.fn(),
    scope: SpreadsheetFindScope.VALUES,
    toggleScope: vi.fn(),
    matches: ["A1", "B2"],
    index: 0,
    next: vi.fn(),
    prev: vi.fn(),
    replaceCurrent: vi.fn(),
    replaceAll: vi.fn(),
    ...over,
  }) as SpreadsheetFindReplace;

describe("SpreadsheetFindReplacePanel", () => {
  it("hiện bộ đếm, Enter sang kết quả sau, nút Thay tất cả", () => {
    const find = makeFind();
    render(<SpreadsheetFindReplacePanel find={find} />);
    expect(screen.getByText("1/2")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Tìm..." }), {
      key: "Enter",
    });
    expect(find.next).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Thay tất cả" }));
    expect(find.replaceAll).toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Khớp chữ hoa/thường" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("ẩn khi đóng; Ctrl+F không có ô thay thế", () => {
    const { rerender } = render(
      <SpreadsheetFindReplacePanel find={makeFind({ open: false })} />,
    );
    expect(document.querySelector('[data-spreadsheet-find="true"]')).toBeNull();
    rerender(
      <SpreadsheetFindReplacePanel find={makeFind({ showReplace: false })} />,
    );
    expect(screen.queryByRole("button", { name: "Thay tất cả" })).toBeNull();
  });
});
