import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { openFx570Calculator } from "@/v2/shared/utils/fx570Launcher";
import { V2Modal } from "./V2Modal";

const viewport = (isMobile: boolean) =>
  vi.spyOn(viewportHook, "useViewport").mockReturnValue({
    width: isMobile ? 390 : 1200,
    height: 800,
    isMobile,
    isTablet: false,
    isDesktop: !isMobile,
  });

describe("V2Modal overlayClassName", () => {
  it.each([false, true])("gắn class vào lớp phủ (mobile=%s)", (isMobile) => {
    act(() => {
      useV2MiniViewStore.getState().resetMiniViews();
    });
    viewport(isMobile);
    render(
      <V2Modal open onOpenChange={vi.fn()} title="T" overlayClassName="z-[699]">
        body
      </V2Modal>,
    );
    const overlay = document.querySelector(".z-\\[699\\]");
    expect(overlay).not.toBeNull();
    expect(overlay?.className).toContain("--modal-overlay-bg");
    expect(overlay?.className).not.toContain("backdrop-blur");
    expect(screen.getByRole("dialog").className).toContain("--modal-shadow");
  });

  it("nhả FocusScope khi fx-570ES đang mở để vẫn nhập liệu được trên máy tính mà không đóng modal", () => {
    act(() => {
      useV2MiniViewStore.getState().resetMiniViews();
      openFx570Calculator("100");
    });
    viewport(false);
    const onOpenChange = vi.fn();

    render(
      <>
        <V2Modal open onOpenChange={onOpenChange} title="Modal">
          <input aria-label="modal-input" />
        </V2Modal>
        <div data-testid="v2-mini-view-card-calculator:fx-570es">
          <textarea data-testid="fx570-outside-input" />
        </div>
      </>,
    );

    const backdrop = document.querySelector(
      "[data-v2-modal-floating-backdrop]",
    );
    expect(backdrop?.className).toContain("--modal-overlay-bg");
    expect(document.body.style.pointerEvents).not.toBe("none");
    const calcInput = screen.getByTestId("fx570-outside-input");
    fireEvent.pointerDown(calcInput);
    calcInput.focus();
    expect(document.activeElement).toBe(calcInput);
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
