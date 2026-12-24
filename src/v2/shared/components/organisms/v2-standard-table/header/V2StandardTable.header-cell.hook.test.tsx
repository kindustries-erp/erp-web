import { act, fireEvent, render, renderHook } from "@testing-library/react";
import { createPortal } from "react-dom";
import { describe, expect, it, vi } from "vitest";
import {
  guardHeaderDragListeners,
  useHeaderCellTooltip,
} from "./V2StandardTable.header-cell.hook";

const renderHeaderWithPopup = () => {
  const onPointerDown = vi.fn();
  const onKeyDown = vi.fn();
  const { getByTestId } = render(
    <div
      data-testid="head"
      tabIndex={0}
      {...guardHeaderDragListeners({ onPointerDown, onKeyDown })}
    >
      <button type="button" data-testid="label" />
      {createPortal(<input data-testid="popup-input" />, document.body)}
    </div>,
  );
  return { getByTestId, onPointerDown, onKeyDown };
};

describe("guardHeaderDragListeners", () => {
  it("ignores pointer and key events bubbling from the portaled popup", () => {
    const { getByTestId, onPointerDown, onKeyDown } = renderHeaderWithPopup();
    fireEvent.pointerDown(getByTestId("popup-input"));
    fireEvent.keyDown(getByTestId("popup-input"), { code: "Space" });
    expect(onPointerDown).not.toHaveBeenCalled();
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it("still starts dragging from the header itself", () => {
    const { getByTestId, onPointerDown, onKeyDown } = renderHeaderWithPopup();
    fireEvent.pointerDown(getByTestId("label"));
    fireEvent.keyDown(getByTestId("head"), { code: "Space" });
    expect(onPointerDown).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it("leaves Enter/Space on the filter button to open the popup", () => {
    const { getByTestId, onKeyDown } = renderHeaderWithPopup();
    fireEvent.keyDown(getByTestId("label"), { code: "Enter" });
    expect(onKeyDown).not.toHaveBeenCalled();
  });
});

describe("useHeaderCellTooltip", () => {
  it("opens normally but stays closed while the filter popup is open", () => {
    const { result, rerender } = renderHook(
      ({ filterOpen }) => useHeaderCellTooltip(true, filterOpen),
      { initialProps: { filterOpen: false } },
    );
    act(() => result.current.onOpenChange(true));
    expect(result.current.open).toBe(true);

    act(() => result.current.onOpenChange(false));
    rerender({ filterOpen: true });
    act(() => result.current.onOpenChange(true));
    expect(result.current.open).toBe(false);
    rerender({ filterOpen: false });
    expect(result.current.open).toBe(false);
  });
});
