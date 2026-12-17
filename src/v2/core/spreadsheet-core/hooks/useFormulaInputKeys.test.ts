import type * as React from "react";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  useFormulaInputKeys,
  type UseFormulaInputKeysParams,
} from "./useFormulaInputKeys";

function keyEvent(
  key: string,
  opts: { shiftKey?: boolean; ctrlKey?: boolean; selectionStart?: number } = {},
) {
  return {
    key,
    shiftKey: Boolean(opts.shiftKey),
    ctrlKey: Boolean(opts.ctrlKey),
    preventDefault: vi.fn(),
    currentTarget: { selectionStart: opts.selectionStart ?? null },
  } as unknown as React.KeyboardEvent<HTMLInputElement>;
}

function setup(overrides: Partial<UseFormulaInputKeysParams> = {}) {
  const props: UseFormulaInputKeysParams = {
    value: "",
    caretPos: 0,
    onChangeValue: vi.fn(),
    onCaretChange: vi.fn(),
    onCommit: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
  const hook = renderHook(() => useFormulaInputKeys(props));
  return { props, hook };
}

describe("useFormulaInputKeys", () => {
  it("maps Enter/Shift+Enter/Tab/Shift+Tab/Escape to commit direction or cancel", () => {
    const { props, hook } = setup({ value: "12", caretPos: 2 });
    const run = (e: React.KeyboardEvent<HTMLInputElement>) =>
      act(() => hook.result.current.handleKeyDown(e));

    run(keyEvent("Enter"));
    run(keyEvent("Enter", { shiftKey: true }));
    run(keyEvent("Tab"));
    run(keyEvent("Tab", { shiftKey: true }));
    run(keyEvent("Escape"));

    expect(props.onCommit).toHaveBeenNthCalledWith(1, 1, 0);
    expect(props.onCommit).toHaveBeenNthCalledWith(2, -1, 0);
    expect(props.onCommit).toHaveBeenNthCalledWith(3, 0, 1);
    expect(props.onCommit).toHaveBeenNthCalledWith(4, 0, -1);
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it("Enter picks the highlighted autocomplete suggestion instead of committing", () => {
    const { props, hook } = setup({ value: "=SU", caretPos: 3 });
    expect(hook.result.current.assistContext?.kind).toBe("autocomplete");

    act(() => hook.result.current.handleKeyDown(keyEvent("Enter")));

    expect(props.onCommit).not.toHaveBeenCalled();
    const next = (props.onChangeValue as ReturnType<typeof vi.fn>).mock
      .calls[0][0] as string;
    expect(next.startsWith("=SU")).toBe(true);
    expect(next.endsWith("(")).toBe(true);
  });

  it("ArrowDown cycles through suggestions", () => {
    const { hook } = setup({ value: "=S", caretPos: 2 });
    const ctx = hook.result.current.assistContext;
    const count = ctx?.kind === "autocomplete" ? ctx.matches.length : 0;
    expect(count).toBeGreaterThan(1);

    act(() => hook.result.current.handleKeyDown(keyEvent("ArrowDown")));
    expect(hook.result.current.assistIdx).toBe(1);
  });

  it("F4 cycles absolute reference at caret", () => {
    const { props, hook } = setup({ value: "=A1+1", caretPos: 3 });
    act(() =>
      hook.result.current.handleKeyDown(keyEvent("F4", { selectionStart: 3 })),
    );
    expect(props.onChangeValue).toHaveBeenCalledWith("=$A$1+1");
  });

  it("disables assist when assistEnabled is false", () => {
    const { hook } = setup({ value: "=SU", caretPos: 3, assistEnabled: false });
    expect(hook.result.current.assistContext).toBeNull();
  });
  it("Ctrl+Enter commits and asks to fill the whole selection", () => {
    const { props, hook } = setup({ value: "5", caretPos: 1 });
    act(() =>
      hook.result.current.handleKeyDown(keyEvent("Enter", { ctrlKey: true })),
    );
    expect(props.onCommit).toHaveBeenCalledWith(0, 0, true);
  });
});
