import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import "../../erpHome.locale";
import { GUIDE_FIXTURE } from "./ErpHomeGuideDrawer.fixture.data";
import { ErpHomeGuideDrawer } from "./ErpHomeGuideDrawer";

const pdf = vi.hoisted(() => ({ exportGuide: vi.fn() }));
vi.mock("@/v2/core/workflow", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useWorkflowPdf: () => ({
    busy: false,
    exportGuide: pdf.exportGuide,
    guideLayer: null,
  }),
}));

const setup = (props = {}) => {
  const handlers = {
    onClose: vi.fn(),
    onSelectCard: vi.fn(),
    onActivate: vi.fn(),
  };
  render(
    <ErpHomeGuideDrawer
      open
      guide={GUIDE_FIXTURE}
      action={{ href: "/purchasing", onActivate: handlers.onActivate }}
      onClose={handlers.onClose}
      onSelectCard={handlers.onSelectCard}
      {...props}
    />,
  );
  return handlers;
};

describe("ErpHomeGuideDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2ToastStore.setState({ toasts: [] });
    pdf.exportGuide.mockResolvedValue(undefined);
  });

  it("hiện đủ các mục; bấm bước sau thì chuyển thẻ", () => {
    const { onSelectCard } = setup();
    [
      "Dùng để làm gì",
      "Các bước thao tác",
      "Lưu ý",
      "Trang liên quan",
      "Luồng đi qua trang này",
    ].forEach((title) => expect(screen.getByText(title)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Chứng từ kho" }));
    expect(onSelectCard).toHaveBeenCalledWith("erp-inventory-vouchers");
  });

  it("thẻ không thuộc luồng nào thì ẩn trang liên quan và luồng", () => {
    setup({ guide: { ...GUIDE_FIXTURE, previous: [], next: [], flows: [] } });
    expect(screen.queryByText("Trang liên quan")).toBeNull();
    expect(screen.queryByText("Luồng đi qua trang này")).toBeNull();
  });

  it("bấm Mở trang thì mở trang của thẻ", () => {
    const { onActivate } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Mở trang" }));
    expect(onActivate).toHaveBeenCalled();
  });

  it("thẻ khóa: không mở được trang nhưng vẫn tải được PDF", async () => {
    setup({ action: { locked: true, lockedReason: "Chưa có quyền" } });
    expect(screen.getByRole("button", { name: "Mở trang" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Tải PDF" }));
    await waitFor(() => expect(pdf.exportGuide).toHaveBeenCalled());
    const [document, fileName] = pdf.exportGuide.mock.calls[0];
    expect(document.title).toBe("Đơn mua hàng");
    expect(fileName).toMatch(/^erp-workflow-purchasing-\d{8}$/);
  });

  it("xuất lỗi thì báo", async () => {
    pdf.exportGuide.mockRejectedValue(new Error("x"));
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Tải PDF" }));
    await waitFor(() =>
      expect(useV2ToastStore.getState().toasts).toMatchObject([
        { variant: "destructive" },
      ]),
    );
  });
});
