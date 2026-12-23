import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { CompanyFlowPage } from "./CompanyFlowPage";

const viewport = vi.hoisted(() => ({ isMobile: true }));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => viewport,
}));
const auth = vi.hoisted(() => ({
  effectivePermissions: [] as { collection: string; actions: string[] }[],
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: typeof auth) => unknown) => selector(auth),
}));

const ALL = Object.values(V2ErpResource).map((collection) => ({
  collection,
  actions: Object.values(V2ErpAction),
}));

const renderPage = () => {
  const onNavigate = vi.fn();
  const onOpenProcess = vi.fn();
  render(
    <CompanyFlowPage
      sections={V2_SHELL_SECTIONS}
      isAdmin={false}
      isImpersonating={false}
      onNavigate={onNavigate}
      onOpenProcess={onOpenProcess}
    />,
  );
  return { onNavigate, onOpenProcess };
};

describe("CompanyFlowPage", () => {
  beforeEach(() => {
    viewport.isMobile = true;
    auth.effectivePermissions = ALL;
  });

  it("mobile: liệt kê phân hệ theo dòng chảy, Kế toán mở trang quy trình chi tiết", () => {
    const { onOpenProcess, onNavigate } = renderPage();
    expect(screen.getByText("Quy trình toàn công ty")).toBeInTheDocument();
    const names = screen
      .getAllByRole("listitem")
      .map((li) => li.textContent ?? "");
    const at = (name: string) => names.findIndex((n) => n.includes(name));
    expect(at("Bán hàng")).toBeGreaterThanOrEqual(0);
    expect(at("Kế toán")).toBeGreaterThan(at("Bán hàng"));

    const accounting = screen.getByRole("link", { name: "Kế toán" });
    expect(accounting).toHaveAttribute("href", "/workflow?group=accounting");
    fireEvent.click(accounting);
    expect(onOpenProcess).toHaveBeenCalledWith("accounting");
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("mobile: phân hệ chưa có trang quy trình thì mở trang đầu tiên được phép", () => {
    const { onNavigate } = renderPage();
    const garage = screen.getByRole("link", { name: "Garage" });
    fireEvent.click(garage);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(garage.getAttribute("href")).toMatch(/^\//);
  });

  it("chỉ có quyền garage: không thấy Bán hàng, Kế toán hiện nhưng khóa", () => {
    auth.effectivePermissions = [
      { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
    ];
    renderPage();
    expect(screen.getByRole("link", { name: "Garage" })).toBeInTheDocument();
    expect(screen.queryByText("Bán hàng")).toBeNull();
    expect(
      screen.getByRole("img", {
        name: "Kế toán. Bạn chưa có quyền mở trang này",
      }),
    ).toBeInTheDocument();
  });

  it("không có quyền nào: báo chưa được cấp quyền", () => {
    auth.effectivePermissions = [];
    renderPage();
    expect(
      screen.getByText("Bạn chưa được cấp quyền vào phân hệ nào"),
    ).toBeInTheDocument();
  });

  it("desktop: vẽ sơ đồ canvas hòa vào trang", () => {
    viewport.isMobile = false;
    renderPage();
    expect(screen.getByTestId("company-flow-canvas")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Vừa khung" }),
    ).toBeInTheDocument();
    expect(
      document.querySelector('[data-v2-page-content="true"]')?.className,
    ).toContain("pb-0");
  });
});
