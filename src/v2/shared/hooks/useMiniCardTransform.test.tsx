import * as React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { useMiniCardTransform } from "./useMiniCardTransform";

function Harness({
  onCommitBounds,
}: {
  onCommitBounds: (b: Record<string, unknown>) => void;
}) {
  const { cardRef, isTransforming, startDrag, startResize } =
    useMiniCardTransform({
      bounds: { x: 200, y: 200, width: 360, height: null },
      onCommitBounds,
    });

  return (
    <div
      ref={cardRef}
      data-testid="mini-card"
      data-transforming={isTransforming ? "true" : "false"}
      style={{ transform: "translate3d(200px, 200px, 0)", width: "360px" }}
    >
      <div data-testid="drag-header" onPointerDown={startDrag}>
        Header
      </div>
      <div
        data-testid="resize-right"
        onPointerDown={(e) => startResize("right", e)}
      />
    </div>
  );
}

describe("useMiniCardTransform", () => {
  beforeEach(() => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("updates DOM transform via rAF during drag and commits to store once on pointerup", () => {
    const onCommit = vi.fn();
    render(<Harness onCommitBounds={onCommit} />);

    fireEvent.pointerDown(screen.getByTestId("drag-header"), {
      clientX: 100,
      clientY: 100,
      button: 0,
    });
    fireEvent.pointerMove(window, { clientX: 150, clientY: 140 });

    // Chưa commit trong lúc đang kéo
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByTestId("mini-card").style.transform).toBe(
      "translate3d(250px, 240px, 0)",
    );

    fireEvent.pointerUp(window);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith({ x: 250, y: 240 });
  });

  it("resizes width smoothly via rAF and commits once on pointerup", () => {
    const onCommit = vi.fn();
    render(<Harness onCommitBounds={onCommit} />);

    fireEvent.pointerDown(screen.getByTestId("resize-right"), {
      clientX: 560,
      clientY: 300,
      button: 0,
    });
    fireEvent.pointerMove(window, { clientX: 660, clientY: 300 });
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByTestId("mini-card").style.width).toBe("460px");

    fireEvent.pointerUp(window);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith(
      expect.objectContaining({ width: 460 }),
    );
  });
});
