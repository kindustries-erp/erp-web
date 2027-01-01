import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { V2StatusBar } from "./V2StatusBar";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import {
  FX570_MINI_VIEW_INSTANCE_ID,
  openNewFx570Calculator,
} from "@/v2/shared/utils/fx570Launcher";

describe("V2StatusBar Molecule", () => {
  it("renders with 28px height, breadcrumbs and branch badge", () => {
    const handleBranch = vi.fn();

    render(
      <V2StatusBar
        breadcrumbs={[{ label: "Bán hàng" }, { label: "Đơn bán hàng" }]}
        branchName="Chi nhánh Sài Gòn"
        companyName="Enterprise HQ"
        onBranchClick={handleBranch}
      />,
    );

    const statusBar = screen.getByTestId("v2-status-bar");
    expect(statusBar).toBeInTheDocument();
    expect(statusBar).toHaveClass("h-7");

    expect(screen.getByText("Bán hàng")).toBeInTheDocument();
    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(screen.getByText("Chi nhánh Sài Gòn")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Chi nhánh: Chi nhánh Sài Gòn" }),
    );
    expect(handleBranch).toHaveBeenCalledTimes(1);
  });

  it("renders statusActions when provided", () => {
    render(
      <V2StatusBar
        breadcrumbs={[{ label: "Kho" }]}
        statusActions={<span data-testid="custom-action">Sync OK</span>}
      />,
    );

    expect(screen.getByTestId("custom-action")).toBeInTheDocument();
  });

  it("renders footer utilities with clock/date at outermost right and locale-aware date", () => {
    render(
      <V2StatusBar
        breadcrumbs={[{ label: "Hệ thống" }, { label: "Phân quyền" }]}
        openTabCount={4}
        timezone="Asia/Ho_Chi_Minh"
      />,
    );

    expect(screen.getByText(/4 tabs/i)).toBeInTheDocument();
    const utilities = screen.getByTestId("v2-status-bar-utilities");
    const clock = screen.getByTestId("status-bar-clock");
    const localeBtn = screen.getByRole("button", { name: /Đổi ngôn ngữ/i });

    expect(clock).toBeInTheDocument();
    expect(screen.getByTestId("status-bar-time").textContent).toMatch(
      /^\d{2}:\d{2}:\d{2}$/,
    );
    expect(screen.getByTestId("status-bar-date").textContent).toMatch(
      /\d{2}\/\d{2}\/\d{4}/,
    );
    expect(screen.getByTestId("status-bar-timezone").textContent).toContain(
      "GMT+7",
    );
    expect(
      localeBtn.compareDocumentPosition(clock) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(utilities.lastElementChild).toBe(clock);

    const themeBtn = screen.getByRole("button", { name: /Chuyển giao diện/i });
    expect(themeBtn).toBeInTheDocument();

    fireEvent.click(themeBtn);
    expect(screen.getByText("Light Modern")).toBeInTheDocument();

    fireEvent.click(localeBtn);
    const englishBtn = screen.getByRole("button", { name: /English/i });
    expect(englishBtn).toBeInTheDocument();
    fireEvent.click(englishBtn);
    expect(screen.getByTestId("status-bar-date").textContent).toMatch(
      /[A-Za-z]{3},\s[A-Za-z]{3}\s\d{2},\s\d{4}/,
    );
  });

  it("renders endActions after status-bar-clock on the outermost right", () => {
    render(
      <V2StatusBar
        breadcrumbs={[{ label: "Kho" }]}
        endActions={<button data-testid="end-bell-btn">Bell</button>}
      />,
    );

    const utilities = screen.getByTestId("v2-status-bar-utilities");
    const clock = screen.getByTestId("status-bar-clock");
    const bellActions = screen.getByTestId("status-bar-bell-actions");
    expect(utilities.lastElementChild).toBe(bellActions);
    expect(
      clock.compareDocumentPosition(bellActions) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(bellActions).toContainElement(screen.getByTestId("end-bell-btn"));
  });

  it("opens tabs popover on click and supports select, pin, open new link, and close actions", () => {
    const onTabSelect = vi.fn();
    const onTabClose = vi.fn();
    const onTabPinToggle = vi.fn();
    const onTabOpenExternal = vi.fn();
    const onToggleTabBar = vi.fn();

    render(
      <V2StatusBar
        breadcrumbs={[{ label: "Bán hàng" }]}
        tabs={[
          {
            id: "dashboard",
            label: "Tổng quan",
            isPinned: true,
            isClosable: false,
          },
          {
            id: "orders",
            label: "Đơn bán hàng",
            isPinned: false,
            isClosable: true,
          },
        ]}
        activeTabId="dashboard"
        showTabBar
        onToggleTabBar={onToggleTabBar}
        onTabSelect={onTabSelect}
        onTabClose={onTabClose}
        onTabPinToggle={onTabPinToggle}
        onTabOpenExternal={onTabOpenExternal}
      />,
    );

    const trigger = screen.getByTestId("status-bar-tabs-trigger");
    expect(trigger).toHaveTextContent("2 tabs");
    fireEvent.click(trigger);

    expect(screen.getByTestId("status-bar-tabs-popover")).toBeInTheDocument();
    const toggleBtn = screen.getByTestId("status-bar-toggle-tabbar");
    fireEvent.click(toggleBtn);
    expect(onToggleTabBar).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Tổng quan")).toBeInTheDocument();
    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();

    const activeRow = screen.getByTestId("status-bar-tab-item-dashboard");
    const inactiveRow = screen.getByTestId("status-bar-tab-item-orders");
    expect(activeRow).toHaveAttribute("data-active", "true");
    expect(activeRow.className).toContain("--tab-pill-active-bg");
    expect(inactiveRow).toHaveAttribute("data-active", "false");

    const unpinButtons = screen.getAllByRole("button", {
      name: /Bỏ ghim tab|Unpin tab/i,
    });
    expect(unpinButtons).toHaveLength(1);
    fireEvent.click(unpinButtons[0]);
    expect(onTabPinToggle).toHaveBeenCalledWith("dashboard");

    const pinButtons = screen.getAllByRole("button", {
      name: /^Ghim tab$|^Pin tab$/i,
    });
    fireEvent.click(pinButtons[0]);
    expect(onTabPinToggle).toHaveBeenCalledWith("orders");

    const openLinkButtons = screen.getAllByRole("button", {
      name: /Mở trong liên kết mới|Open in new link/i,
    });
    fireEvent.click(openLinkButtons[1]);
    expect(onTabOpenExternal).toHaveBeenCalledWith("orders");

    const closeButtons = screen.getAllByRole("button", {
      name: /Đóng tab|Close tab/i,
    });
    expect(closeButtons[0]).toBeDisabled();
    expect(closeButtons[1]).not.toBeDisabled();
    fireEvent.click(closeButtons[1]);
    expect(onTabClose).toHaveBeenCalledWith("orders");

    fireEvent.click(screen.getByText("Đơn bán hàng"));
    expect(onTabSelect).toHaveBeenCalledWith("orders");
  });

  it("toggles floating fx-570ES calculator from footer icon button", () => {
    useV2MiniViewStore.getState().resetMiniViews();
    render(<V2StatusBar openTabCount={2} />);

    const calcBtn = screen.getByTestId("status-bar-calculator-btn");
    fireEvent.click(calcBtn);
    let entry =
      useV2MiniViewStore.getState().entries[FX570_MINI_VIEW_INSTANCE_ID];
    expect(entry).toBeDefined();
    expect(entry?.docType).toBe("calculator");
    expect(entry?.isMinimized).toBe(false);

    // Click again minimizes it to floating dock
    fireEvent.click(calcBtn);
    entry = useV2MiniViewStore.getState().entries[FX570_MINI_VIEW_INSTANCE_ID];
    expect(entry?.isMinimized).toBe(true);

    // Click again restores it
    fireEvent.click(calcBtn);
    entry = useV2MiniViewStore.getState().entries[FX570_MINI_VIEW_INSTANCE_ID];
    expect(entry?.isMinimized).toBe(false);
  });

  it("minimizes and restores every open calculator at once", () => {
    useV2MiniViewStore.getState().resetMiniViews();
    openNewFx570Calculator();
    openNewFx570Calculator();
    render(<V2StatusBar openTabCount={2} />);
    const calcBtn = screen.getByTestId("status-bar-calculator-btn");
    const minimized = () =>
      Object.values(useV2MiniViewStore.getState().entries).map(
        (e) => e.isMinimized,
      );
    fireEvent.click(calcBtn);
    expect(minimized()).toEqual([true, true]);
    fireEvent.click(calcBtn);
    expect(minimized()).toEqual([false, false]);
  });
});
