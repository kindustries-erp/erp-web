import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { caseSyncApi } from "../api/caseSyncApi";
import type { CaseSyncState } from "../domain/caseQuery.type";
import { casesKeys } from "../api/queries/casesKeys";
import { recentMonthsRange } from "./GarageCaseSyncDrawer.helper";
import { GarageCaseSyncDrawer } from "./GarageCaseSyncDrawer";

vi.mock("../api/caseSyncApi", () => ({
  caseSyncApi: { startAll: vi.fn(), status: vi.fn() },
}));

const state = (patch: Partial<CaseSyncState> = {}): CaseSyncState => ({
  status: "idle",
  scope: null,
  startedAt: null,
  finishedAt: null,
  totalBranches: 0,
  completedBranches: 0,
  currentBranch: null,
  totalChunks: 0,
  completedChunks: 0,
  currentChunk: null,
  failedChunks: [],
  accounts: [],
  results: [],
  message: null,
  branches: [],
  ...patch,
});

const START = /^(Bắt đầu đồng bộ|Start sync)$/;

const renderDrawer = (accountKeys?: string[]) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  render(
    <QueryClientProvider client={client}>
      <GarageCaseSyncDrawer onClose={vi.fn()} accountKeys={accountKeys} />
    </QueryClientProvider>,
  );
  return { invalidate };
};

describe("GarageCaseSyncDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2ToastStore.setState({ toasts: [] });
    vi.mocked(caseSyncApi.status).mockResolvedValue(state());
  });

  it("báo KGara đã ngừng, phần sửa trên ERP được giữ, nút đồng bộ vẫn dùng được", async () => {
    renderDrawer();
    await waitFor(() => expect(caseSyncApi.status).toHaveBeenCalled());
    expect(
      screen.getByText(/KGara đã ngừng hoạt động|KGara has been shut down/),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: START })).toBeEnabled();
  });

  it("bắt đầu đồng bộ sổ báo giá với 6 tháng gần nhất và khóa nút khi đang chạy", async () => {
    vi.mocked(caseSyncApi.startAll).mockResolvedValue(
      state({ status: "running", totalChunks: 6 }),
    );
    renderDrawer();
    await waitFor(() => expect(caseSyncApi.status).toHaveBeenCalled());

    fireEvent.click(screen.getByRole("button", { name: START }));

    await waitFor(() =>
      expect(caseSyncApi.startAll).toHaveBeenCalledWith({
        scope: "cases",
        ...recentMonthsRange(),
        forceDetails: false,
      }),
    );
    expect(
      await screen.findByRole("button", { name: /Đang xử lý|Working/ }),
    ).toBeDisabled();
  });

  it("lượt đang chạy xong thì tải lại dữ liệu phiếu và báo một lần", async () => {
    vi.mocked(caseSyncApi.status)
      .mockResolvedValueOnce(state({ status: "running" }))
      .mockResolvedValue(state({ status: "completed", message: "Xong" }));
    const { invalidate } = renderDrawer();

    await waitFor(
      () => expect(useV2ToastStore.getState().toasts).toHaveLength(1),
      { timeout: 6000 },
    );
    expect(useV2ToastStore.getState().toasts[0].title).toBe("Xong");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: casesKeys.all });
  }, 10_000);

  it("đang có lượt khác thì báo lỗi của API và đọc lại trạng thái", async () => {
    vi.mocked(caseSyncApi.startAll).mockRejectedValue({
      isAxiosError: true,
      response: { status: 409, data: { message: "Đang có lượt đồng bộ" } },
    });
    renderDrawer();
    await waitFor(() => expect(caseSyncApi.status).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole("button", { name: START }));

    await waitFor(() => expect(caseSyncApi.status).toHaveBeenCalledTimes(2));
    expect(useV2ToastStore.getState().toasts[0]?.title).toContain(
      "Đang có lượt đồng bộ",
    );
  });

  it("Phiếu dịch vụ OJ: tiêu đề, cảnh báo riêng và chỉ gửi accountKeys của TK2", async () => {
    vi.mocked(caseSyncApi.startAll).mockResolvedValue(
      state({ status: "running" }),
    );
    renderDrawer(["OJ"]);
    await waitFor(() => expect(caseSyncApi.status).toHaveBeenCalled());
    expect(
      screen.getAllByText(/Đồng bộ phiếu OJ từ KGara|Sync OJ orders from KGara/)
        .length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByText(/KGara đã ngừng hoạt động|KGara has been shut down/),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: START }));
    await waitFor(() =>
      expect(caseSyncApi.startAll).toHaveBeenCalledWith({
        scope: "cases",
        ...recentMonthsRange(),
        forceDetails: false,
        accountKeys: ["OJ"],
      }),
    );
  });
});
