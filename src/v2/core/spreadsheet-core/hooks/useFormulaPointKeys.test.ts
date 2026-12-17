import type * as React from "react";
import { act, renderHook } from "@testing-library/react";
import * as ReactRuntime from "react";
import { describe, expect, it, vi } from "vitest";
import {
  SpreadsheetEditMode,
  type CellCoord,
  type SpreadsheetSheet,
} from "../model";
import { useFormulaInputKeys } from "./useFormulaInputKeys";

function key(
  k: string,
  mods: { shiftKey?: boolean; ctrlKey?: boolean; altKey?: boolean } = {},
) {
  return {
    key: k,
    shiftKey: Boolean(mods.shiftKey),
    ctrlKey: Boolean(mods.ctrlKey),
    metaKey: false,
    altKey: Boolean(mods.altKey),
    preventDefault: vi.fn(),
    currentTarget: { selectionStart: null },
  } as unknown as React.KeyboardEvent<HTMLInputElement>;
}

/** Hook có state thật cho value/caret; mặc định ô đang sửa B1 (row 0, col 1). */
function setup(
  initial: string,
  initialMode = SpreadsheetEditMode.EDIT,
  opts: { origin?: CellCoord; cells?: SpreadsheetSheet["cells"] } = {},
) {
  const onCommit = vi.fn();
  const hook = renderHook(() => {
    const [value, setValue] = ReactRuntime.useState(initial);
    const [caret, setCaret] = ReactRuntime.useState(initial.length);
    const keys = useFormulaInputKeys({
      value,
      caretPos: caret,
      onChangeValue: setValue,
      onCaretChange: setCaret,
      onCommit,
      onCancel: vi.fn(),
      pointOrigin: opts.origin ?? { row: 0, col: 1 },
      pointBounds: { rowCount: 50, colCount: 10, cells: opts.cells },
      initialMode,
    });
    return { value, setValue, setCaret, keys };
  });
  const press = (e: React.KeyboardEvent<HTMLInputElement>) =>
    act(() => hook.result.current.keys.handleKeyDown(e));
  const type = (text: string) =>
    act(() => {
      const next = hook.result.current.value + text;
      hook.result.current.setValue(next);
      hook.result.current.setCaret(next.length);
    });
  return { hook, press, type, onCommit };
}

describe("point mode bằng phím", () => {
  it("=SUM( ↓ → B2, ↓ → B3, Shift+↓ → B3:B4", () => {
    const { hook, press } = setup("=SUM(");
    const down = key("ArrowDown");
    press(down);
    expect(down.preventDefault).toHaveBeenCalled();
    expect(hook.result.current.value).toBe("=SUM(B2");
    press(key("ArrowDown"));
    expect(hook.result.current.value).toBe("=SUM(B3");
    press(key("ArrowDown", { shiftKey: true }));
    expect(hook.result.current.value).toBe("=SUM(B3:B4");
  });

  it("gõ dấu phẩy rồi → chèn tham chiếu mới, không thay tham chiếu cũ", () => {
    const { hook, press, type } = setup("=SUM(");
    press(key("ArrowDown"));
    type(",");
    press(key("ArrowRight"));
    expect(hook.result.current.value).toBe("=SUM(B2,C1");
  });

  it("ENTER mode: ô số gõ thẳng, ↓ commit rồi xuống dòng", () => {
    const { press, onCommit } = setup("12", SpreadsheetEditMode.ENTER);
    press(key("ArrowDown"));
    expect(onCommit).toHaveBeenCalledWith(1, 0);
  });

  it("EDIT mode: ngoài chỗ trỏ được thì mũi tên để trình duyệt di chuyển con trỏ chữ", () => {
    const { hook, press, onCommit } = setup("=A1+B1");
    const left = key("ArrowLeft");
    press(left);
    expect(left.preventDefault).not.toHaveBeenCalled();
    expect(onCommit).not.toHaveBeenCalled();
    expect(hook.result.current.value).toBe("=A1+B1");
  });

  it("F2 đổi ENTER ↔ EDIT", () => {
    const { hook, press, onCommit } = setup("abc", SpreadsheetEditMode.ENTER);
    press(key("F2"));
    expect(hook.result.current.keys.mode).toBe(SpreadsheetEditMode.EDIT);
    press(key("ArrowDown"));
    expect(onCommit).not.toHaveBeenCalled();
    press(key("F2"));
    press(key("ArrowDown"));
    expect(onCommit).toHaveBeenCalledWith(1, 0);
  });

  it("mũi tên chọn gợi ý khi đang có danh sách hàm, không trỏ ô", () => {
    const { hook, press } = setup("=SU");
    press(key("ArrowDown"));
    expect(hook.result.current.value).toBe("=SU");
    expect(hook.result.current.keys.assistIdx).toBe(1);
  });

  describe("Ctrl / Ctrl+Shift + mũi tên", () => {
    // A1:A10 có số, đang sửa A11 (row 10, col 0).
    const cells = Object.fromEntries(
      Array.from({ length: 10 }, (_, i) => [`A${i + 1}`, { raw: String(i) }]),
    );
    const atA11 = (text: string) =>
      setup(text, SpreadsheetEditMode.EDIT, {
        origin: { row: 10, col: 0 },
        cells,
      });

    it("Ctrl+↑ nhảy tới mép vùng dữ liệu → A1", () => {
      const { hook, press } = atA11("=SUM(");
      const up = key("ArrowUp", { ctrlKey: true });
      press(up);
      expect(up.preventDefault).toHaveBeenCalled();
      expect(hook.result.current.value).toBe("=SUM(A1");
    });

    it("Ctrl+Shift+↑ chọn cả vùng A1:A10", () => {
      const { hook, press } = atA11("=SUM(");
      press(key("ArrowUp", { ctrlKey: true, shiftKey: true }));
      expect(hook.result.current.value).toBe("=SUM(A1:A10");
    });

    it("Ctrl+Shift+↓ nối tiếp từ vùng đã trỏ", () => {
      const { hook, press } = atA11("=SUM(");
      press(key("ArrowUp", { ctrlKey: true }));
      press(key("ArrowDown", { ctrlKey: true, shiftKey: true }));
      expect(hook.result.current.value).toBe("=SUM(A1:A10");
    });

    it("Alt + mũi tên vẫn bỏ qua", () => {
      const { hook, press } = atA11("=SUM(");
      press(key("ArrowUp", { altKey: true }));
      expect(hook.result.current.value).toBe("=SUM(");
    });
  });
});
