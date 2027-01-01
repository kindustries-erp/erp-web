import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  garageReconWebApi,
  reconciliationGarageApi,
} from "../../api/reconciliationGarageApi";
import { ReconciliationGarageDrawer } from "./ReconciliationGarageDrawer";

vi.mock("../../api/reconciliationGarageApi", () => ({
  garageReconWebApi: { list: vi.fn() },
  reconciliationGarageApi: { history: vi.fn() },
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));
const list = vi.mocked(garageReconWebApi.list);
const history = vi.mocked(reconciliationGarageApi.history);

const setup = (open: boolean) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ReconciliationGarageDrawer open={open} onClose={vi.fn()} />
    </QueryClientProvider>,
  );

describe("ReconciliationGarageDrawer", () => {
  beforeEach(() => {
    list.mockReset().mockResolvedValue([]);
    history.mockReset().mockResolvedValue({
      items: [],
      pagination: { page: 1, totalPages: 0, total: 0 },
    });
  });

  it("đang đóng thì không gọi máy chủ", () => {
    setup(false);
    expect(list).not.toHaveBeenCalled();
    expect(history).not.toHaveBeenCalled();
  });

  it("có chọn kỳ, đang điền dở, lịch sử; không còn tải hay nạp file", async () => {
    setup(true);
    for (const title of ["Chọn kỳ", "Đang điền dở", "Lịch sử ghi"]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
    expect(
      (await screen.findAllByText("Chưa có lần đối soát nào")).length,
    ).toBeGreaterThan(0);
    expect(document.querySelector('input[type="file"]')).toBeNull();
    expect(screen.queryByText(/Tải file Excel/)).toBeNull();
  });

  it("bấm Tháng này mở trang đối soát ở tab mới", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    setup(true);
    fireEvent.click(screen.getByRole("button", { name: /Tháng này/ }));
    expect(open.mock.calls[0][0]).toMatch(
      /^\/garage-reconciliation\?from=\d{4}-\d{2}-01&to=/,
    );
    open.mockRestore();
  });
});
