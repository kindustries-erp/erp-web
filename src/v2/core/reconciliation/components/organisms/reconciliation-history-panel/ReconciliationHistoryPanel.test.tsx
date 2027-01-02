import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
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

  it("Xem mở danh sách thay đổi; So với lần trước mở bảng so sánh", async () => {
    const user = userEvent.setup();
    const saved = {
      ...batch,
      dateFrom: "2027-01-01",
      dateTo: "2027-01-31",
      fileName: null,
      channel: "WEB",
      changeCount: 1,
      actorName: "Kế toán A",
      createdAt: "2027-01-02T01:00:00Z",
    } as ReconciliationBatch;
    const source: ReconciliationHistoryPort = {
      ...port(),
      history: async () => ({
        items: [saved],
        pagination: { page: 1, totalPages: 1, total: 1 },
      }),
      detail: vi.fn(async () => ({
        ...saved,
        changes: [
          {
            id: "c1",
            kind: "LINK_ADD" as const,
            entityCode: "SK-016",
            linkCode: "HD-1230",
            field: null,
            before: "0.00",
            current: "500.00",
            after: "6000.00",
            beforeLabel: null,
            currentLabel: null,
            afterLabel: null,
            conflict: false,
            applied: false,
          },
        ],
      })),
      compare: vi.fn(async () => ({
        from: { ...saved, id: "b0" },
        to: saved,
        batches: [{ ...saved, id: "b0" }, saved],
        rows: [
          {
            key: "k",
            kind: "CHANGED" as const,
            entityCode: "SK-015",
            linkCode: "HD-1213",
            field: null,
            money: true,
            from: "1000.00",
            to: "2500.00",
            fromLabel: null,
            toLabel: null,
            outsideEdit: true,
            edits: [{ batchId: "b1" }],
          },
        ],
      })),
    };
    render(<ReconciliationHistoryPanel port={source} canRevert={false} />, {
      wrapper: Wrapper,
    });
    const openMenu = async () =>
      user.click(
        (await screen.findAllByRole("button", { name: /thao tác/i }))[0],
      );
    await openMenu();
    await user.click(await screen.findByText("Xem"));
    expect((await screen.findAllByText("SK-016")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Không ghi").length).toBeGreaterThan(0);
    expect(source.detail).toHaveBeenCalledWith("b1");

    await user.click(
      // Thanh công cụ vẽ cả bản điện thoại lẫn máy tính, CSS chỉ hiện một.
      (await screen.findAllByRole("button", { name: "So với lần trước" }))[0],
    );
    expect((await screen.findAllByText("SK-015")).length).toBeGreaterThan(0);
    expect(source.compare).toHaveBeenCalledWith("b1", null);
    expect(
      screen.getAllByText("Có người sửa ngoài đối soát").length,
    ).toBeGreaterThan(0);
  });
});
