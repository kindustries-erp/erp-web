import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LayoutGrid, Users } from "lucide-react";
import { V2Breadcrumb } from "./V2Breadcrumb";
import type { V2BreadcrumbMenuData } from "./V2Breadcrumb.type";

const makeMenu = (): V2BreadcrumbMenuData => ({
  section: {
    id: "system",
    label: "Hệ thống",
    items: [
      {
        id: "access",
        label: "Quản lý truy cập",
        icon: LayoutGrid,
        href: "#",
        children: [
          { id: "users", label: "Người dùng", icon: Users, href: "#" },
          { id: "roles", label: "Vai trò", icon: Users, href: "#" },
        ],
      },
    ],
  },
  activeId: "users",
  onNavigate: vi.fn(),
});

describe("V2Breadcrumb với menu", () => {
  it("bấm cấp có menu thì mở popover đủ mục con, chọn mục thì điều hướng và đóng", async () => {
    const menu = makeMenu();
    render(
      <V2Breadcrumb
        interactive={false}
        items={[
          { label: "Hệ thống", menu },
          { label: "Trang này", menu },
        ]}
      />,
    );
    expect(screen.queryByTestId("v2-top-nav-mega-menu")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Hệ thống" }));
    expect(
      await screen.findByTestId("v2-top-nav-mega-menu"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("top-nav-mega-item-roles"));

    expect(menu.onNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "roles" }),
    );
    expect(screen.queryByTestId("v2-top-nav-mega-menu")).toBeNull();
  });

  it("trang hiện hành cũng mở được menu và Esc để đóng", async () => {
    render(
      <V2Breadcrumb items={[{ label: "Người dùng", menu: makeMenu() }]} />,
    );
    const current = screen.getByRole("button", { name: "Người dùng" });
    expect(current).toHaveAttribute("aria-current", "page");

    fireEvent.click(current);
    const panel = await screen.findByTestId("v2-top-nav-mega-menu");
    fireEvent.keyDown(panel, { key: "Escape" });
    expect(screen.queryByTestId("v2-top-nav-mega-menu")).toBeNull();
  });

  it("cấp có mục con thì mở menu hai cột", async () => {
    render(
      <V2Breadcrumb
        items={[
          {
            label: "Quản lý truy cập",
            menu: { ...makeMenu(), activeId: "access" },
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Quản lý truy cập" }));
    expect(
      await screen.findByTestId("v2-breadcrumb-cascade"),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("v2-top-nav-mega-menu")).toBeNull();
  });
});
