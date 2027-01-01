import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { garageReconWorkbookApi as api } from "../../api/garageReconWorkbookApi";
import type { GarageReconWorkbookSource } from "../../domain/garageReconWorkbook.rule";
import { GarageReconWorkbookButton } from "./GarageReconWorkbookButton";

vi.mock("../../api/garageReconWorkbookApi", () => ({
  garageReconWorkbookApi: { create: vi.fn() },
}));
const create = vi.mocked(api.create);
const open = vi.fn();

const source = (rows: number): GarageReconWorkbookSource => ({
  key: "cash",
  label: "Thu chi",
  columns: [{ key: "a", header: "Mã", width: 100, format: "text" }],
  rows: Array.from({ length: rows }, (_, i) => ({
    id: `${i}`,
    cells: { a: `PT-${i}` },
  })),
});
const setup = (rows = 2) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageReconWorkbookButton
        title="Đối soát garage"
        activeKey="cash"
        getSheets={() => [source(rows)]}
        k={(key) => key}
      />
    </QueryClientProvider>,
  );
const ask = () =>
  fireEvent.click(screen.getByRole("button", { name: "page.workbook" }));
const confirm = () =>
  fireEvent.click(screen.getByRole("button", { name: "page.workbookConfirm" }));
const toasts = () =>
  JSON.stringify(useV2ToastStore.getState().toasts.map((t) => t.title));

describe("GarageReconWorkbookButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2ToastStore.setState({ toasts: [] });
    useAuthStore.setState({ impersonation: null });
    vi.stubGlobal("open", open.mockReturnValue({}));
    create.mockResolvedValue({ id: "s-1" });
  });

  it("hỏi trước, đồng ý mới tạo rồi mở bảng tính ở tab mới", async () => {
    setup();
    ask();
    expect(create).not.toHaveBeenCalled();
    confirm();
    await waitFor(() =>
      expect(open).toHaveBeenCalledWith(
        "/spreadsheet-personal?id=s-1",
        "_blank",
      ),
    );
    const payload = create.mock.calls[0][0];
    expect(payload.title).toMatch(/^Đối soát garage \(/);
    expect(payload.activeSheetId).toBe(payload.sheets[0].id);
    expect(payload.sheets[0].cells.A3.raw).toBe("PT-1");
  });

  it("sheet quá dài: báo, không tạo bảng thiếu dòng", () => {
    setup(10_000);
    ask();
    confirm();
    expect(create).not.toHaveBeenCalled();
    expect(toasts()).toContain("page.workbookTooLong");
  });

  it("trình duyệt chặn tab mới thì chỉ chỗ mở lại", async () => {
    open.mockReturnValue(null);
    setup();
    ask();
    confirm();
    await waitFor(() => expect(toasts()).toContain("page.workbookBlocked"));
  });

  it("đang đăng nhập hộ thì không có nút", () => {
    useAuthStore.setState({
      impersonation: { active: true, actor: { id: "1", email: "a@b.c" } },
    });
    setup();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
