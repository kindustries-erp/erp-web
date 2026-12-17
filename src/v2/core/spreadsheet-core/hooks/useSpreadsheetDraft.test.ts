import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultSheet } from "./spreadsheetState.helper";
import {
  readSpreadsheetDraft,
  spreadsheetDraftKey,
  useSpreadsheetDraft,
  type SpreadsheetDraftSnapshot,
} from "./useSpreadsheetDraft";

const KEY = spreadsheetDraftKey("v2.test.draft:", 2);

function snapshot(
  overrides: Partial<SpreadsheetDraftSnapshot> = {},
): SpreadsheetDraftSnapshot {
  const sheet = createDefaultSheet(1);
  return {
    workbookId: null,
    title: "Nháp",
    sheets: [sheet],
    activeSheetId: sheet.id,
    selection: { start: { row: 1, col: 1 }, end: { row: 1, col: 1 } },
    isDirty: true,
    ...overrides,
  };
}

describe("useSpreadsheetDraft", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.sessionStorage.clear();
  });
  afterEach(() => vi.useRealTimers());

  it("writes the snapshot after the debounce and restores it", () => {
    const snap = snapshot();
    renderHook(() =>
      useSpreadsheetDraft({ storageKey: KEY, snapshot: snap, pending: null }),
    );
    expect(readSpreadsheetDraft(KEY)).toBeNull();

    act(() => vi.advanceTimersByTime(450));
    const draft = readSpreadsheetDraft(KEY);
    expect(draft?.title).toBe("Nháp");
    expect(draft?.selection.start).toEqual({ row: 1, col: 1 });
  });

  it("flushes immediately on unmount and applies the half-typed cell (tab switch)", () => {
    const snap = snapshot();
    const pending = { sheetId: snap.activeSheetId, addr: "B2", value: "42" };
    const { unmount } = renderHook(() =>
      useSpreadsheetDraft({ storageKey: KEY, snapshot: snap, pending }),
    );

    unmount();

    const draft = readSpreadsheetDraft(KEY);
    expect(draft?.sheets[0].cells.B2?.raw).toBe("42");
    expect(draft?.isDirty).toBe(true);
  });

  it("ignores corrupted or foreign-version data", () => {
    window.sessionStorage.setItem(KEY, "{not json");
    expect(readSpreadsheetDraft(KEY)).toBeNull();
    window.sessionStorage.setItem(KEY, JSON.stringify({ v: 99, sheets: [{}] }));
    expect(readSpreadsheetDraft(KEY)).toBeNull();
  });

  it("reports a write failure only once (quota exceeded)", () => {
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("QuotaExceededError");
      });
    const onWriteError = vi.fn();
    const { rerender, unmount } = renderHook(
      ({ s }) =>
        useSpreadsheetDraft({
          storageKey: KEY,
          snapshot: s,
          pending: null,
          onWriteError,
        }),
      { initialProps: { s: snapshot() } },
    );
    act(() => vi.advanceTimersByTime(450));
    rerender({ s: snapshot({ title: "Khác" }) });
    act(() => vi.advanceTimersByTime(450));
    unmount();

    expect(onWriteError).toHaveBeenCalledTimes(1);
    setItem.mockRestore();
  });

  it("clear() removes the draft", () => {
    const { result } = renderHook(() =>
      useSpreadsheetDraft({
        storageKey: KEY,
        snapshot: snapshot(),
        pending: null,
      }),
    );
    act(() => result.current.flush());
    expect(readSpreadsheetDraft(KEY)).not.toBeNull();
    act(() => result.current.clear());
    expect(readSpreadsheetDraft(KEY)).toBeNull();
  });

  it("falls back to a legacy key once, moving the draft to the new key", () => {
    const legacyKey = spreadsheetDraftKey("v2.legacy.draft:", 2);
    window.sessionStorage.setItem(
      legacyKey,
      JSON.stringify({ v: 1, ...snapshot({ title: "Cũ" }) }),
    );
    expect(readSpreadsheetDraft(KEY, [legacyKey])?.title).toBe("Cũ");
    expect(window.sessionStorage.getItem(legacyKey)).toBeNull();
    expect(readSpreadsheetDraft(KEY)?.title).toBe("Cũ");
  });
});
