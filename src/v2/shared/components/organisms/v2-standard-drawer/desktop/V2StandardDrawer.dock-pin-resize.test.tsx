import { useState } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { V2DrawerHostTabProvider } from "@/v2/shared/context/V2DrawerHostTabContext";
import { useV2DrawerDockStore } from "@/v2/shared/stores/useV2DrawerDockStore";
import { V2DrawerFloatingDock } from "@/v2/shared/components/organisms/v2-drawer-floating-dock";
import { V2StandardDrawer } from "../V2StandardDrawer";
import { resetDrawerStack } from "../utils/v2DrawerStack";

function CrossPageHarness() {
  const [activeTab, setActiveTab] = useState<"po" | "invoices">("po");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const entries = useV2DrawerDockStore((s) => s.entries);
  const keepPoAlive =
    activeTab === "po" ||
    Object.values(entries).some((e) => e.hostInstanceId === "po");

  return (
    <div>
      <button type="button" onClick={() => setActiveTab("invoices")}>
        Chuyển sang Hóa đơn
      </button>
      <div data-testid="active-page">{activeTab}</div>

      {keepPoAlive && (
        <div className={activeTab === "po" ? "block" : "hidden"}>
          <V2DrawerHostTabProvider instanceId="po" pageKey="purchasing">
            <V2StandardDrawer
              id="po-drawer-1"
              open={drawerOpen}
              enablePin
              enableMinimize
              onClose={() => setDrawerOpen(false)}
              title="Đơn mua #PO-100"
            >
              <input
                aria-label="Ghi chú đơn mua"
                defaultValue="Nháp chưa lưu"
              />
            </V2StandardDrawer>
          </V2DrawerHostTabProvider>
        </div>
      )}

      {activeTab === "invoices" && (
        <div data-testid="invoices-page-content">Danh sách Hóa đơn</div>
      )}

      <V2DrawerFloatingDock />
    </div>
  );
}

describe("V2StandardDrawer - Minimize, Cross-Page, Pin & Resize", () => {
  beforeEach(() => {
    useV2DrawerDockStore.getState().resetDock();
    resetDrawerStack();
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
  });

  it("minimizes to floating dock, survives switching page, and restores/maximizes with form state intact", () => {
    render(<CrossPageHarness />);

    const input = screen.getByLabelText("Ghi chú đơn mua") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Đã sửa nháp" } });

    fireEvent.click(
      screen.getByRole("button", { name: "Thu nhỏ vào góc dưới phải" }),
    );
    expect(screen.getByTestId("v2-drawer-floating-dock")).toBeInTheDocument();

    // Chuyển sang trang Hóa đơn
    fireEvent.click(
      screen.getByRole("button", { name: "Chuyển sang Hóa đơn" }),
    );
    expect(screen.getByTestId("invoices-page-content")).toBeInTheDocument();
    expect(screen.getByTestId("v2-drawer-floating-dock")).toBeInTheDocument();

    // Bấm nút Mở drawer chi tiết trên pill thu nhỏ để khôi phục drawer chuẩn (không fullscreen) ngay trên trang Hóa đơn
    fireEvent.click(
      screen.getByRole("button", {
        name: /Mở drawer chi tiết: Đơn mua #PO-100/i,
      }),
    );

    const restoredInput = screen.getByLabelText(
      "Ghi chú đơn mua",
    ) as HTMLInputElement;
    expect(restoredInput.value).toBe("Đã sửa nháp");
    const sheet = restoredInput.closest("[data-v2-standard-drawer]");
    expect(sheet).not.toHaveAttribute("data-v2-drawer-minimized", "true");
    expect(sheet?.className).not.toContain("w-screen");
  });

  it("does not render pin button on full drawer (pin is exclusive to mini view)", () => {
    const onClose = vi.fn();
    render(
      <V2StandardDrawer
        id="no-pin-drawer"
        open={true}
        enablePin
        enableMinimize
        onClose={onClose}
        title="Phiếu không pin"
      >
        <div>Nội dung</div>
      </V2StandardDrawer>,
    );

    expect(
      screen.queryByRole("button", {
        name: "Ghim ngăn kéo (vừa xem vừa thao tác trang)",
      }),
    ).toBeNull();
    expect(document.querySelector("[data-v2-sheet-overlay]")).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("resizes drawer width by dragging left handle and resets on double-click", () => {
    render(
      <V2StandardDrawer
        id="resizable-drawer"
        open={true}
        onClose={vi.fn()}
        title="Phiếu kéo giãn"
        panelClassName="resize-target"
      >
        <div>Nội dung</div>
      </V2StandardDrawer>,
    );

    const handle = screen.getByTestId("v2-drawer-resize-handle");
    fireEvent.pointerDown(handle, { clientX: 800, button: 0 });
    fireEvent.pointerMove(window, { clientX: 600 });
    fireEvent.pointerUp(window);

    const panel = document.querySelector(".resize-target") as HTMLElement;
    expect(panel.style.width).toBe("840px");

    fireEvent.doubleClick(handle);
    expect(panel.style.width).toBe("");
  });
});
