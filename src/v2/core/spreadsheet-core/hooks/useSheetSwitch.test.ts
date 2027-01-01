import { act, renderHook } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";
import type { SelectionRange } from "../model";
import { createDefaultSheet } from "./spreadsheetState.helper";
import { neighborSheetId, useSheetSwitch } from "./useSheetSwitch";

const sheets = [1, 2, 3].map((n) => ({
  ...createDefaultSheet(n),
  id: `s${n}`,
}));
const at = (row: number, col: number): SelectionRange => ({
  start: { row, col },
  end: { row, col },
});

const setup = (editing = false) =>
  renderHook(() => {
    const [activeSheetId, setActiveSheetId] = React.useState("s1");
    const [selection, setSelection] = React.useState(at(4, 2));
    const params = { sheets, activeSheetId, setActiveSheetId, editing };
    return {
      activeSheetId,
      selection,
      ...useSheetSwitch({ ...params, selection, setSelection }),
    };
  });

describe("useSheetSwitch", () => {
  it("sheet đầu, sheet cuối thì dừng", () => {
    expect(neighborSheetId(sheets, "s1", 1)).toBe("s2");
    expect(neighborSheetId(sheets, "s1", -1)).toBeNull();
    expect(neighborSheetId(sheets, "s3", 1)).toBeNull();
  });

  it("sheet mới đứng ở A1, quay lại thì đúng ô cũ", () => {
    const { result } = setup();
    act(() => result.current.stepSheet(1));
    expect(result.current.activeSheetId).toBe("s2");
    expect(result.current.selection).toEqual(at(0, 0));
    act(() => result.current.stepSheet(-1));
    expect(result.current.selection).toEqual(at(4, 2));
    act(() => result.current.stepSheet(-1));
    expect(result.current.activeSheetId).toBe("s1");
  });

  it("đang gõ dở thì giữ vùng chọn", () => {
    const { result } = setup(true);
    act(() => result.current.selectSheet("s2"));
    expect(result.current.activeSheetId).toBe("s2");
    expect(result.current.selection).toEqual(at(4, 2));
  });
});
