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

  it("mobile: mỗi phòng ban và đơn vị con là một nhóm, kế toán và ban giám đốc là phòng ban", () => {
    const { onOpenProcess, onNavigate } = renderPage();
    expect(screen.getByText("Quy trình toàn công ty")).toBeInTheDocument();
    const groups = screen.getAllByRole("region").map((el) => el.ariaLabel);
    expect(groups).toEqual([
      "Kinh doanh",
      "Mua hàng",
      "Kho",
      "Sản xuất, lắp ráp",
      "Hành chính nhân sự",
      "Kế toán",
      "Ban giám đốc",
      "Garage · CN Phổ Quang",
      "VinFast · CN Đào Trí",
      "CN Lê Văn Lương",
    ]);

    const accounting = screen.getByRole("link", { name: "Kế toán công ty" });
    expect(accounting).toHaveAttribute("href", "/workflow?group=accounting");
    fireEvent.click(accounting);
    expect(onOpenProcess).toHaveBeenCalledWith("accounting");
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("mobile: sổ của đơn vị con mở quy trình con, thẻ phân hệ mở trang", () => {
    const { onNavigate, onOpenProcess } = renderPage();
    const garage = screen.getByRole("link", { name: "Hạch toán Garage" });
    expect(garage).toHaveAttribute("href", "/workflow?group=garage");
    fireEvent.click(garage);
    expect(onOpenProcess).toHaveBeenCalledWith("garage");
    fireEvent.click(
      screen.getByRole("link", { name: "Hạch toán Lê Văn Lương" }),
    );
    expect(onOpenProcess).toHaveBeenLastCalledWith("lvl");

    // Sơ đồ công ty giữ mỗi trang một thẻ.
    fireEvent.click(screen.getByRole("link", { name: "Hoạt động garage" }));
    expect(onNavigate).toHaveBeenLastCalledWith("cases-garage");

    // Bấm tên nhóm mở quy trình chi tiết của phòng ban hoặc đơn vị; Ban giám đốc mở hộp duyệt.
    const open = (name: string) =>
      screen.getByRole("link", { name: `Xem quy trình ${name}` });
    expect(open("Kế toán")).toHaveAttribute(
      "href",
      "/workflow?group=accounting",
    );
    fireEvent.click(open("Mua hàng"));
    expect(onOpenProcess).toHaveBeenLastCalledWith("purchasing");
    fireEvent.click(open("Garage · CN Phổ Quang"));
    expect(onOpenProcess).toHaveBeenLastCalledWith("garage");
    fireEvent.click(screen.getByRole("link", { name: "Mở trang Chờ duyệt" }));
    expect(onNavigate).toHaveBeenLastCalledWith("approvals");
  });

  it("chỉ có quyền garage: không thấy phòng ban công ty, kế toán công ty hiện nhưng khóa", () => {
    auth.effectivePermissions = [
      { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
    ];
    renderPage();
    expect(
      screen.getByRole("region", { name: "Garage · CN Phổ Quang" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Kinh doanh" })).toBeNull();
    expect(
      screen.getByRole("img", {
        name: "Kế toán công ty. Bạn chưa có quyền mở trang này",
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
