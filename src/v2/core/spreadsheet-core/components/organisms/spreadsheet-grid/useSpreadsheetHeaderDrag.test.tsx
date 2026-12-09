import { act, fireEvent, renderHook } from "@testing-library/react";
import type * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SelectionRange } from "../../../model";
import { useSpreadsheetHeaderDrag } from "./useSpreadsheetHeaderDrag";

const sheet = { rowCount: 10, colCount: 4 };
const cell: SelectionRange = {
  start: { row: 0, col: 0 },
  end: { row: 0, col: 0 },
};
const rows = (a: number, b: number): SelectionRange => ({
  start: { row: a, col: 0 },
  end: { row: b, col: 3 },
});

const mouse = (extra: Partial<React.MouseEvent> = {}) =>
  ({
    button: 0,
    shiftKey: false,
    preventDefault: vi.fn(),
    ...extra,
  }) as unknown as React.MouseEvent;

function header(row: number) {
  const el = document.createElement("td");
  el.dataset.rowHeader = String(row);
  document.body.appendChild(el);
  return el;
}

describe("useSpreadsheetHeaderDrag", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("click số dòng chọn cả dòng, Shift mở rộng từ ô đang chọn", () => {
    const onSelect = vi.fn();
    const { result } = renderHook(() =>
      useSpreadsheetHeaderDrag({ sheet, selection: rows(2, 2), onSelect }),
    );
    act(() => result.current.startRowHeader(5, mouse()));
    expect(onSelect).toHaveBeenLastCalledWith(rows(5, 5));
    act(() => {
      fireEvent.mouseUp(window);
    });
    act(() => result.current.startRowHeader(6, mouse({ shiftKey: true })));
    expect(onSelect).toHaveBeenLastCalledWith(rows(2, 6));
  });

  it("kéo khối dòng đã chọn trọn: hiện vạch báo và gọi onMoveRows khi thả", () => {
    const onMoveRows = vi.fn();
    const { result } = renderHook(() =>
      useSpreadsheetHeaderDrag({
        sheet,
        selection: rows(1, 2),
        onSelect: vi.fn(),
        onMoveRows,
      }),
    );
    const target = header(6);
    act(() => result.current.startRowHeader(1, mouse()));
    act(() => {
      fireEvent.mouseMove(target);
    });
    expect(result.current.drop).toEqual({ axis: "row", at: 6 });
    act(() => {
      fireEvent.mouseUp(window);
    });
    expect(onMoveRows).toHaveBeenCalledWith(6);
    expect(result.current.drop).toBeNull();
  });

  it("Esc hủy kéo, thả trong khối thì không dời", () => {
    const onMoveRows = vi.fn();
    const { result } = renderHook(() =>
      useSpreadsheetHeaderDrag({
        sheet,
        selection: rows(1, 2),
        onSelect: vi.fn(),
        onMoveRows,
      }),
    );
    act(() => result.current.startRowHeader(2, mouse()));
    act(() => {
      fireEvent.mouseMove(header(8));
      fireEvent.keyDown(window, { key: "Escape" });
      fireEvent.mouseUp(window);
    });
    act(() => result.current.startRowHeader(2, mouse()));
    act(() => {
      fireEvent.mouseMove(header(2));
      fireEvent.mouseUp(window);
    });
    expect(onMoveRows).not.toHaveBeenCalled();
  });

  it("bỏ qua khi đang sửa ô hoặc khối chưa chọn trọn dòng", () => {
    const onSelect = vi.fn();
    const onMoveRows = vi.fn();
    const { result } = renderHook(() =>
      useSpreadsheetHeaderDrag({
        sheet,
        selection: cell,
        disabled: true,
        onSelect,
        onMoveRows,
      }),
    );
    act(() => result.current.startRowHeader(0, mouse()));
    expect(onSelect).not.toHaveBeenCalled();
  });
});
