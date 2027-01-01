import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  FX570_SLOTS,
  getFx570Store,
} from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import {
  getFx570InstanceId,
  getFx570MiniViewStatus,
} from "@/v2/shared/utils/fx570Launcher";
import { useV2Fx570Shortcuts } from "./useV2Fx570Shortcuts";

const Harness = () => {
  useV2Fx570Shortcuts();
  const entries = useV2MiniViewStore((s) => s.entries);
  return (
    <>
      <input aria-label="outside" />
      {Object.values(entries)
        .filter((e) => !e.isMinimized)
        .map((e) => (
          <div
            key={e.instanceId}
            data-testid={`v2-mini-view-card-${e.instanceId}`}
          >
            <textarea aria-label={e.instanceId} />
            <input aria-label={`note ${e.instanceId}`} />
          </div>
        ))}
    </>
  );
};

const status = () =>
  getFx570MiniViewStatus(useV2MiniViewStore.getState().entries);
const altC = (shiftKey = false) =>
  fireEvent.keyDown(document.activeElement ?? document.body, {
    code: "KeyC",
    altKey: true,
    shiftKey,
  });
const expression = (slot: 1 | 2 | 3) =>
  screen.getByLabelText(getFx570InstanceId(slot));

describe("useV2Fx570Shortcuts", () => {
  beforeEach(() => {
    useV2MiniViewStore.getState().resetMiniViews();
    FX570_SLOTS.forEach((slot) => getFx570Store(slot).getState().resetStore());
  });

  it("Alt+C opens, focuses from outside, minimizes from inside and restores", () => {
    render(<Harness />);
    const outside = screen.getByLabelText("outside");
    outside.focus();
    altC();
    expect(status().isOpen).toBe(true);

    const before = getFx570Store(1).getState().focusSeq;
    altC();
    expect(status().isOpen).toBe(true);
    expect(getFx570Store(1).getState().focusSeq).toBe(before + 1);

    expression(1).focus();
    altC();
    expect(status().isMinimized).toBe(true);
    expect(outside).toHaveFocus();

    altC();
    expect(status().isOpen).toBe(true);
  });

  it("Alt+Shift+C adds calculators and stops at 3", () => {
    render(<Harness />);
    for (let i = 0; i < 4; i += 1) altC(true);
    expect(status().count).toBe(3);
  });

  it("Esc minimizes only the focused calculator without reaching drawers below", () => {
    const drawerEscape = vi.fn();
    document.addEventListener("keydown", drawerEscape, true);
    render(<Harness />);
    act(() => screen.getByLabelText("outside").focus());
    altC(true);
    altC(true);
    drawerEscape.mockClear();

    expression(1).focus();
    fireEvent.keyDown(expression(1), { key: "Escape" });
    const { entries } = useV2MiniViewStore.getState();
    expect(entries[getFx570InstanceId(1)]?.isMinimized).toBe(true);
    expect(entries[getFx570InstanceId(2)]?.isMinimized).toBe(false);
    expect(drawerEscape).not.toHaveBeenCalled();
    expect(screen.getByLabelText("outside")).toHaveFocus();

    // Ô ghi chú trong nhật ký giữ Esc của riêng nó
    const note = screen.getByLabelText(`note ${getFx570InstanceId(2)}`);
    fireEvent.keyDown(note, { key: "Escape" });
    expect(
      useV2MiniViewStore.getState().entries[getFx570InstanceId(2)]?.isMinimized,
    ).toBe(false);
    document.removeEventListener("keydown", drawerEscape, true);
  });
});
