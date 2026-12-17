import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Boxes, Users } from "lucide-react";
import { V2TopNavMobileDrawer } from "./V2TopNavMobileDrawer";

describe("V2TopNavMobileDrawer", () => {
  const sections = [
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

  it("filters items and triggers onNavigate + closes drawer on tap", () => {
    const onNavigate = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <V2TopNavMobileDrawer
        open={true}
        onOpenChange={onOpenChange}
        sections={sections}
        activeId="orders"
        onNavigate={onNavigate}
      />,
    );

    const searchInput = screen.getByPlaceholderText("Tìm chức năng...");
    expect(searchInput.className).toContain("text-base");
    fireEvent.change(searchInput, { target: { value: "Khách" } });

    expect(
      screen.queryByTestId("top-nav-mobile-item-orders"),
    ).not.toBeInTheDocument();
    const customerBtn = screen.getByTestId("top-nav-mobile-item-customers");
    expect(customerBtn.className).toContain("min-h-[44px]");

    fireEvent.click(customerBtn);
    expect(onNavigate).toHaveBeenCalledWith(sections[0].items[1]);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
