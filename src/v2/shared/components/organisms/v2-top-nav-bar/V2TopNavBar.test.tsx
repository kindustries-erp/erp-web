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

  describe("nhóm có trang quy trình", () => {
    const processSections = [
      sections[0],
      { ...sections[1], processGroup: "sales" },
      {
        id: "sec-stock",
        label: "Kho",
        items: [
          { id: "vouchers", label: "Chứng từ kho", icon: Boxes, href: "/v" },
          { id: "stock", label: "Tồn kho", icon: Boxes, href: "/s" },
        ],
      },
    ];
    const setup = (onSectionOpen: (() => void) | undefined = vi.fn()) => {
      render(
        <V2TopNavBar
          appName="ERP Test"
          sections={processSections}
          onNavigate={vi.fn()}
          onSectionOpen={onSectionOpen}
        />,
      );
      return onSectionOpen;
    };

    it("bấm tên nhóm mở trang quy trình, không mở menu con", () => {
      const onSectionOpen = setup();
      fireEvent.click(screen.getByTestId("top-nav-label-sec-sales"));
      expect(onSectionOpen).toHaveBeenCalledWith(processSections[1]);
      expect(screen.queryByTestId("v2-top-nav-mega-menu")).toBeNull();
    });

    it("bấm mũi tên mở rồi đóng menu con, không mở trang", () => {
      const onSectionOpen = setup();
      const arrow = screen.getByTestId("top-nav-trigger-sec-sales");
      expect(arrow).toHaveAttribute("aria-label", "Mở hoặc thu gọn Bán hàng");
      fireEvent.click(arrow);
      expect(screen.getByTestId("v2-top-nav-mega-menu")).toBeInTheDocument();
      expect(arrow).toHaveAttribute("aria-expanded", "true");
      fireEvent.click(arrow);
      expect(screen.queryByTestId("v2-top-nav-mega-menu")).toBeNull();
      expect(onSectionOpen).not.toHaveBeenCalled();
    });

    it("đang mở menu nhóm khác, rê chuột qua thì chuyển sang nhóm này", () => {
      setup();
      fireEvent.click(screen.getByTestId("top-nav-trigger-sec-stock"));
      fireEvent.mouseEnter(screen.getByTestId("top-nav-split-sec-sales"));
      expect(screen.getByTestId("top-nav-trigger-sec-sales")).toHaveAttribute(
        "aria-expanded",
        "true",
      );
    });

    it("nhóm không có trang quy trình giữ cách bấm cũ", () => {
      setup();
      expect(screen.queryByTestId("top-nav-label-sec-stock")).toBeNull();
      fireEvent.click(screen.getByTestId("top-nav-trigger-sec-stock"));
      expect(screen.getByTestId("v2-top-nav-mega-menu")).toBeInTheDocument();
    });
  });
});
