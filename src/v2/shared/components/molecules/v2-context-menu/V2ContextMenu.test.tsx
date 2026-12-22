import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ExternalLink, X } from "@/v2/shared/components/atoms/v2-icon";
import { V2ContextMenu } from "./V2ContextMenu";
import { V2ContextMenuPlacement } from "./V2ContextMenu.type";

describe("V2ContextMenu Molecule", () => {
  it("vẽ trong portalContainer và đưa focus vào mục đầu dùng được", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    render(
      <V2ContextMenu
        position={{ x: 10, y: 10 }}
        groups={[
          {
            id: "g1",
            items: [
              { id: "a", label: "Bị khóa", disabled: true, onClick: vi.fn() },
              { id: "b", label: "Xem hướng dẫn", onClick: vi.fn() },
            ],
          },
        ]}
        onClose={vi.fn()}
        portalContainer={host}
        autoFocus
      />,
    );
    expect(host.querySelector('[role="menu"]')).not.toBeNull();
    expect(
      screen.getByRole("menuitem", { name: "Xem hướng dẫn" }),
    ).toHaveFocus();
    host.remove();
  });

  it("returns null when position is null", () => {
    const { container } = render(
      <V2ContextMenu
        position={null}
        groups={[
          {
            id: "g1",
            items: [
              { id: "open", label: "Mở trong tab mới", onClick: vi.fn() },
            ],
          },
        ]}
        onClose={vi.fn()}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders groups separated by divider and triggers item onClick + onClose", () => {
    const onOpen = vi.fn();
    const onClose = vi.fn();

    render(
      <V2ContextMenu
        position={{ x: 120, y: 36 }}
        onClose={onClose}
        groups={[
          {
            id: "open",
            items: [
              {
                id: "open-new-tab",
                label: "Mở trong tab mới",
                icon: ExternalLink,
                onClick: onOpen,
              },
            ],
          },
          {
            id: "close",
            items: [
              {
                id: "close-tab",
                label: "Đóng tab này",
                icon: X,
                onClick: vi.fn(),
              },
            ],
          },
        ]}
      />,
    );

    const menu = screen.getByTestId("v2-context-menu");
    expect(menu).toBeInTheDocument();
    expect(menu.style.top).toBe("36px");
    expect(menu.style.left).toBe("120px");

    fireEvent.click(screen.getByRole("menuitem", { name: "Mở trong tab mới" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not trigger disabled item onClick", () => {
    const onDisabledClick = vi.fn();
    const onClose = vi.fn();

    render(
      <V2ContextMenu
        position={{ x: 100, y: 100 }}
        onClose={onClose}
        groups={[
          {
            id: "close",
            items: [
              {
                id: "close-tab",
                label: "Đóng tab này",
                disabled: true,
                onClick: onDisabledClick,
              },
            ],
          },
        ]}
      />,
    );

    const btn = screen.getByRole("menuitem", { name: "Đóng tab này" });
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(onDisabledClick).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("supports bottom placement when explicitly requested", () => {
    render(
      <V2ContextMenu
        position={{ x: 150, y: 700 }}
        placement={V2ContextMenuPlacement.BOTTOM}
        onClose={vi.fn()}
        groups={[
          {
            id: "g1",
            items: [
              { id: "open", label: "Mở trong tab mới", onClick: vi.fn() },
            ],
          },
        ]}
      />,
    );

    const menu = screen.getByTestId("v2-context-menu");
    expect(menu.style.bottom).toBeTruthy();
    expect(menu.style.top).toBeFalsy();
  });
  it("hiển thị phím tắt canh phải và gắn aria-keyshortcuts", () => {
    render(
      <V2ContextMenu
        position={{ x: 20, y: 20 }}
        onClose={vi.fn()}
        groups={[
          {
            id: "clip",
            items: [
              {
                id: "copy",
                label: "Sao chép",
                shortcut: "Ctrl+C",
                onClick: vi.fn(),
              },
              { id: "clear", label: "Xóa nội dung", onClick: vi.fn() },
            ],
          },
        ]}
      />,
    );
    const copy = screen.getByRole("menuitem", { name: /Sao chép/ });
    expect(copy).toHaveAttribute("aria-keyshortcuts", "Ctrl+C");
    expect(copy.querySelector("[data-context-shortcut]")?.textContent).toBe(
      "Ctrl+C",
    );
    expect(
      screen
        .getByRole("menuitem", { name: "Xóa nội dung" })
        .querySelector("[data-context-shortcut]"),
    ).toBeNull();
  });
});
