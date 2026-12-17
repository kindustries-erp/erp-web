import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { V2WorkspaceRevealOverlay } from "./V2WorkspaceRevealOverlay";

describe("V2WorkspaceRevealOverlay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders non-blocking depth unlock glass + scanline and calls onComplete", () => {
    const onComplete = vi.fn();
    render(<V2WorkspaceRevealOverlay onComplete={onComplete} />);

    const overlay = screen.getByTestId("v2-workspace-reveal-overlay");
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveClass("pointer-events-none");
    expect(screen.getByTestId("v2-workspace-reveal-glass")).toBeInTheDocument();
    expect(
      screen.getByTestId("v2-workspace-reveal-scanline"),
    ).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1450);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
