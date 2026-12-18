import type * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type {
  ReconciliationDiff,
  ReconciliationPort,
} from "../../../domain/types/reconciliation.types";
import { useReconciliationPanel } from "./ReconciliationPanel.hook";

const diff: ReconciliationDiff = { batchId: "b1", changes: [], errors: [] };

const makePort = (scope: string): ReconciliationPort => ({
  queryKey: [scope],
  exportFile: vi.fn(async () => undefined),
  preview: vi.fn(async () => diff),
  apply: vi.fn(async () => ({ applied: 0 })),
  history: vi.fn(async (page: number) => ({
    items: [],
    pagination: { page, totalPages: 3, total: 0 },
  })),
  downloadFile: vi.fn(async () => undefined),
  revert: vi.fn(async () => ({ revertable: [], skipped: [] })),
  onDataChanged: vi.fn(),
});

const setup = (port: ReconciliationPort) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderHook((p: ReconciliationPort) => useReconciliationPanel(p), {
    initialProps: port,
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
};
const file = new File(["x"], "a.xlsx");

describe("useReconciliationPanel", () => {
  it("reset bỏ bản xem trước và về trang lịch sử đầu", async () => {
    const port = makePort("bank");
    const { result } = setup(port);
    act(() => result.current.setPage(2));
    await act(() => result.current.uploading.mutateAsync(file));
    expect(result.current.preview).toEqual({ ...diff, fileName: "a.xlsx" });

    act(() => result.current.reset());
    expect(result.current.preview).toBeNull();
    await waitFor(() => expect(port.history).toHaveBeenLastCalledWith(1));
  });

  it("đổi nguồn thì không giữ bản xem trước của nguồn cũ", async () => {
    const { result, rerender } = setup(makePort("bank"));
    await act(() => result.current.uploading.mutateAsync(file));

    rerender(makePort("cash"));
    expect(result.current.preview).toBeNull();
  });

  it("upload trả về sau khi đóng thì bỏ", async () => {
    let finish: (value: ReconciliationDiff) => void = () => {};
    const port = makePort("bank");
    port.preview = vi.fn(
      () => new Promise<ReconciliationDiff>((resolve) => (finish = resolve)),
    );
    const { result } = setup(port);
    act(() => result.current.uploading.mutate(file));
    await waitFor(() => expect(port.preview).toHaveBeenCalled());
    act(() => result.current.reset());

    await act(async () => finish(diff));
    expect(result.current.preview).toBeNull();
  });
});
