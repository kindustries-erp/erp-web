import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FLOATING_OVERLAY_CLASS } from "@/v2/shared/ui/floating-surface";
import { V2DrawerSheet } from "./V2DrawerSheet";

describe("V2DrawerSheet", () => {
  it("renders an accessible dialog named by the title", () => {
    render(
      <V2DrawerSheet
        open
        side="floating"
        title="Chi tiết hóa đơn"
        onRequestClose={() => {}}
      >
        <p>nội dung</p>
      </V2DrawerSheet>,
    );

    expect(
      screen.getByRole("dialog", { name: "Chi tiết hóa đơn" }),
    ).toBeInTheDocument();
    expect(screen.getByText("nội dung")).toBeInTheDocument();
  });

  it("routes Escape through onRequestClose instead of closing silently", () => {
    const onRequestClose = vi.fn();
    render(
      <V2DrawerSheet
        open
        side="floating"
        title="T"
        onRequestClose={onRequestClose}
      >
        <p>x</p>
      </V2DrawerSheet>,
    );

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it("keeps children mounted but hidden when isMinimized=true and blocks dismiss", () => {
    const onRequestClose = vi.fn();
    render(
      <V2DrawerSheet
        open
        side="floating"
        title="Phiếu thu nhỏ"
        isMinimized
        onRequestClose={onRequestClose}
      >
        <p>dữ liệu giữ nguyên</p>
      </V2DrawerSheet>,
    );

    const content = screen.getByText("dữ liệu giữ nguyên");
    expect(content).toBeInTheDocument();
    const sheetEl = content.closest("[data-v2-standard-drawer]");
    expect(sheetEl).toHaveAttribute("data-v2-drawer-minimized", "true");
    expect(sheetEl).toHaveClass("!hidden");
    expect(document.querySelector("[data-v2-sheet-overlay]")).toBeNull();
  });

  it("tints the overlay by default and keeps it clickable but untinted when isOverlayTransparent", () => {
    const onRequestClose = vi.fn();
    const renderSheet = (isOverlayTransparent: boolean) => (
      <V2DrawerSheet
        open
        side="floating"
        title="T"
        isOverlayTransparent={isOverlayTransparent}
        onRequestClose={onRequestClose}
      >
        <p>x</p>
      </V2DrawerSheet>
    );
    const { rerender, container } = render(renderSheet(false));
    const overlay = () =>
      document.querySelector("[data-v2-sheet-overlay]") as HTMLElement;
    expect(overlay()).toHaveClass(FLOATING_OVERLAY_CLASS);
    expect(container).not.toContainElement(overlay());

    rerender(renderSheet(true));
    expect(overlay()).toHaveClass("bg-transparent");
    expect(overlay()).not.toHaveClass(FLOATING_OVERLAY_CLASS);
    fireEvent.click(overlay());
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it("hides overlay and prevents Escape close when preventOutsideClose=true", () => {
    const onRequestClose = vi.fn();
    render(
      <V2DrawerSheet
        open
        side="floating"
        title="Phiếu ghim"
        hideOverlay
        preventOutsideClose
        onRequestClose={onRequestClose}
      >
        <p>nội dung ghim</p>
      </V2DrawerSheet>,
    );

    expect(document.querySelector("[data-v2-sheet-overlay]")).toBeNull();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onRequestClose).not.toHaveBeenCalled();
  });
});
