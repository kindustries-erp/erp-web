import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Boxes, Users, Shield } from "lucide-react";
import { V2TopNavMegaMenu } from "./V2TopNavMegaMenu";
import { V2TopNavMegaMenuVariant } from "./V2TopNavMegaMenu.type";

describe("V2TopNavMegaMenu", () => {
  const mockSection = {
    id: "sec-sales",
    label: "Bán hàng",
    items: [
      { id: "orders", label: "Đơn bán hàng", icon: Boxes, href: "/orders" },
      {
        id: "sub-partners",
        label: "Đối tác",
        icon: Users,
        href: "/customers",
        children: [
          {
            id: "customers",
            label: "Khách hàng",
            icon: Users,
            href: "/customers",
          },
          { id: "roles", label: "Phân quyền", icon: Shield, href: "/roles" },
        ],
      },
    ],
  };

  it("renders direct items, sub-groups, highlights active item and calls onNavigate + onClose", () => {
    const onNavigate = vi.fn();
    const onClose = vi.fn();
    render(
      <V2TopNavMegaMenu
        section={mockSection}
        activeId="customers"
        onNavigate={onNavigate}
        onClose={onClose}
      />,
    );

    expect(screen.getByTestId("v2-top-nav-mega-menu")).toBeInTheDocument();
    expect(screen.getByText("Đối tác")).toBeInTheDocument();

    const activeBtn = screen.getByTestId("top-nav-mega-item-customers");
    expect(activeBtn.className).toContain("font-semibold");

    fireEvent.click(screen.getByTestId("top-nav-mega-item-orders"));
    expect(onNavigate).toHaveBeenCalledWith(mockSection.items[0]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders overflowSections when provided and supports context menu", () => {
    const onContext = vi.fn();
    render(
      <V2TopNavMegaMenu
        overflowSections={[mockSection]}
        onItemContextMenu={onContext}
      />,
    );

    const item = screen.getByTestId("top-nav-mega-item-orders");
    fireEvent.contextMenu(item);
    expect(onContext).toHaveBeenCalledTimes(1);
  });

  it("normalizes ALL-CAPS section titles and applies COMPACT grid for <= 6 items", () => {
    render(
      <V2TopNavMegaMenu
        variant={V2TopNavMegaMenuVariant.AUTO}
        section={{
          id: "sec-sales",
          label: "BÁN HÀNG",
          items: [
            {
              id: "orders",
              label: "Đơn bán hàng",
              icon: Boxes,
              href: "/orders",
            },
            {
              id: "customers",
              label: "Khách hàng",
              icon: Users,
              href: "/customers",
            },
          ],
        }}
      />,
    );

    expect(screen.getByText("Bán hàng")).toBeInTheDocument();
    const menu = screen.getByTestId("v2-top-nav-mega-menu");
    expect(menu.innerHTML).toContain("max-w-2xl");
    expect(menu.innerHTML).toContain("gap-y-0.5");
    expect(screen.getByTestId("top-nav-mega-item-orders").className).toContain(
      "h-8",
    );
    expect(screen.getByTestId("top-nav-mega-item-orders").className).toContain(
      "rounded-md",
    );
    expect(menu.className).toContain("shadow-[0_16px_32px");
    expect(
      screen.queryByTestId("mega-menu-version-divider"),
    ).not.toBeInTheDocument();
  });

  it("renders horizontal divider between V1 and V2 items in direct grid and group cards", () => {
    render(
      <V2TopNavMegaMenu
        section={{
          id: "sec-sales",
          label: "Bán hàng",
          items: [
            {
              id: "erp-customers",
              label: "Khách hàng",
              icon: Users,
              href: "/erp-customers",
            },
            {
              id: "customers-v2",
              label: "Khách hàng (v2)",
              icon: Users,
              href: "/customers-v2",
              isV2: true,
            },
            {
              id: "sub-access",
              label: "Quản lý truy cập",
              icon: Shield,
              href: "/erp-users",
              children: [
                {
                  id: "activity-log",
                  label: "Nhật ký hoạt động",
                  icon: Boxes,
                  href: "/activity-log",
                },
                {
                  id: "audit-logs-v2",
                  label: "Nhật ký hoạt động (v2)",
                  icon: Boxes,
                  href: "/audit-logs-v2",
                  isV2: true,
                },
              ],
            },
          ],
        }}
      />,
    );

    expect(screen.getByTestId("mega-menu-version-divider")).toBeInTheDocument();
    expect(
      screen.getByTestId("mega-menu-group-version-divider"),
    ).toBeInTheDocument();
  });
});
