import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { useV2DrawerDockStore } from "@/v2/shared/stores/useV2DrawerDockStore";
import { V2DrawerFloatingDock } from "./V2DrawerFloatingDock";

describe("V2DrawerFloatingDock", () => {
  beforeEach(() => {
    useV2DrawerDockStore.getState().resetDock();
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 1440,
      height: 900,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    document
      .querySelectorAll("[data-v2-floating-chat-launcher]")
      .forEach((el) => el.remove());
  });

  it("renders nothing when no drawers are minimized", () => {
    const { container } = render(<V2DrawerFloatingDock />);
    expect(container.firstChild).toBeNull();
  });

  it("renders minimized drawer pill and triggers restore, maximize and close", () => {
    const restore = vi.fn();
    const close = vi.fn();

    useV2DrawerDockStore.getState().upsertEntry({
      id: "pr-1",
      title: "Đề nghị mua #PR-001",
      source: "v2",
      hostInstanceId: "garage-procurement",
      isMinimized: true,
      isPinned: false,
      isFullscreen: false,
      customWidthPx: null,
      minimizedAt: 1000,
      restore,
      close,
      togglePin: vi.fn(),
    });

    render(<V2DrawerFloatingDock />);

    const pill = screen.getByTestId("v2-drawer-dock-pill-pr-1");
    expect(pill.className).toContain("h-8");

    const restoreBtn = screen.getByRole("button", {
      name: /Khôi phục ngăn kéo: Đề nghị mua #PR-001/i,
    });
    expect(restoreBtn).not.toHaveAttribute("title");
    fireEvent.click(restoreBtn);
    expect(restore).toHaveBeenCalledWith(false);

    const openDetailBtn = screen.getByRole("button", {
      name: /Mở drawer chi tiết: Đề nghị mua #PR-001/i,
    });
    expect(openDetailBtn).not.toHaveAttribute("title");
    fireEvent.click(openDetailBtn);
    expect(restore).toHaveBeenCalledWith(false);
    expect(restore).not.toHaveBeenCalledWith(true);

    const closeBtn = screen.getByRole("button", {
      name: /Đóng: Đề nghị mua #PR-001/i,
    });
    expect(closeBtn).not.toHaveAttribute("title");
    fireEvent.click(closeBtn);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["true", "bottom-24"],
    ["raised", "bottom-40"],
  ])("xếp trên nút chat nổi (%s)", (value, position) => {
    const launcher = document.createElement("button");
    launcher.setAttribute("data-v2-floating-chat-launcher", value);
    document.body.appendChild(launcher);

    useV2DrawerDockStore.getState().upsertEntry({
      id: "pr-2",
      title: "Hóa đơn #HD-02",
      source: "v2",
      hostInstanceId: null,
      isMinimized: true,
      isPinned: false,
      isFullscreen: false,
      customWidthPx: null,
      minimizedAt: 2000,
      restore: vi.fn(),
      close: vi.fn(),
      togglePin: vi.fn(),
    });

    render(<V2DrawerFloatingDock />);
    const dock = screen.getByTestId("v2-drawer-floating-dock");
    expect(dock.className).toContain(position);
    expect(dock.className).toContain("right-6");
  });
});
