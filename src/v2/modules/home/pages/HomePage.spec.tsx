import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { HomePage } from "./HomePage";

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

const onOpenProcess = vi.fn();
const renderPage = (isAdmin = false, withProcess = false) => {
  const onNavigate = vi.fn();
  render(
    <HomePage
      sections={V2_SHELL_SECTIONS}
      isAdmin={isAdmin}
      isImpersonating={false}
      onNavigate={onNavigate}
      onOpenProcess={withProcess ? onOpenProcess : undefined}
    />,
  );
  return onNavigate;
};

describe("HomePage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    viewport.isMobile = true;
    auth.effectivePermissions = [
      { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
    ];
  });

  it("mobile: bấm trang được phép thì điều hướng, trang khác bị khóa", () => {
    const onNavigate = renderPage();
    const link = screen.getByRole("link", { name: "Hoạt động garage" });
    expect(link).toHaveAttribute("href", "/cases-garage");
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledWith("cases-garage");
    expect(
      screen.getByRole("img", {
        name: "BOM. Bạn chưa có quyền mở trang này",
      }),
    ).toBeInTheDocument();
  });

  it("mobile: tìm không dấu, không có kết quả thì báo trống", async () => {
    renderPage();
    const input = screen.getByRole("textbox", { name: "Tìm trang" });
    fireEvent.change(input, { target: { value: "thanh pham" } });
    await waitFor(() =>
      expect(screen.queryByText("Hoạt động garage")).toBeNull(),
    );
    expect(screen.getByText("Thành phẩm")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "zzzz" } });
    expect(
      await screen.findByText("Không tìm thấy trang nào"),
    ).toBeInTheDocument();
  });

  it("mobile: thẻ bị khóa vẫn xem được hướng dẫn", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Xem hướng dẫn BOM" }));
    expect(screen.getByText("Các bước thao tác")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mở trang" })).toBeDisabled();
  });

  it("desktop: hiện sơ đồ phân hệ, bấm phân hệ lọc thành quy trình từng bước, mọi người có quyền thấy bản v2", () => {
    viewport.isMobile = false;
    const onNavigate = renderPage(true);

    expect(
      screen.getByText("Bản đồ phân hệ & liên kết nghiệp vụ"),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText("Hoạt động garage").length,
    ).toBeGreaterThanOrEqual(1);

    // Bấm vào nút phân hệ trên sơ đồ để xem quy trình từng bước
    fireEvent.click(screen.getByTestId("ecosystem-node-sec-garage"));
    expect(screen.getByText("Bước 1")).toBeInTheDocument();

    // Bấm trực tiếp thẻ có quyền để mở trang
    const link = screen.getByRole("link", { name: "Hoạt động garage" });
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledWith("cases-garage");
  });

  it("desktop: bấm Sơ đồ Canvas mở WorkflowCanvas hòa vào trang, bấm Dạng bản đồ quay lại Hub", () => {
    viewport.isMobile = false;
    renderPage(true);

    fireEvent.click(screen.getByRole("button", { name: "Sơ đồ Canvas" }));
    expect(
      screen.getByRole("button", { name: "Vừa khung" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Dạng bản đồ" }),
    ).toBeInTheDocument();
    const layoutContent = document.querySelector(
      '[data-v2-page-content="true"]',
    );
    expect(layoutContent?.className).toContain("pb-0");

    fireEvent.click(screen.getByRole("button", { name: "Dạng bản đồ" }));
    expect(
      screen.getByText("Bản đồ phân hệ & liên kết nghiệp vụ"),
    ).toBeInTheDocument();
  });

  it("desktop: phân hệ có trang quy trình thì bấm trên bản đồ mở trang đó, còn lại lọc tại chỗ", () => {
    viewport.isMobile = false;
    onOpenProcess.mockClear();
    renderPage(false, true);
    fireEvent.click(screen.getByTestId("ecosystem-node-sec-accounting"));
    expect(onOpenProcess).toHaveBeenCalledWith("accounting");
    expect(screen.queryByText("Bước 1")).toBeNull();

    fireEvent.click(screen.getByTestId("ecosystem-node-sec-garage"));
    expect(onOpenProcess).toHaveBeenLastCalledWith("garage");
    expect(screen.queryByText("Bước 1")).toBeNull();

    fireEvent.click(screen.getByTestId("ecosystem-node-sec-sales"));
    expect(onOpenProcess).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Bước 1")).toBeInTheDocument();
  });
});
