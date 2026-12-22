import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { useAppStore } from "@/core/config/appStore";
import { V2AppContextMenu, triggerV2ContextMenu } from "./V2AppContextMenu";
import { V2ContextMenuSource } from "./V2AppContextMenu.type";

describe("V2AppContextMenu Organism", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders 'Mở trong liên kết mới' for sidebar items and opens new tab on click", () => {
    const windowOpenSpy = vi
      .spyOn(window, "open")
      .mockImplementation(() => null);

    render(<V2AppContextMenu />);

    act(() => {
      triggerV2ContextMenu(
        100,
        120,
        "purchasing",
        "Đơn mua hàng",
        undefined,
        V2ContextMenuSource.SIDEBAR,
      );
    });

    const newTabBtn = screen.getByRole("menuitem", {
      name: "Mở trong liên kết mới",
    });
    expect(newTabBtn).toBeInTheDocument();
    expect(screen.queryByText("Đóng tab này")).not.toBeInTheDocument();

    fireEvent.click(newTabBtn);
    expect(windowOpenSpy).toHaveBeenCalledTimes(1);
    windowOpenSpy.mockRestore();
  });

  it("renders tabbar actions and positions with 'top' for topbar (y <= innerHeight/2)", () => {
    useAppStore.setState({
      openTabs: [
        {
          instanceId: "dashboard",
          pageKey: "dashboard",
          instanceIndex: 1,
        },
        {
          instanceId: "erp-invoices",
          pageKey: "erp-invoices",
          instanceIndex: 1,
        },
      ],
    });

    render(<V2AppContextMenu />);

    act(() => {
      triggerV2ContextMenu(
        180,
        24,
        "erp-invoices",
        "Hóa đơn",
        undefined,
        V2ContextMenuSource.TABBAR,
        "erp-invoices",
      );
    });

    const menuEl = screen.getByTestId("app-context-menu");
    expect(menuEl.style.top).toBe("24px");
    expect(menuEl.style.bottom).toBeFalsy();
    expect(
      screen.getByRole("menuitem", { name: "Đóng tab này" }),
    ).toBeInTheDocument();
  });

  it("positions with 'bottom' when triggered from bottom tabbar (y > innerHeight/2)", () => {
    useAppStore.setState({
      openTabs: [
        {
          instanceId: "erp-invoices",
          pageKey: "erp-invoices",
          instanceIndex: 1,
        },
      ],
    });

    render(<V2AppContextMenu />);

    act(() => {
      triggerV2ContextMenu(
        150,
        900,
        "erp-invoices",
        "Hóa đơn",
        undefined,
        V2ContextMenuSource.TABBAR,
        "erp-invoices",
      );
    });

    const menuEl = screen.getByTestId("app-context-menu");
    expect(menuEl.style.bottom).toBeTruthy();
    expect(menuEl.style.top).toBeFalsy();
  });

  it("supports 'Ghim tab' / 'Bỏ ghim tab' and disables 'Đóng tab này' when pinned", () => {
    useAppStore.setState({
      openTabs: [
        {
          instanceId: "garage-cases-legacy",
          pageKey: "garage-cases-legacy",
          instanceIndex: 1,
          pinned: true,
        },
        {
          instanceId: "erp-invoices",
          pageKey: "erp-invoices",
          instanceIndex: 1,
        },
      ],
    });

    render(<V2AppContextMenu />);

    act(() => {
      triggerV2ContextMenu(
        100,
        24,
        "garage-cases-legacy",
        "Hoạt động garage",
        undefined,
        V2ContextMenuSource.TABBAR,
        "garage-cases-legacy",
      );
    });

    expect(
      screen.getByRole("menuitem", { name: "Bỏ ghim tab" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Đóng tab này" }),
    ).toBeDisabled();

    fireEvent.click(screen.getByRole("menuitem", { name: "Bỏ ghim tab" }));
    expect(useAppStore.getState().openTabs[0].pinned).toBe(false);
  });
});
