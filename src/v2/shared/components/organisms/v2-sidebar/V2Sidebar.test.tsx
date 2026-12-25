import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import React from "react";
import { LayoutDashboard, Users, Boxes } from "lucide-react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { V2Sidebar } from "./V2Sidebar";
import { V2SidebarSectionData } from "./V2Sidebar.type";

const mockSections: V2SidebarSectionData[] = [
  {
    id: "general",
    label: "TỔNG QUAN",
    items: [
      {
        id: "dashboard",
        label: "Tổng quan",
        icon: LayoutDashboard,
        href: "/v2/dashboard",
      },
    ],
  },
  {
    id: "sales",
    label: "BÁN HÀNG",
    items: [
      {
        id: "orders",
        label: "Đơn bán hàng",
        icon: Boxes,
        href: "/v2/sales/orders",
        badgeCount: 5,
      },
      {
        id: "customers",
        label: "Khách hàng",
        icon: Users,
        href: "/v2/sales/customers",
      },
    ],
  },
];

describe("V2Sidebar Organism", () => {
  beforeEach(() => {
    act(() => {
      useV2LocaleStore.getState().setLocale("vi");
    });
  });

  it("renders with 210px width floating card, sections, items and user footer", () => {
    const handleNavigate = vi.fn();

    render(
      <V2Sidebar
        sections={mockSections}
        activeId="dashboard"
        onNavigate={handleNavigate}
        user={{ displayName: "Nguyễn Văn A", avatarInitials: "NA" }}
      />,
    );

    const aside = screen.getByTestId("v2-sidebar");
    expect(aside).toHaveClass("w-[210px]");
    expect(aside).toHaveClass("rounded-[var(--sidebar-outer-radius,1rem)]");

    expect(screen.getByText("TỔNG QUAN")).toBeInTheDocument();
    expect(screen.getByText("BÁN HÀNG")).toBeInTheDocument();
    expect(screen.getByText("Tổng quan")).toBeInTheDocument();
    expect(screen.getByText("Đơn bán hàng")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Đơn bán hàng"));
    expect(handleNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "orders" }),
    );
  });

  it("toggles collapse to 58px width when clicking toggle button", () => {
    render(<V2Sidebar sections={mockSections} activeId="dashboard" />);

    const aside = screen.getByTestId("v2-sidebar");
    expect(aside).toHaveClass("w-[210px]");

    const toggleBtn = screen.getByTestId("v2-sidebar-toggle-btn");
    fireEvent.click(toggleBtn);

    expect(aside).toHaveClass("w-[58px]");
    expect(aside).toHaveAttribute("data-collapsed", "true");
    expect(screen.getByTestId("v2-sidebar-logo")).toBeInTheDocument();
    const collapsedToggle = screen.getByTestId("v2-sidebar-toggle-btn");
    expect(collapsedToggle).toBeInTheDocument();
    expect(collapsedToggle).toHaveClass(
      "right-[var(--sidebar-floating-toggle-right,-1rem)]",
      "rounded-full",
    );
  });

  it("updates header and bottom labels when locale changes", () => {
    const { rerender } = render(
      <V2Sidebar sections={mockSections} activeId="dashboard" />,
    );

    expect(screen.getByLabelText("Thông báo")).toBeInTheDocument();
    expect(screen.getByText("Quản trị viên")).toBeInTheDocument();

    act(() => {
      useV2LocaleStore.getState().setLocale("en");
    });

    rerender(<V2Sidebar sections={mockSections} activeId="dashboard" />);

    expect(screen.getByLabelText("Notifications")).toBeInTheDocument();
    expect(screen.getByText("Administrator")).toBeInTheDocument();
  });

  it("renders sub-groups inside section and navigates child items", () => {
    const handleNavigate = vi.fn();
    const sectionsWithSubGroup: V2SidebarSectionData[] = [
      {
        id: "settings",
        label: "HỆ THỐNG",
        items: [
          {
            id: "sub-access",
            label: "Quản lý truy cập",
            icon: Users,
            href: "/users",
            children: [
              {
                id: "erp-users",
                label: "Quản lý người dùng",
                icon: Users,
                href: "/erp-users",
              },
            ],
          },
        ],
      },
    ];

    render(
      <V2Sidebar
        sections={sectionsWithSubGroup}
        activeId="erp-users"
        onNavigate={handleNavigate}
      />,
    );

    expect(screen.getByText("HỆ THỐNG")).toBeInTheDocument();
    expect(screen.getByText("Quản lý truy cập")).toBeInTheDocument();

    const trigger = screen.getByTestId(
      "v2-sidebar-subgroup-trigger-sub-access",
    );
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });

    expect(screen.getByText("Quản lý người dùng")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Quản lý người dùng"));
    expect(handleNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "erp-users" }),
    );
  });

  it("gọi onItemContextMenu khi chuột phải vào nav item", () => {
    const handleContextMenu = vi.fn();

    render(
      <V2Sidebar
        sections={mockSections}
        activeId="dashboard"
        onItemContextMenu={handleContextMenu}
      />,
    );

    fireEvent.contextMenu(screen.getByText("Khách hàng"));
    expect(handleContextMenu).toHaveBeenCalledWith(
      expect.objectContaining({ id: "customers", label: "Khách hàng" }),
      expect.any(Object),
    );
  });

  it("nhóm có processGroup: bấm tên nhóm gọi onSectionOpen, nhóm khác giữ cách cũ", () => {
    const onSectionOpen = vi.fn();
    const withProcess = [
      mockSections[0],
      { ...mockSections[1], processGroup: "sales" },
    ];
    render(<V2Sidebar sections={withProcess} onSectionOpen={onSectionOpen} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Mở quy trình BÁN HÀNG" }),
    );
    expect(onSectionOpen).toHaveBeenCalledWith(withProcess[1]);
    expect(
      screen.queryByRole("button", { name: "Mở quy trình TỔNG QUAN" }),
    ).toBeNull();
  });
});
