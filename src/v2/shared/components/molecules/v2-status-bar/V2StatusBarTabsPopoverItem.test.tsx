import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { V2StatusBar } from "./V2StatusBar";

const tabs = [
  { id: "dashboard", label: "Tổng quan", isPinned: true, isClosable: false },
  { id: "orders", label: "Đơn bán hàng", isPinned: false, isClosable: true },
];

function openPopover() {
  render(<V2StatusBar tabs={tabs} activeTabId="dashboard" showTabBar />);
  fireEvent.keyDown(window, { code: "KeyT", altKey: true });
}

describe("V2StatusBarTabsPopoverItem hover", () => {
  it("dòng active giữ màu chữ theo active-fg khi hover", () => {
    openPopover();

    const activeButton = screen
      .getByTestId("status-bar-tab-item-dashboard")
      .querySelector("button") as HTMLButtonElement;
    expect(activeButton.className).toContain(
      "hover:text-[color:var(--tab-pill-active-fg,var(--sidebar-active-fg))]",
    );
  });

  it("dòng không active không khóa màu chữ khi hover", () => {
    openPopover();

    const inactiveButton = screen
      .getByTestId("status-bar-tab-item-orders")
      .querySelector("button") as HTMLButtonElement;
    expect(inactiveButton.className).not.toContain(
      "hover:text-[color:var(--tab-pill-active-fg",
    );
  });
});
