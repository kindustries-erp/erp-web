import {
  fireEvent,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { HomeMenuSection } from "../home.type";
import { SectionProcessPage } from "./SectionProcessPage";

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

/** Menu thật, đổi một trang thành chỉ dành cho admin. */
const lockFirst = (id: string) => {
  const lock = (items: HomeMenuSection["items"]): HomeMenuSection["items"] =>
    items.map((item) => ({
      ...item,
      adminOnly: item.adminOnly || item.id === id,
      children: item.children && lock(item.children),
    }));
  return (V2_SHELL_SECTIONS as HomeMenuSection[]).map((sec) => ({
    ...sec,
    items: lock(sec.items),
  }));
};

const renderPage = (
  over: Partial<React.ComponentProps<typeof SectionProcessPage>> = {},
) => {
  const onNavigate = vi.fn();
  const onGoHome = vi.fn();
  render(
    <SectionProcessPage
      group="garage"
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
    viewport.isMobile = true;
  });

  it("hiện tên phân hệ, 6 bước, Thiết lập và Bản cũ", () => {
    renderPage();
    expect(screen.getByText(/· Quy trình$/)).toBeInTheDocument();
    expect(screen.getAllByTestId(/^process-step-/)).toHaveLength(6);
    expect(
      within(screen.getByTestId("process-setup")).getAllByRole("link").length,
    ).toBeGreaterThan(0);
    expect(screen.getByTestId("process-legacy")).toBeInTheDocument();
  });

  it("bấm thẻ mở trang kèm đúng tab", () => {
    const { onNavigate } = renderPage();
    const step = screen.getByTestId("process-step-supply");
    const link = within(step).getAllByRole("link")[0];
    expect(link).toHaveAttribute("href", "/garage-procurement?tab=requests");
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledWith("garage-procurement", "requests");
  });

  it("trang adminOnly khóa với người thường", () => {
    renderPage({ sections: lockFirst("garage-procurement") });
    const step = screen.getByTestId("process-step-supply");
    expect(within(step).queryByRole("link", { name: /Đề nghị/ })).toBeNull();
  });

  it("intent trên URL tự bung câu và mở được trang đích kèm tab", () => {
    const { onNavigate } = renderPage({ intentId: "payment-request" });
    const item = screen.getByTestId("home-intent-payment-request");
    fireEvent.click(
      within(item).getByRole("link", { name: "Mở Đề nghị mua hàng, dịch vụ" }),
    );
    expect(onNavigate).toHaveBeenCalledWith("garage-procurement", "requests");
  });

  it("ô tìm lọc câu không dấu", async () => {
    renderPage();
    fireEvent.change(screen.getByPlaceholderText("Tìm việc muốn làm…"), {
      target: { value: "ton kho" },
    });
    await waitFor(() =>
      expect(screen.getAllByTestId(/^home-intent-/)).toHaveLength(1),
    );
    expect(
      screen.getByTestId("home-intent-garage-check-stock"),
    ).toBeInTheDocument();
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

  describe("desktop", () => {
    beforeEach(() => {
      viewport.isMobile = false;
    });

    it("vẽ sơ đồ thay cho danh sách, có nút về sơ đồ toàn công ty", () => {
      const onOpenCompany = vi.fn();
      renderPage({ onOpenCompany });
      expect(screen.getByTestId("process-canvas")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Vừa khung" }),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("process-step-posting")).toBeNull();
      fireEvent.click(
        screen.getByRole("button", { name: "Sơ đồ toàn công ty" }),
      );
      expect(onOpenCompany).toHaveBeenCalled();
    });

    it("mô tả theo bố cục: phân hệ chia phòng ban đọc từ trên xuống, còn lại trái sang phải", () => {
      renderPage({ group: "sales" });
      expect(screen.getByText(/Chứng từ đi từ trái sang phải/)).toBeVisible();
      cleanup();
      renderPage();
      expect(screen.getByText(/Cột là phòng ban, hàng là bước/)).toBeVisible();
    });

    it("intent trên URL chọn sẵn câu: sơ đồ nhận luồng, khung dưới hiện các bước và mở được trang", () => {
      const { onNavigate } = renderPage({ intentId: "garage-receive-car" });
      expect(screen.getByTestId("process-canvas")).toHaveAttribute(
        "data-active-intent",
        "garage-receive-car",
      );
      const detail = screen.getByTestId("process-intent-detail");
      expect(within(detail).getByText("Có")).toBeInTheDocument();
      fireEvent.click(within(detail).getAllByRole("link")[0]);
      expect(onNavigate).toHaveBeenCalledWith("cases-garage", undefined);
    });

    it("chọn câu ở ô chọn thì báo ra ngoài để ghi URL", async () => {
      const onIntentChange = vi.fn();
      renderPage({ onIntentChange });
      expect(screen.queryByTestId("process-intent-detail")).toBeNull();
      fireEvent.click(screen.getByRole("combobox", { name: "Tôi muốn…" }));
      fireEvent.click(
        await screen.findByText("Xem tồn kho phụ tùng của xưởng"),
      );
      expect(onIntentChange).toHaveBeenCalledWith("garage-check-stock");
      expect(screen.getByTestId("process-intent-detail")).toBeInTheDocument();
    });
  });
});
