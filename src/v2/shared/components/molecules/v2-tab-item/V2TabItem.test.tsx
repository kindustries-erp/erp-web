import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { LayoutDashboard } from "lucide-react";
import { V2TabItem } from "./V2TabItem";

describe("V2TabItem Molecule", () => {
  it("renders active tab with label, icon and pill styling", () => {
    const handleClick = vi.fn();
    const handleClose = vi.fn();

    render(
      <V2TabItem
        id="dashboard"
        label="Tổng quan"
        icon={LayoutDashboard}
        isActive={true}
        isClosable={true}
        onClick={handleClick}
        onClose={handleClose}
      />,
    );

    const tab = screen.getByRole("tab", { name: /Tổng quan/ });
    expect(tab).toHaveAttribute("aria-selected", "true");
    expect(tab).toHaveClass("h-6", "rounded-lg", "font-semibold");

    // Active tab renders icon and aligned label
    const iconSvg = tab.querySelector("svg");
    expect(iconSvg).toBeInTheDocument();
    expect(iconSvg).toHaveClass("block");
    expect(screen.getByText("Tổng quan")).toHaveClass("leading-[14px]");

    fireEvent.click(tab);
    expect(handleClick).toHaveBeenCalledTimes(1);

    const closeBtn = screen.getByRole("button", { name: "Đóng tab Tổng quan" });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("hides icon when tab is inactive and showIconOnActiveOnly is true", () => {
    render(
      <V2TabItem
        id="reports"
        label="Báo cáo"
        icon={LayoutDashboard}
        isActive={false}
      />,
    );

    const tab = screen.getByRole("tab", { name: /Báo cáo/ });
    expect(tab).toHaveAttribute("aria-selected", "false");
    expect(tab).toHaveClass("rounded-lg");
    // Inactive tab should not render tab icon
    expect(
      tab.querySelector(".lucide-layout-dashboard"),
    ).not.toBeInTheDocument();
    expect(
      tab.querySelector("[data-testid='v2-tab-item-icon'] svg"),
    ).not.toBeInTheDocument();
  });

  it("hides close button when isClosable is false", () => {
    render(<V2TabItem id="home" label="Trang chủ" isClosable={false} />);

    expect(
      screen.queryByRole("button", { name: /Đóng tab/ }),
    ).not.toBeInTheDocument();
  });

  it("applies dragging styles when isDragging is true", () => {
    render(
      <V2TabItem
        id="drag-test"
        label="Kéo thả"
        isActive={true}
        isDragging={true}
      />,
    );

    const tab = screen.getByRole("tab", { name: /Kéo thả/ });
    expect(tab).toHaveClass("opacity-50", "scale-[1.02]");
  });

  it("renders icon-only with sr-only label and AppTooltip when isPinned is true (even when inactive)", () => {
    render(
      <V2TabItem
        id="pinned-dashboard"
        label="Tổng quan"
        icon={LayoutDashboard}
        isActive={false}
        isPinned={true}
        isClosable={true}
      />,
    );

    const tab = screen.getByRole("tab", { name: "Tổng quan" });
    expect(tab).toHaveAttribute("data-pinned", "true");
    expect(tab).toHaveClass("h-6", "w-6", "px-0", "justify-center");

    // Icon vẫn hiện dù tab không active
    expect(
      tab.querySelector("[data-testid='v2-tab-item-icon'] svg"),
    ).toBeInTheDocument();

    // Label bị ẩn trực quan bằng sr-only
    const hiddenLabel = screen.getByText("Tổng quan");
    expect(hiddenLabel).toHaveClass("sr-only");

    // Không có nút đóng khi đã ghim
    expect(
      screen.queryByRole("button", { name: /Đóng tab/ }),
    ).not.toBeInTheDocument();
  });

  it("falls back to Pin icon when isPinned is true and icon is omitted", () => {
    render(
      <V2TabItem
        id="pinned-no-icon"
        label="Tài liệu"
        isActive={false}
        isPinned={true}
      />,
    );

    const tab = screen.getByRole("tab", { name: "Tài liệu" });
    expect(
      tab.querySelector("[data-testid='v2-tab-item-icon'] svg"),
    ).toBeInTheDocument();
  });
});
