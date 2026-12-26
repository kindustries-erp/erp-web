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
    viewport.isMobile = true;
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
    const legacy = within(screen.getByTestId("process-legacy"));
    expect(legacy.getByText(/Dòng tiền/)).toBeInTheDocument();
    expect(legacy.queryByText("Nhật ký chung")).toBeNull();
  });

  it("bấm Nhật ký chung mở trang ở tab Chờ duyệt", () => {
    const { onNavigate } = renderPage();
    const step = screen.getByTestId("process-step-posting");
    const link = within(step).getByRole("link", { name: "Nhật ký chung" });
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

  it("thẻ Báo cáo B03 mở Báo cáo tài chính ở tab b03", () => {
    const { onNavigate } = renderPage();
    const step = screen.getByTestId("process-step-reports");
    fireEvent.click(
      within(step).getByRole("link", { name: "Lưu chuyển tiền tệ (B03)" }),
    );
    expect(onNavigate).toHaveBeenCalledWith(
      "financial-statements-finance",
      "b03",
    );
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
      within(item).getByRole("link", { name: "Mở Đề nghị mua hàng, dịch vụ" }),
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
      renderPage();
      expect(screen.getByText(/Chứng từ đi từ trái sang phải/)).toBeVisible();
      cleanup();
      renderPage({ group: "garage" });
      expect(screen.getByText(/Cột là phòng ban, hàng là bước/)).toBeVisible();
    });

    it("intent trên URL chọn sẵn câu: sơ đồ nhận luồng, khung dưới hiện các bước và mở được trang", () => {
      const { onNavigate } = renderPage({ intentId: "approve-pending" });
      expect(screen.getByTestId("process-canvas")).toHaveAttribute(
        "data-active-intent",
        "approve-pending",
      );
      const detail = screen.getByTestId("process-intent-detail");
      expect(within(detail).getByText("Có")).toBeInTheDocument();
      fireEvent.click(
        within(detail).getByRole("link", { name: "Mở Chờ duyệt" }),
      );
      expect(onNavigate).toHaveBeenCalledWith("approvals", undefined);
    });

    it("chọn câu ở ô chọn thì báo ra ngoài để ghi URL; câu chưa hỗ trợ vẫn hiện cách làm tạm", async () => {
      const onIntentChange = vi.fn();
      renderPage({ onIntentChange });
      expect(screen.queryByTestId("process-intent-detail")).toBeNull();
      fireEvent.click(screen.getByRole("combobox", { name: "Tôi muốn…" }));
      fireEvent.click(
        await screen.findByText("Trích trước doanh thu, chi phí"),
      );
      expect(onIntentChange).toHaveBeenCalledWith("accrual");
      const detail = screen.getByTestId("process-intent-detail");
      expect(within(detail).getByText("Chưa hỗ trợ")).toBeInTheDocument();
      expect(
        within(detail).getByText("Phần chưa làm được"),
      ).toBeInTheDocument();
    });
  });
});
