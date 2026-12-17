import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { V2StatusBar } from "./V2StatusBar";

const tabs = [
  { id: "dashboard", label: "Tổng quan", isPinned: true, isClosable: false },
  { id: "orders", label: "Đơn bán hàng", isPinned: false, isClosable: true },
];

describe("V2StatusBar phím tắt tab", () => {
  it("Alt+T mở popover tab, bấm lần nữa thì đóng", () => {
    render(<V2StatusBar tabs={tabs} activeTabId="dashboard" showTabBar />);

    expect(screen.queryByTestId("status-bar-tabs-popover")).toBeNull();

    fireEvent.keyDown(window, { code: "KeyT", altKey: true });
    expect(screen.getByTestId("status-bar-tabs-popover")).toBeInTheDocument();

    fireEvent.keyDown(window, { code: "KeyT", altKey: true });
    expect(screen.queryByTestId("status-bar-tabs-popover")).toBeNull();
  });

  it("Alt+Shift+T gọi onToggleTabBar và không mở popover", () => {
    const onToggleTabBar = vi.fn();
    render(
      <V2StatusBar
        tabs={tabs}
        activeTabId="dashboard"
        showTabBar
        onToggleTabBar={onToggleTabBar}
      />,
    );

    fireEvent.keyDown(window, { code: "KeyT", altKey: true, shiftKey: true });

    expect(onToggleTabBar).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("status-bar-tabs-popover")).toBeNull();
  });

  it("Alt+T không mở popover khi không có tab nào", () => {
    render(<V2StatusBar tabs={[]} activeTabId="" showTabBar />);

    fireEvent.keyDown(window, { code: "KeyT", altKey: true });

    expect(screen.queryByTestId("status-bar-tabs-popover")).toBeNull();
  });

  it("không bắt phím khi đang gõ trong ô nhập liệu", () => {
    render(
      <>
        <input data-testid="free-input" />
        <V2StatusBar tabs={tabs} activeTabId="dashboard" showTabBar />
      </>,
    );

    fireEvent.keyDown(screen.getByTestId("free-input"), {
      code: "KeyT",
      altKey: true,
    });

    expect(screen.queryByTestId("status-bar-tabs-popover")).toBeNull();
  });

  it("hiện gợi ý phím Alt+Shift+T trên nút Ẩn/Hiện thanh tab", () => {
    render(
      <V2StatusBar
        tabs={tabs}
        activeTabId="dashboard"
        showTabBar
        onToggleTabBar={vi.fn()}
      />,
    );

    fireEvent.keyDown(window, { code: "KeyT", altKey: true });

    const toggleBtn = screen.getByTestId("status-bar-toggle-tabbar");
    expect(toggleBtn).toHaveTextContent("Alt");
    expect(toggleBtn).toHaveTextContent("Shift");
  });
});
