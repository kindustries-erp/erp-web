import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import React from "react";
import { V2PopoverSide } from "@/v2/shared/types";
import { V2TabBar } from "./V2TabBar";
import { V2TabBarVariant, type V2TabItemData } from "./V2TabBar.type";

describe("V2TabBar Molecule", () => {
  const mockTabs: V2TabItemData[] = [
    { key: "tab1", id: "tab1", label: "Chi tiết", badgeCount: 5 },
    { key: "tab2", id: "tab2", label: "Tài chính" },
    { key: "tab3", id: "tab3", label: "Chứng từ", disabled: true },
  ];

  it("renders variant='header' with dark active pill and badge", () => {
    const handleSelect = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        tabs={mockTabs}
        activeTabKey="tab1"
        onTabSelect={handleSelect}
        extra={<button type="button">ExtraAction</button>}
      />,
    );

    expect(screen.getByRole("tablist")).toBeInTheDocument();
    expect(screen.getByText("Chi tiết")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("ExtraAction")).toBeInTheDocument();

    const tab2 = screen.getByText("Tài chính");
    fireEvent.click(tab2);
    expect(handleSelect).toHaveBeenCalledWith("tab2");

    // Disabled tab should not trigger callback
    const tab3 = screen.getByText("Chứng từ");
    fireEvent.click(tab3);
    expect(handleSelect).not.toHaveBeenCalledWith("tab3");
  });

  it("renders variant='sub' with segmented container", () => {
    const handleChange = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.SUB}
        tabs={mockTabs}
        activeTabKey="tab2"
        onTabChange={handleChange}
      />,
    );

    expect(screen.getByText("Chi tiết")).toBeInTheDocument();
    const tab1 = screen.getByText("Chi tiết");
    fireEvent.click(tab1);
    expect(handleChange).toHaveBeenCalledWith("tab1");
  });

  it("renders variant='button-group' with toggle state and dot indicator", () => {
    const handleChange = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.BUTTON_GROUP}
        tabs={[
          {
            key: "preview",
            label: "Xem trước",
            dot: true,
            dotColor: "emerald",
          },
          { key: "attachments", label: "Tài liệu", badgeCount: 2 },
        ]}
        activeTabKey="preview"
        onTabChange={handleChange}
      />,
    );

    const previewTab = screen.getByRole("tab", { name: /Xem trước/ });
    const attachmentsTab = screen.getByRole("tab", { name: /Tài liệu/ });
    expect(previewTab).toHaveAttribute("aria-selected", "true");
    expect(previewTab).toHaveClass("bg-primary", "text-primary-fg");
    expect(attachmentsTab).toHaveAttribute("aria-selected", "false");
    expect(attachmentsTab).toHaveClass("bg-transparent", "border-transparent");
    expect(screen.getByText("2")).toBeInTheDocument();

    fireEvent.click(attachmentsTab);
    expect(handleChange).toHaveBeenCalledWith("attachments");
  });

  it("renders variant='header' with closable tabs and compact mode", () => {
    const handleSelect = vi.fn();
    const handleClose = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        compact
        tabs={[
          { id: "app1", label: "Tab App 1", isClosable: true },
          { id: "app2", label: "Tab App 2", isClosable: false },
        ]}
        activeTabId="app1"
        onTabSelect={handleSelect}
        onTabClose={handleClose}
      />,
    );

    expect(screen.getByText("Tab App 1")).toBeInTheDocument();
    expect(screen.getByTestId("v2-tab-bar")).toHaveClass("h-9");
    fireEvent.click(screen.getByLabelText("Đóng tab Tab App 1"));
    expect(handleClose).toHaveBeenCalledWith("app1");
    expect(
      screen.queryByLabelText("Đóng tab Tab App 2"),
    ).not.toBeInTheDocument();

    const tab2 = screen.getByText("Tab App 2");
    fireEvent.click(tab2);
    expect(handleSelect).toHaveBeenCalledWith("app2");
  });

  it("gọi onTabContextMenu khi chuột phải vào tab ở variant='header'", () => {
    const handleContextMenu = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        tabs={[
          { id: "dashboard", label: "Tổng quan", isClosable: false },
          { id: "orders", label: "Đơn mua hàng", isClosable: true },
        ]}
        activeTabId="dashboard"
        onTabContextMenu={handleContextMenu}
      />,
    );

    fireEvent.contextMenu(screen.getByTestId("v2-tab-item-orders"));
    expect(handleContextMenu).toHaveBeenCalledWith(
      "orders",
      expect.any(Object),
    );
  });

  it("renders variant='header' with only active tab showing icon visibly", () => {
    const handleSelect = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        tabs={[
          {
            id: "tab-a",
            label: "Tab A",
            icon: <span data-testid="icon-a">IconA</span>,
          },
          {
            id: "tab-b",
            label: "Tab B",
            icon: <span data-testid="icon-b">IconB</span>,
          },
        ]}
        activeTabId="tab-a"
        onTabSelect={handleSelect}
      />,
    );

    expect(screen.getByTestId("icon-a").parentElement).toHaveClass(
      "opacity-100",
    );
    expect(screen.getByTestId("icon-b").parentElement).toHaveClass("opacity-0");
  });

  it("renders mobile view when viewport is mobile (< 768px)", () => {
    // Mock mobile window innerWidth
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 400,
    });
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });

    render(
      <V2TabBar
        variant={V2TabBarVariant.SUB}
        tabs={mockTabs}
        activeTabKey="tab1"
        extra={<button type="button">MobileExtra</button>}
      />,
    );

    expect(screen.getByText("Chi tiết")).toBeInTheDocument();
    expect(screen.getByText("MobileExtra")).toBeInTheDocument();

    // Restore original innerWidth
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: originalInnerWidth,
    });
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
  });

  it("renders variant='page' underline tabs, active = primary", () => {
    const handleChange = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.PAGE}
        tabs={mockTabs}
        activeTabKey="tab1"
        onTabChange={handleChange}
      />,
    );
    const active = screen.getByRole("tab", { name: /Chi tiết/ });
    expect(active).toHaveAttribute("aria-selected", "true");
    expect(active.className).toContain("text-primary");
    expect(active.parentElement?.className).toContain("border-primary");
    expect(screen.getByText("5")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Tài chính" }));
    expect(handleChange).toHaveBeenCalledWith("tab2");
    fireEvent.click(screen.getByRole("tab", { name: "Chứng từ" }));
    expect(handleChange).not.toHaveBeenCalledWith("tab3");
  });

  it("renders variant='page' as bottom sheet trigger on mobile (< 768px)", () => {
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 375,
    });
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });

    const handleChange = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.PAGE}
        tabs={mockTabs}
        activeTabKey="tab1"
        onTabChange={handleChange}
      />,
    );

    const trigger = screen.getByTestId("v2-tab-bar-mobile-trigger");
    expect(trigger).toHaveTextContent("Chi tiết");
    fireEvent.click(trigger);

    expect(screen.getByTestId("v2-bottom-sheet-content")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Tài chính/ }));
    expect(handleChange).toHaveBeenCalledWith("tab2");
    expect(
      screen.queryByTestId("v2-bottom-sheet-content"),
    ).not.toBeInTheDocument();

    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: originalInnerWidth,
    });
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
  });

  it("renders variant=V2TabBarVariant.HEADER with sliding indicator, border-b and disabled guard", () => {
    const handleChange = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        tabs={mockTabs}
        activeTabKey="tab1"
        onTabChange={handleChange}
      />,
    );

    const tablist = screen.getByRole("tablist");
    expect(tablist).toHaveClass("border-b");

    const active = screen.getByRole("tab", { name: /Chi tiết/ });
    expect(active).toHaveAttribute("aria-selected", "true");
    expect(active).toHaveClass("font-semibold");
    expect(screen.getByText("5")).toBeInTheDocument();

    const tab2 = screen.getByRole("tab", { name: "Tài chính" });
    expect(tab2).toHaveClass("font-medium");
    fireEvent.click(tab2);
    expect(handleChange).toHaveBeenCalledWith("tab2");

    fireEvent.click(screen.getByRole("tab", { name: "Chứng từ" }));
    expect(handleChange).not.toHaveBeenCalledWith("tab3");
  });

  it("renders variant=V2TabBarVariant.UNDERLINE with sliding indicator, extra and disabled guard", () => {
    const handleChange = vi.fn();
    render(
      <V2TabBar
        variant={V2TabBarVariant.UNDERLINE}
        tabs={mockTabs}
        activeTabKey="tab1"
        onTabChange={handleChange}
        extra={<button type="button">ExtraUnderline</button>}
      />,
    );

    const tab1 = screen.getByRole("tab", { name: /Chi tiết/ });
    const tab2 = screen.getByRole("tab", { name: /Tài chính/ });
    const tab3 = screen.getByRole("tab", { name: /Chứng từ/ });

    expect(tab1).toHaveAttribute("aria-selected", "true");
    expect(tab1).toHaveAttribute("id", "underline-tab-tab1");
    expect(tab2).toHaveAttribute("aria-selected", "false");
    expect(screen.getByText("ExtraUnderline")).toBeInTheDocument();

    fireEvent.click(tab2);
    expect(handleChange).toHaveBeenCalledWith("tab2");

    fireEvent.click(tab3);
    expect(handleChange).not.toHaveBeenCalledWith("tab3");
  });

  it("renders pinned tabs as icon-only with sr-only label in variant='header' even when inactive", () => {
    render(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        tooltipSide={V2PopoverSide.TOP}
        tabs={[
          {
            id: "pinned-tab",
            label: "Tổng quan",
            icon: <span data-testid="pinned-icon">PinIcon</span>,
            isPinned: true,
          },
          {
            id: "normal-tab",
            label: "Hóa đơn",
            icon: <span data-testid="normal-icon">NormalIcon</span>,
          },
        ]}
        activeTabId="normal-tab"
      />,
    );

    const pinnedTab = screen.getByTestId("v2-tab-item-pinned-tab");
    expect(pinnedTab).toHaveAttribute("data-pinned", "true");
    expect(screen.getByTestId("pinned-icon")).toBeInTheDocument();
    expect(screen.getByText("Tổng quan")).toHaveClass("sr-only");
    expect(screen.getByTestId("normal-icon")).toBeInTheDocument();
    expect(screen.getByTestId("v2-tab-bar-pinned-divider")).toBeInTheDocument();
  });

  it("renders TabBarStatsInfo (i) only for tabs with stats in PAGE and HEADER variants, without triggering tab change on click", () => {
    const handleChange = vi.fn();
    const tabsWithStats = [
      {
        id: "with-stats",
        label: "Tất cả",
        badgeCount: 12,
        metrics: [{ label: "Tổng tiền", value: "120M ₫" }],
      },
      {
        id: "plain-tab",
        label: "Nháp",
        badgeCount: 3,
      },
    ];

    const { rerender } = render(
      <V2TabBar
        variant={V2TabBarVariant.PAGE}
        tabs={tabsWithStats}
        activeTabKey="with-stats"
        onTabChange={handleChange}
      />,
    );

    const infoButtons = screen.getAllByTestId("tab-bar-stats-info");
    expect(infoButtons).toHaveLength(1);
    fireEvent.click(infoButtons[0]);
    expect(handleChange).not.toHaveBeenCalled();

    rerender(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        tabs={tabsWithStats}
        activeTabKey="with-stats"
        onTabChange={handleChange}
      />,
    );
    expect(screen.getAllByTestId("tab-bar-stats-info")).toHaveLength(1);
  });

  it("renders new active tab immediately in sortable HEADER mode without gap-1.5 asymmetry", () => {
    const initialTabs: V2TabItemData[] = [
      { id: "home", label: "Trang chủ", isPinned: true },
    ];
    const nextTabs: V2TabItemData[] = [
      { id: "home", label: "Trang chủ", isPinned: true },
      { id: "orders", label: "Đơn hàng", isClosable: true },
    ];

    const { rerender } = render(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        compact
        tabs={initialTabs}
        activeTabId="home"
        onTabsReorder={vi.fn()}
      />,
    );

    rerender(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        compact
        tabs={nextTabs}
        activeTabId="orders"
        onTabsReorder={vi.fn()}
      />,
    );

    const newTab = screen.getByTestId("v2-tab-item-orders");
    expect(newTab).toHaveAttribute("aria-selected", "true");
    expect(newTab).toHaveAttribute("data-active", "true");
    expect(newTab).toHaveClass("gap-0", "justify-center");
  });

  it("renders pinned and unpinned tabs in separate sortable groups with divider between them", () => {
    render(
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        compact
        tabs={[
          { id: "home", label: "Trang chủ", isPinned: true },
          { id: "orders", label: "Đơn hàng", isClosable: true },
          { id: "invoices", label: "Hóa đơn", isClosable: true },
        ]}
        activeTabId="orders"
        onTabsReorder={vi.fn()}
      />,
    );

    const divider = screen.getByTestId("v2-tab-bar-pinned-divider");
    const homeTab = screen.getByTestId("v2-tab-item-home");
    const ordersTab = screen.getByTestId("v2-tab-item-orders");
    const invoicesTab = screen.getByTestId("v2-tab-item-invoices");

    expect(
      homeTab.compareDocumentPosition(divider) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      divider.compareDocumentPosition(ordersTab) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      ordersTab.compareDocumentPosition(invoicesTab) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("hides sliding indicator and gives active tab its own pill background while dragging", async () => {
    const { TabBarPillItem } = await import("./TabBarPillItem");
    const { rerender } = render(
      <TabBarPillItem
        tab={{ id: "orders", label: "Đơn hàng" }}
        variant={V2TabBarVariant.HEADER}
        isActive
        onSelect={vi.fn()}
        forceActiveBg={false}
      />,
    );

    const btn = screen.getByTestId("v2-tab-item-orders");
    expect(btn).toHaveClass("bg-transparent");

    rerender(
      <TabBarPillItem
        tab={{ id: "orders", label: "Đơn hàng" }}
        variant={V2TabBarVariant.HEADER}
        isActive
        onSelect={vi.fn()}
        forceActiveBg
      />,
    );

    expect(btn).not.toHaveClass("bg-transparent");
    expect(btn.className).toContain("var(--tab-pill-active-bg");
  });
});
