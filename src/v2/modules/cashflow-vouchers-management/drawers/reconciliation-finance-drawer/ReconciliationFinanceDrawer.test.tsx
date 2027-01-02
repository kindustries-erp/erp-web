import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { financeReconWebApi } from "../../api/financeReconWebApi";
import { reconciliationFinanceApi } from "../../api/reconciliationFinanceApi";
import { ReconciliationFinanceDrawer } from "./ReconciliationFinanceDrawer";

vi.mock("../../api/financeReconWebApi", () => ({
  financeReconWebApi: { list: vi.fn() },
}));
vi.mock("../../api/reconciliationFinanceApi", async (load) => ({
  ...(await load<object>()),
  reconciliationFinanceApi: { history: vi.fn() },
}));
const list = vi.mocked(financeReconWebApi.list);
const history = vi.mocked(reconciliationFinanceApi.history);

const setup = (open = true) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ReconciliationFinanceDrawer
        open={open}
        sourceType="CASH"
        canUpdate
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );

describe("ReconciliationFinanceDrawer", () => {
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

  it("có ba phần, không còn tải hay nạp file", async () => {
    setup();
    for (const title of ["Chọn kỳ", "Đang điền dở", "Lịch sử ghi"]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
    expect(
      (await screen.findAllByText("Chưa có lần đối soát nào")).length,
    ).toBeGreaterThan(0);
    expect(document.querySelector('input[type="file"]')).toBeNull();
  });

  it("chọn kỳ mở đúng nguồn; làm tiếp mở đúng phiên của nguồn khác", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    list.mockResolvedValue([
      {
        id: "a",
        sourceType: "BANK",
        dateFrom: "2026-08-01",
        dateTo: "2026-08-31",
        filled: 2,
        savedAt: "2026-08-31T02:00:00Z",
      },
    ]);
    setup();
    fireEvent.click(screen.getByRole("button", { name: /Tháng này/ }));
    expect(open.mock.calls[0][0]).toMatch(
      /^\/finance-reconciliation\?source=CASH&from=/,
    );
    fireEvent.click(await screen.findByRole("button", { name: /Làm tiếp/ }));
    expect(open.mock.calls[1][0]).toBe(
      "/finance-reconciliation?source=BANK&from=2026-08-01&to=2026-08-31",
    );
    open.mockRestore();
  });
});
