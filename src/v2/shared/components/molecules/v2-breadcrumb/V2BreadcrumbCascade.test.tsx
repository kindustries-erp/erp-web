import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Home, Users, Wrench } from "lucide-react";
import { V2BreadcrumbCascade } from "./V2BreadcrumbCascade";
import type { V2BreadcrumbMenuData } from "./V2Breadcrumb.type";

const leaf = (id: string) => ({ id, label: id, icon: Users, href: "#" });

const makeMenu = (): V2BreadcrumbMenuData => ({
  section: {
    id: "breadcrumb-sections",
    items: [
      { ...leaf("overview"), icon: Home },
      { ...leaf("sales"), icon: Users, children: [leaf("orders")] },
      {
        ...leaf("garage"),
        icon: Wrench,
        children: [
          leaf("cashflow"),
          { ...leaf("reports"), children: [leaf("profit")] },
        ],
      },
    ],
  },
  activeId: "garage",
  currentId: "cashflow",
  onNavigate: vi.fn(),
});

const renderCascade = () => {
  const menu = makeMenu();
  const onClose = vi.fn();
  render(<V2BreadcrumbCascade menu={menu} onClose={onClose} />);
  return { menu, onClose };
};
const level = (id: string) => screen.getByTestId(`breadcrumb-level-item-${id}`);
const child = (id: string) => screen.queryByTestId(`top-nav-mega-item-${id}`);

describe("V2BreadcrumbCascade", () => {
  it("trái là mục cùng cấp, phải là mục con của cấp đang đứng (kể cả nhóm lồng)", () => {
    renderCascade();
    expect(level("overview")).toBeInTheDocument();
    expect(level("sales")).toBeInTheDocument();
    expect(level("garage")).toHaveAttribute("aria-current", "true");
    expect(child("cashflow")).toBeInTheDocument();
    expect(child("profit")).toBeInTheDocument();
    expect(child("orders")).toBeNull();
  });

  it.each([
    ["rê chuột", (el: HTMLElement) => fireEvent.mouseEnter(el)],
    [
      "chuyển focus từ mục khác",
      (el: HTMLElement) =>
        fireEvent.focus(el, { relatedTarget: level("garage") }),
    ],
    ["bấm", (el: HTMLElement) => fireEvent.click(el)],
  ])("%s mục có con chỉ đổi cột phải", (_, act) => {
    const { menu, onClose } = renderCascade();
    act(level("sales"));
    expect(child("orders")).toBeInTheDocument();
    expect(child("cashflow")).toBeNull();
    expect(menu.onNavigate).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("popover tự focus mục đầu khi mở thì không đổi cột phải", () => {
    renderCascade();
    fireEvent.focus(level("sales"), { relatedTarget: document.body });
    expect(child("cashflow")).toBeInTheDocument();
    expect(child("orders")).toBeNull();
  });

  it.each([
    ["mục con", "cashflow", () => child("cashflow")!],
    ["mục cùng cấp không có con", "overview", () => level("overview")],
  ])("bấm %s thì chuyển trang và đóng", (_, id, find) => {
    const { menu, onClose } = renderCascade();
    fireEvent.click(find());
    expect(menu.onNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id }),
    );
    expect(onClose).toHaveBeenCalled();
  });

  it("chèn divider giữa V1 và V2 ở cột trái và cột phải khi có cả hai nhóm", () => {
    const mixedMenu: V2BreadcrumbMenuData = {
      section: {
        id: "sec-sales",
        items: [
          { ...leaf("erp-customers") },
          { ...leaf("customers-v2"), isV2: true },
          {
            ...leaf("garage"),
            icon: Wrench,
            children: [
              leaf("garage-cases-legacy"),
              { ...leaf("cases-garage"), isV2: true },
            ],
          },
        ],
      },
      activeId: "garage",
      currentId: "garage-cases-legacy",
      onNavigate: vi.fn(),
    };
    render(<V2BreadcrumbCascade menu={mixedMenu} onClose={vi.fn()} />);
    expect(
      screen.getByTestId("breadcrumb-cascade-left-version-divider"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("breadcrumb-cascade-right-version-divider"),
    ).toBeInTheDocument();
  });

  it("không render divider khi chỉ có item V1", () => {
    renderCascade();
    expect(
      screen.queryByTestId("breadcrumb-cascade-left-version-divider"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("breadcrumb-cascade-right-version-divider"),
    ).not.toBeInTheDocument();
  });
});
