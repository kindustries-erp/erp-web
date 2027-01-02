import * as React from "react";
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
  // Vị trí đang xem do URL giữ: trang thật ghi URL rồi truyền lại
  const Host = () => {
    const [position, setPosition] = React.useState<object>({});
    return (
      <SectionProcessPage
        group="accounting"
        sections={V2_SHELL_SECTIONS}
        isAdmin={false}
        isImpersonating={false}
        onGoHome={vi.fn()}
        {...spies}
        {...over}
        {...position}
        onPositionChange={(next) => {
          spies.onPositionChange(next);
          setPosition(next);
        }}
      />
    );
  };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Host />
    </QueryClientProvider>,
  );
  await screen.findByTestId("process-guide", undefined, { timeout: 15_000 });
  return spies;
};

const openStep = (no: number) => {
  fireEvent.click(
    within(screen.getByTestId("process-guide-board")).getByRole("button", {
      name: new RegExp(`^Bước ${no}`),
    }),
  );
  return within(screen.getByRole("dialog"));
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

  it("trang chỉ có tab và lưu đồ; hướng dẫn, ví dụ nằm trong bước", async () => {
    await renderGuide();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByText("Ví dụ (số liệu mẫu)")).toBeNull();
    expect(screen.queryByText("Trường hợp hay gặp")).toBeNull();
    expect(screen.queryByText("Bấm “Đồng bộ”")).toBeNull();
    const dialog = openStep(5);
    expect(dialog.getByText("Ví dụ (số liệu mẫu)")).toBeInTheDocument();
    expect(dialog.getByText("Trường hợp hay gặp")).toBeInTheDocument();
  });

  it("thao tác mang tên nút thật, nút mở trang kèm đúng tab", async () => {
    const { onNavigate } = await renderGuide();
    const dialog = openStep(1);
    expect(dialog.getByText("Bấm “Đồng bộ”")).toBeInTheDocument();
    fireEvent.click(dialog.getByRole("button", { name: "Mở Hóa đơn" }));
    expect(onNavigate).toHaveBeenCalledWith("erp-invoices", "out");
  });

  it("bấm ô ghi bước lên URL, đóng khung thì bỏ bước", async () => {
    const { onPositionChange } = await renderGuide();
    openStep(5);
    expect(onPositionChange).toHaveBeenLastCalledWith({
      flowId: "sales",
      stepId: "netoff",
    });
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onPositionChange).toHaveBeenLastCalledWith({
      flowId: "sales",
      stepId: null,
    });
    expect(screen.queryByTestId("process-guide-viewer")).toBeNull();
  });

  it("câu Tôi muốn từ Ctrl+K mở thẳng bước đó", async () => {
    await renderGuide({ intentId: "post-journal" });
    expect(screen.getByTestId("process-guide")).toHaveAttribute(
      "data-flow",
      "posting",
    );
    expect(screen.getByText("Bước 1: Tạo bút toán")).toBeInTheDocument();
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
    const approve = openStep(5);
    expect(approve.getByRole("button", { name: /^Mở/ })).toBeDisabled();
    expect(approve.getByText("Bấm “Duyệt”")).toBeInTheDocument();
    fireEvent.click(
      approve.getByRole("button", { name: "Bước 3: Kiểm tra bút toán" }),
    );
    expect(
      screen.getByRole("heading", { name: "Bước 3: Kiểm tra bút toán" }),
    ).toBeInTheDocument();
    expect(approve.getByRole("button", { name: /^Mở/ })).toBeEnabled();
  });

  it("điện thoại thay sơ đồ bằng danh sách bước", async () => {
    viewport.isMobile = true;
    await renderGuide();
    expect(screen.queryByTestId("process-guide-board")).toBeNull();
    const list = within(screen.getByTestId("process-guide-list"));
    fireEvent.click(list.getByRole("button", { name: /^Bước 5/ }));
    expect(screen.getByTestId("process-guide-viewer")).toBeInTheDocument();
  });
});
