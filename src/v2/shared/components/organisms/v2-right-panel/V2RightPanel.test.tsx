import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { LayoutDashboard, Boxes } from "lucide-react";
import { V2RightPanel } from "./V2RightPanel";
import { V2TabBarPosition } from "./V2RightPanel.type";

describe("V2RightPanel Organism", () => {
  const mockTabs = [
    { id: "dashboard", label: "Tổng quan", icon: LayoutDashboard },
    { id: "orders", label: "Đơn bán hàng", icon: Boxes },
  ];

  it("renders with rounded-2xl floating card, top tabbar, content and bottom statusbar", () => {
    const handleSearch = vi.fn();
    const handleSelectTab = vi.fn();
    const handleBranch = vi.fn();

    render(
      <V2RightPanel
        breadcrumbs={[{ label: "Bán hàng" }]}
        branchName="Chi nhánh Trung tâm"
        onSearchClick={handleSearch}
        onBranchClick={handleBranch}
        tabs={mockTabs}
        activeTabId="dashboard"
        onTabSelect={handleSelectTab}
      >
        <div data-testid="test-content">Nội dung trang nghiệp vụ</div>
      </V2RightPanel>,
    );

    const panel = screen.getByTestId("v2-right-panel");
    expect(panel).toBeInTheDocument();
    expect(panel).toHaveClass("rounded-2xl");

    // Tab Bar at top
    expect(screen.getByTestId("v2-tab-bar")).toBeInTheDocument();
    const orderTab = screen.getByTestId("v2-tab-item-orders");
    fireEvent.click(orderTab);
    expect(handleSelectTab).toHaveBeenCalledWith("orders");

    // Content in middle
    expect(screen.getByTestId("test-content")).toBeInTheDocument();

    // Status Bar at bottom with breadcrumb only (branch badge removed)
    expect(screen.getByTestId("v2-status-bar")).toBeInTheDocument();
    expect(screen.getByText("Bán hàng")).toBeInTheDocument();
    expect(screen.queryByText("Chi nhánh Trung tâm")).not.toBeInTheDocument();

    // Quick search trigger in top tab bar extra
    fireEvent.click(
      screen.getByRole("button", { name: "Tìm kiếm nhanh hệ thống" }),
    );
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it("renders V2Topbar at top when no tabs are provided (fallback mode)", () => {
    render(
      <V2RightPanel
        breadcrumbs={[{ label: "Hệ thống" }, { label: "Cấu hình" }]}
        branchName="Chi nhánh Đà Nẵng"
      >
        <div data-testid="admin-content">Admin Settings</div>
      </V2RightPanel>,
    );

    expect(screen.getByTestId("v2-topbar")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-tab-bar")).not.toBeInTheDocument();
    expect(screen.queryByTestId("v2-status-bar")).not.toBeInTheDocument();
    expect(screen.getByText("Hệ thống")).toBeInTheDocument();
    expect(screen.getByText("Cấu hình")).toBeInTheDocument();
    expect(screen.getByTestId("admin-content")).toBeInTheDocument();
  });

  it("keeps the status bar when no tabs on Modern theme (hideTopbarUtilities)", () => {
    render(
      <V2RightPanel breadcrumbs={[{ label: "Trang chủ" }]} hideTopbarUtilities>
        <div>Home</div>
      </V2RightPanel>,
    );
    expect(screen.getByTestId("v2-status-bar")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-tab-bar")).not.toBeInTheDocument();
  });

  it("renders topbarActions (notification bell) in V2StatusBar to the right of clock even when showTabBar=true", () => {
    render(
      <V2RightPanel
        tabs={mockTabs}
        activeTabId="dashboard"
        onTabSelect={vi.fn()}
        onSearchClick={vi.fn()}
        topbarActions={<button data-testid="topbar-bell-btn">Bell</button>}
      >
        <div>Content</div>
      </V2RightPanel>,
    );

    const statusBar = screen.getByTestId("v2-status-bar");
    const bellActions = screen.getByTestId("status-bar-bell-actions");
    const clock = screen.getByTestId("status-bar-clock");
    const bellBtn = screen.getByTestId("topbar-bell-btn");
    expect(statusBar).toContainElement(bellActions);
    expect(bellActions).toContainElement(bellBtn);
    expect(
      clock.compareDocumentPosition(bellActions) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("hides V2TabBar and moves quick search + bell to V2StatusBar when showTabBar=false on Sidebar theme", () => {
    const handleSearch = vi.fn();
    render(
      <V2RightPanel
        tabs={mockTabs}
        activeTabId="dashboard"
        showTabBar={false}
        onTabSelect={vi.fn()}
        onSearchClick={handleSearch}
        topbarActions={<button data-testid="topbar-bell-btn">Bell</button>}
      >
        <div>Content</div>
      </V2RightPanel>,
    );

    expect(screen.queryByTestId("v2-tab-bar")).not.toBeInTheDocument();
    expect(screen.queryByTestId("v2-topbar")).not.toBeInTheDocument();
    const statusBar = screen.getByTestId("v2-status-bar");
    expect(statusBar).toBeInTheDocument();

    const fallbackActions = screen.getByTestId("status-bar-fallback-actions");
    const bellActions = screen.getByTestId("status-bar-bell-actions");
    const clock = screen.getByTestId("status-bar-clock");
    expect(statusBar).toContainElement(fallbackActions);
    expect(statusBar).toContainElement(bellActions);
    expect(bellActions).toContainElement(screen.getByTestId("topbar-bell-btn"));
    expect(
      clock.compareDocumentPosition(bellActions) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Tìm kiếm nhanh hệ thống" }),
    );
    expect(handleSearch).toHaveBeenCalledTimes(1);
  });

  it("syncs data-v2-bottom-tabbar on documentElement when tabBarPosition=BOTTOM and showTabBar=true", () => {
    const { rerender, unmount } = render(
      <V2RightPanel
        tabs={mockTabs}
        activeTabId="dashboard"
        tabBarPosition={V2TabBarPosition.BOTTOM}
        showTabBar={true}
        onTabSelect={vi.fn()}
      >
        <div>Content</div>
      </V2RightPanel>,
    );
    expect(document.documentElement).toHaveAttribute(
      "data-v2-bottom-tabbar",
      "true",
    );

    rerender(
      <V2RightPanel
        tabs={mockTabs}
        activeTabId="dashboard"
        tabBarPosition={V2TabBarPosition.BOTTOM}
        showTabBar={false}
        onTabSelect={vi.fn()}
      >
        <div>Content</div>
      </V2RightPanel>,
    );
    expect(document.documentElement).not.toHaveAttribute(
      "data-v2-bottom-tabbar",
    );

    rerender(
      <V2RightPanel
        tabs={mockTabs}
        activeTabId="dashboard"
        tabBarPosition={V2TabBarPosition.BOTTOM}
        showTabBar={true}
        onTabSelect={vi.fn()}
      >
        <div>Content</div>
      </V2RightPanel>,
    );
    expect(document.documentElement).toHaveAttribute(
      "data-v2-bottom-tabbar",
      "true",
    );
    unmount();
    expect(document.documentElement).not.toHaveAttribute(
      "data-v2-bottom-tabbar",
    );
  });
});
