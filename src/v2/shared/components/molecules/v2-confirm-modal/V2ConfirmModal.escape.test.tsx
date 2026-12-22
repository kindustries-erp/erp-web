import { fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { V2ConfirmModal } from "./V2ConfirmModal";

describe("V2ConfirmModal: phím Esc", () => {
  const onWindowKey = vi.fn();
  afterEach(() => {
    window.removeEventListener("keydown", onWindowKey);
    vi.restoreAllMocks();
  });

  it("đóng hộp xác nhận nhưng không lan tới drawer đang nghe ở window", () => {
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 1440,
      height: 900,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
    const onCancel = vi.fn();
    render(
      <V2ConfirmModal
        open
        message="Hỏi"
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />,
    );
    window.addEventListener("keydown", onWindowKey);
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onWindowKey).not.toHaveBeenCalled();
  });
});
