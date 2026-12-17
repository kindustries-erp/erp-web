import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Boxes, Users, LayoutDashboard } from "lucide-react";
import { V2TopNavBar } from "./V2TopNavBar";

describe("V2TopNavBar Organism", () => {
  const sections = [
    {
      id: "sec-dashboard",
      items: [
        {
          id: "dashboard",
          label: "Tổng quan",
          icon: LayoutDashboard,
          href: "/dashboard",
        },
      ],
    },
    {
      id: "sec-sales",
      label: "Bán hàng",
      items: [
        { id: "orders", label: "Đơn bán hàng", icon: Boxes, href: "/orders" },
        {
          id: "customers",
          label: "Khách hàng",
          icon: Users,
          href: "/customers",
        },
      ],
    },
  ];

  it("navigates directly on single-item section and toggles mega-menu on multi-item section", () => {
    const onNavigate = vi.fn();
    render(
      <V2TopNavBar
        appName="ERP Test"
        sections={sections}
        activeId="orders"
        onNavigate={onNavigate}
        onSearchClick={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByTestId("top-nav-trigger-sec-dashboard"));
    expect(onNavigate).toHaveBeenCalledWith(sections[0].items[0]);

    fireEvent.click(screen.getByTestId("top-nav-trigger-sec-sales"));
    expect(screen.getByTestId("v2-top-nav-mega-menu")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByTestId("v2-top-nav-mega-menu"),
    ).not.toBeInTheDocument();
  });

  it("hides V2BranchBadge on the right and formats ALL-CAPS section labels", () => {
    render(
      <V2TopNavBar
        appName="ERP Test"
        sections={[
          {
            id: "sec-sales-caps",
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
          },
        ]}
        onSearchClick={vi.fn()}
      />,
    );

    expect(screen.queryByText("Chi nhánh Nam Sài Gòn")).not.toBeInTheDocument();
    expect(screen.queryByText("Công ty Greenway")).not.toBeInTheDocument();
    expect(screen.getByText("Bán hàng")).toBeInTheDocument();

    const header = screen.getByTestId("v2-top-nav-bar");
    expect(header.className).toContain("h-11");
    expect(header.className).toContain("min-h-[44px]");
    expect(header.className).toContain("rounded-none");
    expect(header.className).not.toContain("rounded-2xl");

    fireEvent.click(screen.getByTestId("top-nav-trigger-sec-sales-caps"));
    const trigger = screen.getByTestId("top-nav-trigger-sec-sales-caps");
    expect(trigger.className).toContain("rounded-md");
    expect(trigger.className).toContain("h-7");
    const menu = screen.getByTestId("v2-top-nav-mega-menu");
    expect(menu.className).toContain("rounded-none");
    expect(header.className).toContain("border-b-0");
  });

  it("renders notificationNode to the right of userMenuNode", () => {
    render(
      <V2TopNavBar
        appName="ERP Test"
        sections={sections}
        onSearchClick={vi.fn()}
        userMenuNode={<button data-testid="top-nav-user">User</button>}
        notificationNode={<button data-testid="top-nav-bell">Bell</button>}
      />,
    );

    const userNode = screen.getByTestId("top-nav-user");
    const bellNode = screen.getByTestId("top-nav-bell");
    expect(
      userNode.compareDocumentPosition(bellNode) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
