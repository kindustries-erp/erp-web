import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { SectionProcessPage } from "./SectionProcessPage";

const viewport = vi.hoisted(() => ({ isMobile: false }));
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
  actions: Object.values(V2ErpAction) as string[],
}));

const renderGuide = async (
  over: Partial<React.ComponentProps<typeof SectionProcessPage>> = {},
) => {
  const spies = {
    onNavigate: vi.fn(),
    onIntentChange: vi.fn(),
    onPositionChange: vi.fn(),
  };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SectionProcessPage
        group="accounting"
        sections={V2_SHELL_SECTIONS}
        isAdmin={false}
        isImpersonating={false}
        onGoHome={vi.fn()}
        {...spies}
        {...over}
      />
    </QueryClientProvider>,
  );
  await screen.findByTestId("process-guide", undefined, { timeout: 15_000 });
  return spies;
};

describe("trang Kế toán có lưu đồ", () => {
  beforeEach(() => {
    auth.effectivePermissions = ALL;
    viewport.isMobile = false;
  });

  it("mở ở lưu đồ đầu tiên, có 4 tab, thay sơ đồ cũ", async () => {
    const { onPositionChange } = await renderGuide();
    expect(screen.queryByTestId("process-canvas")).toBeNull();
    expect(screen.getByTestId("process-guide-board")).toBeInTheDocument();
    for (const name of [
      "Bán ra và thu tiền",
      "Mua vào và chi tiền",
      "Sao kê và sổ quỹ",
    ])
      expect(screen.getByText(name)).toBeInTheDocument();
    fireEvent.click(screen.getByText("Hạch toán và báo cáo"));
    expect(onPositionChange).toHaveBeenCalledWith({
      flowId: "posting",
      stepId: null,
    });
  });

  it("thao tác mang tên nút thật, nút mở trang kèm đúng tab", async () => {
    const { onNavigate } = await renderGuide();
    const card = within(screen.getByTestId("process-guide-step-get"));
    expect(card.getByText("Bấm “Đồng bộ”")).toBeInTheDocument();
    fireEvent.click(card.getByRole("button", { name: "Mở Hóa đơn" }));
    expect(onNavigate).toHaveBeenCalledWith("erp-invoices", "out");
  });

  it("bấm ô trên sơ đồ mở ảnh lớn của bước và ghi vị trí lên URL", async () => {
    const { onPositionChange } = await renderGuide();
    const board = within(screen.getByTestId("process-guide-board"));
    fireEvent.click(board.getByRole("button", { name: /^Bước 5/ }));
    expect(screen.getByTestId("process-guide-viewer")).toBeInTheDocument();
    expect(onPositionChange).toHaveBeenCalledWith({
      flowId: "sales",
      stepId: "netoff",
    });
  });

  it("câu Tôi muốn mở đúng lưu đồ và bước; câu chưa có bước thì hiện cách làm tạm", async () => {
    await renderGuide({ intentId: "post-journal" });
    expect(screen.getByTestId("process-guide")).toHaveAttribute(
      "data-flow",
      "posting",
    );
    const board = within(screen.getByTestId("process-guide-board"));
    expect(board.getByRole("button", { name: /^Bước 1/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.queryByTestId("process-intent-detail")).toBeNull();
  });

  it("câu chưa hỗ trợ vẫn hiện cách làm tạm", async () => {
    await renderGuide({ intentId: "accrual" });
    expect(
      within(screen.getByTestId("process-intent-detail")).getByText(
        "Phần chưa làm được",
      ),
    ).toBeInTheDocument();
  });

  it("thiếu quyền duyệt thì bước Duyệt khóa nút, vẫn đọc được; bước khác mở bình thường", async () => {
    // Bỏ cả "*" (mọi tài nguyên, mọi hành động), nếu không thì người này vẫn duyệt được
    const blocked: string[] = [V2ErpAction.APPROVE, "*"];
    auth.effectivePermissions = ALL.filter((p) => p.collection !== "*").map(
      (p) => ({ ...p, actions: p.actions.filter((a) => !blocked.includes(a)) }),
    );
    await renderGuide({ flowId: "posting" });
    const approve = within(screen.getByTestId("process-guide-step-approve"));
    expect(approve.getByRole("button", { name: /^Mở/ })).toBeDisabled();
    expect(approve.getByText("Bấm “Duyệt”")).toBeInTheDocument();
    const check = within(screen.getByTestId("process-guide-step-check"));
    expect(check.getByRole("button", { name: /^Mở/ })).toBeEnabled();
  });

  it("trang không có trong lưu đồ vẫn còn lối vào", async () => {
    await renderGuide();
    expect(
      within(screen.getByTestId("process-others")).getByRole("link", {
        name: /Chờ duyệt/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("process-setup")).toBeInTheDocument();
    expect(screen.getByTestId("process-legacy")).toBeInTheDocument();
  });

  it("điện thoại bỏ sơ đồ, giữ thẻ từng bước", async () => {
    viewport.isMobile = true;
    await renderGuide();
    expect(screen.queryByTestId("process-guide-board")).toBeNull();
    expect(screen.getAllByTestId(/^process-guide-step-/)).toHaveLength(5);
  });
});
