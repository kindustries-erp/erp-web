import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent, within, act } from "@testing-library/react";
import { Wrench } from "lucide-react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { useV2MobileNavStore } from "@/v2/shared/stores/useV2MobileNavStore";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { V2BottomNavVariant } from "@/v2/shared/components";
import { V2AppLayout } from "./V2AppLayout";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2PermissionChecker: () => () => true,
  useV2HasPermission: () => true,
}));

describe("V2AppLayout Switcher", () => {
  const originalInnerWidth = window.innerWidth;

  afterEach(() => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: originalInnerWidth,
    });
  });

  it("render Desktop variant khi màn hình lớn", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1280,
    });
    render(
      <V2AppLayout>
        <div>Content Desktop</div>
      </V2AppLayout>,
    );

    expect(screen.getByTestId("v2-app-layout-desktop")).toBeInTheDocument();
    expect(screen.getByTestId("v2-right-panel")).toBeInTheDocument();
    expect(screen.getByText("Content Desktop")).toBeInTheDocument();
  });

  it("render Mobile variant khi màn hình nhỏ và gọi onBranchClick khi click tenant", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });
    const handleBranch = vi.fn();
    render(
      <V2AppLayout tenantName="Greenway Motors" onBranchClick={handleBranch}>
        <div>Content Mobile</div>
      </V2AppLayout>,
    );

    expect(screen.getByTestId("v2-app-layout-mobile")).toBeInTheDocument();
    expect(screen.getByText("Content Mobile")).toBeInTheDocument();

    const tenantEl = screen.getByText("Greenway Motors");
    fireEvent.click(tenantEl);
    expect(handleBranch).toHaveBeenCalledTimes(1);
  });

  it("render sections trong mobile catalog modal khi click Tất cả", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });
    const mockSections = [
      {
        id: "sec-garage",
        label: "GARAGE",
        items: [
          {
            id: "garage-dashboard",
            label: "Hoạt động garage",
            icon: Wrench,
            href: "/garage",
          },
          ...Array.from({ length: 6 }, (_, i) => ({
            id: `garage-extra-${i + 1}`,
            label: `Mục phụ ${i + 1}`,
            icon: Wrench,
            href: `/garage-extra-${i + 1}`,
          })),
        ],
      },
    ];

    render(
      <V2AppLayout sections={mockSections}>
        <div>Content Mobile</div>
      </V2AppLayout>,
    );

    const catalogBtn = screen.getByText("Tất cả");
    fireEvent.click(catalogBtn);

    expect(screen.getAllByText("GARAGE").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Hoạt động garage").length).toBeGreaterThan(0);
    expect(screen.queryByText("Quay lại ERP V1")).not.toBeInTheDocument();
  });

  it("hiển thị chính xác 7 menu items ở bottom nav (3-Bubble-3) và cho phép tùy chỉnh", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });
    useV2MobileNavStore.setState({ pinnedIds: [] });

    render(
      <V2AppLayout>
        <div>Content Mobile</div>
      </V2AppLayout>,
    );

    const bottomNav = screen.getByTestId("v2-bottom-nav");
    const navButtons = bottomNav.querySelectorAll("button");
    expect(navButtons.length).toBe(7);

    const heroBtn = screen.getByTestId("bottom-nav-hero-button");
    expect(heroBtn).toBeInTheDocument();
    expect(heroBtn).toHaveAttribute("aria-label", "Tất cả");

    // Mở modal Tất cả từ Hero Button
    fireEvent.click(heroBtn);
    expect(screen.getByText(/Tùy chỉnh lối tắt/i)).toBeInTheDocument();

    // Bật chế độ tùy chỉnh
    const editBtn = screen.getByText("Sửa");
    fireEvent.click(editBtn);

    // Đang có 6/6 mục. Tìm một mục chưa được chọn và click -> Bị chặn và hiện thông báo
    const customerBtn = screen.queryByRole("button", { name: /Khách hàng/i });
    if (customerBtn) {
      fireEvent.click(customerBtn);
      // Hiển thị thông báo giới hạn
      expect(screen.getByTestId("limit-warning-banner")).toBeInTheDocument();
      expect(
        screen.getByText(/Đã chọn đủ 6\/6 mục lối tắt/i),
      ).toBeInTheDocument();
    }

    // Bấm Xong
    const doneBtn = screen.getByText("Xong");
    fireEvent.click(doneBtn);
  });

  it("tự động cập nhật nội dung đa ngôn ngữ khi thay đổi locale", () => {
    useV2LocaleStore.setState({ locale: "vi" });
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1280,
    });

    render(
      <V2AppLayout>
        <div>Content</div>
      </V2AppLayout>,
    );

    expect(screen.getAllByText("Tổng quan").length).toBeGreaterThan(0);
  });

  it("render userMenuNode và notificationNode trên mobile header", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });

    render(
      <V2AppLayout
        userMenuNode={<div data-testid="mobile-user-menu">User Menu</div>}
        notificationNode={
          <div data-testid="mobile-notification">Notification</div>
        }
      >
        <div>Content</div>
      </V2AppLayout>,
    );

    expect(screen.getByTestId("mobile-user-menu")).toBeInTheDocument();
    expect(screen.getByTestId("mobile-notification")).toBeInTheDocument();
  });

  it("hiển thị bộ chọn theme và ngôn ngữ qua nút trigger trên mobile header và gọi onThemeChange", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });

    const handleThemeChange = vi.fn();
    render(
      <V2AppLayout
        currentTheme="classic-light"
        onThemeChange={handleThemeChange}
      >
        <div>Content</div>
      </V2AppLayout>,
    );

    // Click nút trigger Palette trên mobile top bar
    const appearanceTrigger = screen.getByTestId(
      "mobile-appearance-trigger-btn",
    );
    expect(appearanceTrigger).toBeInTheDocument();
    fireEvent.click(appearanceTrigger);

    // Kiểm tra card cài đặt giao diện & ngôn ngữ
    expect(
      screen.getByTestId("mobile-appearance-settings"),
    ).toBeInTheDocument();
    expect(screen.getByText("Giao diện")).toBeInTheDocument();
    expect(screen.getByText("Ngôn ngữ")).toBeInTheDocument();

    // Thử click chuyển theme sang Dark Classic
    const darkBtn = screen.getByText("Dark Classic");
    fireEvent.click(darkBtn);
    expect(handleThemeChange).toHaveBeenCalledWith("classic-dark");

    // Thử click chuyển theme sang Light Shell & Dark Shell
    fireEvent.click(screen.getByText("Light Shell"));
    expect(handleThemeChange).toHaveBeenCalledWith("shell-light");

    fireEvent.click(screen.getByText("Dark Shell"));
    expect(handleThemeChange).toHaveBeenCalledWith("shell-dark");

    // Thử click chuyển theme sang Midnight
    const midnightBtn = screen.getByText("Midnight");
    fireEvent.click(midnightBtn);
    expect(handleThemeChange).toHaveBeenCalledWith("midnight");

    // Thử click chuyển theme sang Light Classic
    const lightBtn = screen.getByText("Light Classic");
    fireEvent.click(lightBtn);
    expect(handleThemeChange).toHaveBeenCalledWith("classic-light");
  });

  it("chuyển tiếp collapsed, onToggleCollapse và userMenuNode render prop xuống desktop sidebar", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1280,
    });

    const handleToggle = vi.fn();
    const renderUserMenu = vi.fn(({ collapsed }: { collapsed: boolean }) => (
      <div data-testid="desktop-user-menu">
        <span>Avatar</span>
        {!collapsed && <span>User Name</span>}
      </div>
    ));

    const { rerender } = render(
      <V2AppLayout
        collapsed={false}
        onToggleCollapse={handleToggle}
        userMenuNode={renderUserMenu}
      >
        <div>Content</div>
      </V2AppLayout>,
    );

    const sidebar = screen.getByTestId("v2-sidebar");
    expect(sidebar).toHaveClass("w-[210px]");
    expect(screen.getByText("User Name")).toBeInTheDocument();
    expect(renderUserMenu).toHaveBeenCalledWith({ collapsed: false });

    const toggleBtn = screen.getByTestId("v2-sidebar-toggle-btn");
    fireEvent.click(toggleBtn);
    expect(handleToggle).toHaveBeenCalledTimes(1);

    rerender(
      <V2AppLayout
        collapsed={true}
        onToggleCollapse={handleToggle}
        userMenuNode={renderUserMenu}
      >
        <div>Content</div>
      </V2AppLayout>,
    );

    expect(sidebar).toHaveClass("w-[58px]");
    expect(sidebar).toHaveAttribute("data-collapsed", "true");
    expect(screen.queryByText("User Name")).not.toBeInTheDocument();
    expect(renderUserMenu).toHaveBeenCalledWith({ collapsed: true });
  });

  it("hỗ trợ tìm kiếm nhanh phân hệ trong mobile catalog modal", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });
    const mockSections = [
      {
        id: "sec-sales",
        label: "BÁN HÀNG",
        items: [
          {
            id: "sales-orders",
            label: "Đơn bán hàng",
            icon: Wrench,
            href: "/sales",
          },
        ],
      },
      {
        id: "sec-purchasing",
        label: "MUA HÀNG",
        items: [
          {
            id: "purchasing-orders",
            label: "Đơn mua hàng",
            icon: Wrench,
            href: "/purchasing",
          },
        ],
      },
      {
        id: "sec-extra",
        label: "KHÁC",
        items: Array.from({ length: 5 }, (_, i) => ({
          id: `extra-${i + 1}`,
          label: `Phân hệ phụ ${i + 1}`,
          icon: Wrench,
          href: `/extra-${i + 1}`,
        })),
      },
    ];

    render(
      <V2AppLayout sections={mockSections}>
        <div>Content Mobile</div>
      </V2AppLayout>,
    );

    const catalogBtn = screen.getByText("Tất cả");
    fireEvent.click(catalogBtn);

    const bottomSheet = screen.getByTestId("v2-bottom-sheet-content");
    const withinSheet = within(bottomSheet);

    const searchInput = withinSheet.getByTestId("mobile-catalog-search-input");
    expect(searchInput).toBeInTheDocument();

    // Gõ tìm "mua" -> Phân hệ Đơn mua hàng xuất hiện trong sheet, Đơn bán hàng bị ẩn
    fireEvent.change(searchInput, { target: { value: "mua" } });
    expect(withinSheet.getByText("Đơn mua hàng")).toBeInTheDocument();
    expect(withinSheet.queryByText("Đơn bán hàng")).not.toBeInTheDocument();

    // Click nút xóa tìm kiếm
    const clearBtn = withinSheet.getByTestId("mobile-catalog-clear-search");
    fireEvent.click(clearBtn);
    expect(withinSheet.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(withinSheet.getByText("Đơn mua hàng")).toBeInTheDocument();
  });

  it("ẩn V2BottomNav trên Mobile khi truyền hideBottomNav=true", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });

    render(
      <V2AppLayout hideBottomNav>
        <div>Public Content</div>
      </V2AppLayout>,
    );

    expect(screen.getByTestId("v2-app-layout-mobile")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-bottom-nav")).not.toBeInTheDocument();
    expect(screen.getByText("Public Content")).toBeInTheDocument();
  });

  it("ẩn V2BottomNav và dùng pb-4 trên Mobile khi user chỉ có <= 1 menu item hợp lệ", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });

    const singleSection = [
      {
        id: "only-one",
        label: "Chính",
        items: [
          { id: "dashboard", label: "Tổng quan", icon: Wrench, href: "/" },
        ],
      },
    ];

    render(
      <V2AppLayout sections={singleSection}>
        <div>Single Page</div>
      </V2AppLayout>,
    );

    expect(screen.queryByTestId("v2-bottom-nav")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("bottom-nav-hero-button"),
    ).not.toBeInTheDocument();
    const main = screen.getByRole("main");
    expect(main.className).toContain("pb-4");
  });

  it("render đủ 6 menu items không có middle action button khi user có <= 6 items", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });

    const sixItems = Array.from({ length: 6 }, (_, i) => ({
      id: `mod-${i + 1}`,
      label: `Mục ${i + 1}`,
      icon: Wrench,
      href: `/mod-${i + 1}`,
    }));

    render(
      <V2AppLayout
        sections={[{ id: "six", label: "Nghiệp vụ", items: sixItems }]}
        bottomNavVariant={V2BottomNavVariant.HERO_CENTER}
      >
        <div>Six Pages</div>
      </V2AppLayout>,
    );

    const bottomNav = screen.getByTestId("v2-bottom-nav");
    expect(bottomNav.querySelectorAll("button")).toHaveLength(6);
    expect(
      screen.queryByTestId("bottom-nav-hero-button"),
    ).not.toBeInTheDocument();
  });

  it("mobile 390px: breadcrumb 3 cấp chỉ hiển thị item cuối với truncate và ẩn các cấp cha", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });

    const nestedSections = [
      {
        id: "sec-settings",
        label: "HỆ THỐNG",
        items: [
          {
            id: "sub-access-control",
            label: "Quản lý truy cập",
            icon: Wrench,
            href: "/users-management",
            children: [
              {
                id: "permission",
                label: "Phân quyền & Vai trò",
                icon: Wrench,
                href: "/permission",
              },
            ],
          },
        ],
      },
    ];

    render(
      <V2AppLayout sections={nestedSections} activeNavId="permission">
        <div>Permission Content</div>
      </V2AppLayout>,
    );

    expect(screen.getByTestId("v2-app-layout-mobile")).toBeInTheDocument();

    const sectionEl = screen.getByText("Hệ thống");
    expect(sectionEl.closest("div")).toHaveClass("hidden", "sm:inline-flex");

    const groupEl = screen.getByText("Quản lý truy cập");
    expect(groupEl.closest("div")).toHaveClass("hidden", "sm:inline-flex");

    const leafEl = screen.getByText("Phân quyền & Vai trò");
    expect(leafEl).toHaveAttribute("aria-current", "page");
    expect(leafEl.closest("div")).toHaveClass("min-w-0", "truncate");
    expect(leafEl.closest("div")).not.toHaveClass("hidden");
  });

  it("desktop 1280px với google-light render V2TopNavBar và ẩn V2Sidebar", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1280,
    });
    const sections = [
      {
        id: "sec-sales",
        label: "Bán hàng",
        items: [
          {
            id: "orders",
            label: "Đơn bán hàng",
            icon: Wrench,
            href: "/orders",
          },
          {
            id: "customers",
            label: "Khách hàng",
            icon: Wrench,
            href: "/customers",
          },
        ],
      },
    ];
    render(
      <V2AppLayout
        currentTheme="google-light"
        sections={sections}
        activeNavId="orders"
        tabs={[{ id: "orders", label: "Đơn bán hàng" }]}
        activeTabId="orders"
      >
        <div>Google Content</div>
      </V2AppLayout>,
    );

    expect(screen.getByTestId("v2-top-nav-bar")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-sidebar")).not.toBeInTheDocument();

    const desktopShell = screen.getByTestId("v2-app-layout-desktop");
    expect(desktopShell.className).toContain("p-0");
    expect(desktopShell.className).toContain("gap-0");

    const rightPanel = screen.getByTestId("v2-right-panel");
    expect(rightPanel.className).toContain("rounded-none");
    expect(rightPanel.className).toContain("border-0");
    const mainEl = rightPanel.querySelector("main")!;
    expect(mainEl.className).not.toContain("pb-1.5");
    expect(screen.queryByTestId("v2-tab-bar")).not.toBeInTheDocument();

    act(() => {
      useV2UiSettingsStore.setState({ showTabBar: true });
    });

    const tabBar = screen.getByTestId("v2-tab-bar");
    const statusBar = screen.getByTestId("v2-status-bar");
    expect(
      mainEl.compareDocumentPosition(tabBar) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      tabBar.compareDocumentPosition(statusBar) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    act(() => {
      useV2UiSettingsStore.setState({ showTabBar: false });
    });

    fireEvent.click(screen.getByTestId("top-nav-trigger-sec-sales"));
    expect(screen.getByTestId("v2-top-nav-mega-menu")).toBeInTheDocument();
  });

  it("mobile 390px với google-dark hiển thị nút mở V2TopNavMobileDrawer đạt touch target", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 390,
    });
    const sections = [
      {
        id: "sec-sales",
        label: "Bán hàng",
        items: [
          {
            id: "orders",
            label: "Đơn bán hàng",
            icon: Wrench,
            href: "/orders",
          },
          {
            id: "customers",
            label: "Khách hàng",
            icon: Wrench,
            href: "/customers",
          },
        ],
      },
    ];
    render(
      <V2AppLayout
        currentTheme="google-dark"
        sections={sections}
        activeNavId="orders"
      >
        <div>Mobile Google Content</div>
      </V2AppLayout>,
    );

    const trigger = screen.getByTestId("mobile-top-nav-trigger-btn");
    expect(trigger).toBeInTheDocument();
    expect(trigger.className).toContain("min-h-[44px]");
    expect(trigger.className).toContain("min-w-[44px]");

    const mobileMain = screen
      .getByTestId("v2-app-layout-mobile")
      .querySelector("main")!;
    expect(mobileMain.className).toContain("pb-16");

    fireEvent.click(trigger);
    expect(screen.getByTestId("v2-top-nav-mobile-drawer")).toBeInTheDocument();
  });
});
