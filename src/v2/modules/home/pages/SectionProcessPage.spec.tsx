import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { SectionProcessPage } from "./SectionProcessPage";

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

const renderPage = (
  over: Partial<React.ComponentProps<typeof SectionProcessPage>> = {},
) => {
  const onNavigate = vi.fn();
  const onGoHome = vi.fn();
  render(
    <SectionProcessPage
      group="accounting"
      sections={V2_SHELL_SECTIONS}
      isAdmin={false}
      isImpersonating={false}
      onNavigate={onNavigate}
      onGoHome={onGoHome}
      {...over}
    />,
  );
  return { onNavigate, onGoHome };
};

describe("SectionProcessPage", () => {
  beforeEach(() => {
    auth.effectivePermissions = ALL;
  });

  it("hiện tên phân hệ, 6 bước, Thiết lập và Bản cũ", () => {
    renderPage();
    expect(screen.getByText("Kế toán · Quy trình")).toBeInTheDocument();
    expect(screen.getAllByTestId(/^process-step-/)).toHaveLength(6);
    expect(
      within(screen.getByTestId("process-step-closing")).getByText(
        "Chưa hỗ trợ",
      ),
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId("process-setup")).getByRole("link", {
        name: "Hệ thống tài khoản",
      }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId("process-legacy")).getByText("Nhật ký chung"),
    ).toBeInTheDocument();
  });

  it("bấm Nhật ký chung (v2) mở trang ở tab Chờ duyệt", () => {
    const { onNavigate } = renderPage();
    const step = screen.getByTestId("process-step-posting");
    const link = within(step).getByRole("link", { name: "Nhật ký chung (v2)" });
    expect(link).toHaveAttribute(
      "href",
      "/journal-entries-finance?tab=pending",
    );
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledWith(
      "journal-entries-finance",
      "pending",
    );
  });

  it("thẻ B03 mở Sao kê & sổ quỹ ở tab b03", () => {
    const { onNavigate } = renderPage();
    const step = screen.getByTestId("process-step-reports");
    fireEvent.click(
      within(step).getByRole("link", { name: "Sao kê & sổ quỹ" }),
    );
    expect(onNavigate).toHaveBeenCalledWith("cashflow-management", "b03");
  });

  it("trang adminOnly khóa với người thường", () => {
    renderPage();
    const step = screen.getByTestId("process-step-posting");
    expect(
      within(step).queryByRole("link", { name: "Chi phí vận hành" }),
    ).toBeNull();
  });

  it("intent trên URL tự bung câu và mở được trang đích kèm tab", () => {
    const { onNavigate } = renderPage({ intentId: "payment-request" });
    const item = screen.getByTestId("home-intent-payment-request");
    fireEvent.click(
      within(item).getByRole("link", { name: "Mở Mua hàng Garage" }),
    );
    expect(onNavigate).toHaveBeenCalledWith("garage-procurement", "requests");
  });

  it("ô tìm lọc câu không dấu", async () => {
    renderPage();
    fireEvent.change(screen.getByPlaceholderText("Tìm việc muốn làm…"), {
      target: { value: "trich truoc" },
    });
    await waitFor(() =>
      expect(screen.getAllByTestId(/^home-intent-/)).toHaveLength(1),
    );
    expect(screen.getByTestId("home-intent-accrual")).toBeInTheDocument();
  });

  it("group lạ: báo chưa có trang quy trình và về Trang chủ", () => {
    const { onGoHome } = renderPage({ group: "khong-co" });
    fireEvent.click(screen.getByRole("button", { name: "Về Trang chủ" }));
    expect(onGoHome).toHaveBeenCalled();
  });

  it("người không có quyền trang nào trong nhóm thấy 403", () => {
    auth.effectivePermissions = [];
    renderPage();
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
  });
});
