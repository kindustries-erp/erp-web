import type * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  useSpreadsheetGridClipboard,
  type UseSpreadsheetGridClipboardParams,
} from "./useSpreadsheetGridClipboard";

function clipEvent(
  text = "",
  target: HTMLElement = document.createElement("div"),
) {
  const data = new Map<string, string>([["text/plain", text]]);
  return {
    target,
    preventDefault: vi.fn(),
    clipboardData: {
      getData: (type: string) => data.get(type) ?? "",
      setData: vi.fn((type: string, value: string) => data.set(type, value)),
    },
  } as unknown as React.ClipboardEvent<HTMLElement> & {
    clipboardData: { setData: ReturnType<typeof vi.fn> };
  };
}

const keyInput = (k: string, mods: Partial<KeyboardEvent> = {}) => ({
  key: k,
  code: mods.code,
  ctrlKey: Boolean(mods.ctrlKey),
  metaKey: false,
  shiftKey: Boolean(mods.shiftKey),
  altKey: false,
});

function setup(overrides: Partial<UseSpreadsheetGridClipboardParams> = {}) {
  const params: UseSpreadsheetGridClipboardParams = {
    editingAddr: null,
    onCopyText: vi.fn(() => "1\t2"),
    onCutDone: vi.fn(),
    onPasteText: vi.fn(),
    onPasteValues: vi.fn(),
    ...overrides,
  };
  const { result } = renderHook(() => useSpreadsheetGridClipboard(params));
  return { params, result };
}

describe("useSpreadsheetGridClipboard", () => {
  it("copy ghi TSV vào clipboardData và chặn hành vi mặc định", () => {
    const { params, result } = setup();
    const e = clipEvent();
    act(() => result.current.handleCopy(e));
    expect(params.onCopyText).toHaveBeenCalled();
    expect(e.clipboardData.setData).toHaveBeenCalledWith("text/plain", "1\t2");
    expect(e.preventDefault).toHaveBeenCalled();
    expect(params.onCutDone).not.toHaveBeenCalled();
  });

  it("cut ghi clipboard rồi xóa vùng", () => {
    const { params, result } = setup();
    act(() => result.current.handleCut(clipEvent()));
    expect(params.onCutDone).toHaveBeenCalled();
  });

  it("đang sửa ô hoặc sự kiện từ ô nhập thì để trình duyệt xử lý văn bản", () => {
    const editing = setup({ editingAddr: "A1" });
    const e1 = clipEvent();
    act(() => editing.result.current.handleCopy(e1));
    expect(e1.preventDefault).not.toHaveBeenCalled();

    const { params, result } = setup();
    const e2 = clipEvent("abc", document.createElement("input"));
    act(() => result.current.handlePaste(e2));
    expect(params.onPasteText).not.toHaveBeenCalled();
    expect(e2.preventDefault).not.toHaveBeenCalled();
  });

  it("Ctrl+V dán thường, Ctrl+Shift+V dán giá trị", () => {
    const { params, result } = setup();
    act(() => result.current.handlePaste(clipEvent("5")));
    expect(params.onPasteText).toHaveBeenCalledWith("5");

    act(() =>
      result.current.trackKey(
        keyInput("V", { ctrlKey: true, shiftKey: true, code: "KeyV" }),
      ),
    );
    act(() => result.current.handlePaste(clipEvent("6")));
    expect(params.onPasteValues).toHaveBeenCalledWith("6");
  });

  it("cờ dán giá trị bị hủy khi bấm phím khác trước khi có sự kiện paste", () => {
    const { params, result } = setup();
    act(() =>
      result.current.trackKey(
        keyInput("V", { ctrlKey: true, shiftKey: true, code: "KeyV" }),
      ),
    );
    act(() => result.current.trackKey(keyInput("ArrowDown")));
    act(() => result.current.handlePaste(clipEvent("7")));
    expect(params.onPasteValues).not.toHaveBeenCalled();
    expect(params.onPasteText).toHaveBeenCalledWith("7");
  });
});
