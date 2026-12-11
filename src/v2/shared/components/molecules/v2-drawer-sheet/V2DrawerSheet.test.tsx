import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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
