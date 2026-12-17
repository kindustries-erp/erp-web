import { describe, it, expect, vi, afterEach } from "vitest";
import { render, fireEvent, cleanup, screen } from "@testing-library/react";
import { DrawerModal } from "./DrawerModal";
import { useV2DrawerDockStore } from "@/v2/shared/stores/useV2DrawerDockStore";

vi.mock("@/core/i18n", () => ({
  useT: () => (key: string) => key,
}));

describe("DrawerModal Escape handling", () => {
  afterEach(() => {
    cleanup();
    useV2DrawerDockStore.getState().resetDock();
    document
      .querySelectorAll("[data-v2-standard-drawer]")
      .forEach((el) => el.remove());
  });

  it("đóng khi bấm Esc nếu không có drawer V2 nào đang mở", () => {
    const onClose = vi.fn();
    render(
      <DrawerModal open onClose={onClose} title="Công nợ">
        <div />
      </DrawerModal>,
    );

    fireEvent.keyDown(window, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("không đóng drawer v1 khi drawer V2 đang mở chồng lên (Esc đóng V2 trước)", () => {
    const onClose = vi.fn();
    const v2Drawer = document.createElement("div");
    v2Drawer.setAttribute("data-v2-standard-drawer", "");
    document.body.appendChild(v2Drawer);

    render(
      <DrawerModal open onClose={onClose} title="Công nợ">
        <div />
      </DrawerModal>,
    );

    fireEvent.keyDown(window, { key: "Escape" });

    expect(onClose).not.toHaveBeenCalled();
  });

  it("không phản ứng với phím khác Esc", () => {
    const onClose = vi.fn();
    render(
      <DrawerModal open onClose={onClose} title="Công nợ">
        <div />
      </DrawerModal>,
    );

    fireEvent.keyDown(window, { key: "Enter" });

    expect(onClose).not.toHaveBeenCalled();
  });

  it("đóng bình thường khi drawer V2 đang ở trạng thái thu nhỏ (minimized)", () => {
    const onClose = vi.fn();
    const v2Drawer = document.createElement("div");
    v2Drawer.setAttribute("data-v2-standard-drawer", "");
    v2Drawer.setAttribute("data-v2-drawer-minimized", "true");
    document.body.appendChild(v2Drawer);

    render(
      <DrawerModal open onClose={onClose} title="Công nợ">
        <div />
      </DrawerModal>,
    );

    fireEvent.keyDown(window, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("hỗ trợ thu nhỏ (minimize) vào dock và ẩn nút pin trên full drawer", () => {
    const onClose = vi.fn();
    render(
      <DrawerModal
        open
        enablePin
        enableMinimize
        onClose={onClose}
        title="Đơn mua V1"
        drawerId="v1-po"
      >
        <div>Nội dung V1</div>
      </DrawerModal>,
    );

    expect(screen.queryByRole("button", { name: "v2.drawer.pin" })).toBeNull();

    const minBtn = screen.getByRole("button", { name: "v2.drawer.minimize" });
    fireEvent.click(minBtn);
    expect(document.querySelector(".slide-panel-overlay")).toHaveClass(
      "!hidden",
    );
    expect(
      Object.values(useV2DrawerDockStore.getState().entries).some(
        (e) => e.isMinimized,
      ),
    ).toBe(true);
  });
});
