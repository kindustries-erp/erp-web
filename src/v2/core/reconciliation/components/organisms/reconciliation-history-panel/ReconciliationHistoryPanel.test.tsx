import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  renderHook,
  screen,
  render,
  waitFor,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type {
  ReconciliationBatch,
  ReconciliationHistoryPort,
} from "../../../domain/types/reconciliation.types";
import { useReconciliationFeedback } from "../../../hooks/useReconciliationFeedback";
import { useReconciliationHistory } from "../../../hooks/useReconciliationHistory";
import { ReconciliationHistoryPanel } from "./ReconciliationHistoryPanel";

const batch = { id: "b1", kind: "UPLOAD", status: "APPLIED" };
const port = (): ReconciliationHistoryPort => ({
  queryKey: ["h"],
  history: vi.fn(async () => ({
    items: [],
    pagination: { page: 1, totalPages: 1, total: 0 },
  })),
  downloadFile: vi.fn(async () => undefined),
  revert: vi.fn(async () => ({ revertable: [], skipped: [] })),
  onDataChanged: vi.fn(),
});
const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

describe("ReconciliationHistoryPanel", () => {
  it("tự tải lịch sử, chưa có lần nào thì báo", async () => {
    const source = port();
    render(<ReconciliationHistoryPanel port={source} canRevert />, {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(source.history).toHaveBeenCalledWith(1));
    expect(
      (await screen.findAllByText("Chưa có lần đối chiếu nào")).length,
    ).toBeGreaterThan(0);
  });

  it("hoàn tác xong thì báo số liệu đã đổi; lỗi thì không", async () => {
    const source = port();
    const client = new QueryClient();
    const { result } = renderHook(
      () =>
        useReconciliationHistory(
          source,
          useReconciliationFeedback((key) => key),
        ),
      {
        wrapper: ({ children }) => (
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        ),
      },
    );
    const target = batch as ReconciliationBatch;
    await act(async () => {
      expect(await result.current.revert(target)).toBe(true);
    });
    expect(source.revert).toHaveBeenCalledWith("b1", false);
    expect(source.onDataChanged).toHaveBeenCalledTimes(1);
    vi.mocked(source.revert).mockRejectedValueOnce(new Error("x"));
    await act(async () => {
      expect(await result.current.revert(target)).toBe(false);
    });
    expect(source.onDataChanged).toHaveBeenCalledTimes(1);
  });
});
