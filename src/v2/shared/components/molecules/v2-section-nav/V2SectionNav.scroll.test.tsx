import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, renderHook } from "@testing-library/react";
import { useV2SectionNav } from "./V2SectionNav.hook";

const rect = (top: number, bottom = top) =>
  ({ top, bottom }) as unknown as DOMRect;

describe("useV2SectionNav: thanh nằm ngoài vùng cuộn", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("lấy đỉnh vùng cuộn làm vạch khi đáy thanh ở cao hơn", () => {
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      cb(0);
      return 0;
    });
    const { container } = render(
      <div data-testid="root">
        <div data-section-key="a" />
        <div data-section-key="b" />
      </div>,
    );
    const root = container.firstElementChild as HTMLElement;
    const [a, b] = Array.from(root.children) as HTMLElement[];
    const nav = document.createElement("nav");
    nav.getBoundingClientRect = () => rect(0, 50);
    root.getBoundingClientRect = () => rect(120);
    a.getBoundingClientRect = () => rect(-200);
    // Nhóm b đã lên tới đỉnh vùng cuộn, nhưng còn thấp hơn đáy thanh trên header.
    b.getBoundingClientRect = () => rect(124);
    const rootRef = { current: root };
    const { result, rerender } = renderHook(
      ({ keys }) => {
        const state = useV2SectionNav(keys, rootRef);
        (state.navRef as { current: HTMLElement }).current = nav;
        return state;
      },
      { initialProps: { keys: ["a"] } },
    );
    rerender({ keys: ["a", "b"] });
    act(() => {
      root.dispatchEvent(new Event("scroll"));
    });
    expect(result.current.active).toBe("b");
  });
});
