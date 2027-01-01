import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import type {
  ReconciliationChange,
  ReconciliationDiff,
} from "../domain/types/reconciliation.types";
import { useReconciliationDraftReview } from "./useReconciliationDraftReview";

const change = (id: string, conflict = false) =>
  ({ id, conflict, kind: "LINK_ADD" }) as ReconciliationChange;
const diff: ReconciliationDiff = {
  batchId: "b1",
  changes: [change("c1"), change("c2", true)],
  errors: [],
};

const setup = (
  over: Partial<Parameters<typeof useReconciliationDraftReview>[0]> = {},
) => {
  const options = {
    k: (key: string) => key,
    preview: vi.fn().mockResolvedValue(diff),
    apply: vi.fn().mockResolvedValue({ applied: 1 }),
    flush: vi.fn().mockResolvedValue(true),
    getVersion: () => 7,
    onApplied: vi.fn(),
    ...over,
  };
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return {
    options,
    ...renderHook(() => useReconciliationDraftReview(options), { wrapper }),
  };
};

describe("useReconciliationDraftReview", () => {
  it("lưu nháp trước, kiểm tra ở bản mới nhất, không chọn sẵn mục xung đột", async () => {
    const { result, options } = setup();
    act(() => result.current.check());
    await waitFor(() => expect(result.current.preview).toEqual(diff));
    expect(options.flush).toHaveBeenCalled();
    expect(options.preview).toHaveBeenCalledWith(7);
    expect(result.current.selected).toEqual(["c1"]);
  });

  it("chưa lưu được nháp thì không kiểm tra", async () => {
    const { result, options } = setup({
      flush: vi.fn().mockResolvedValue(false),
    });
    act(() => result.current.check());
    await waitFor(() => expect(result.current.checking).toBe(false));
    expect(options.preview).not.toHaveBeenCalled();
    expect(result.current.preview).toBeNull();
  });

  it("không có thay đổi, không có lỗi thì không mở xem trước", async () => {
    const preview = vi
      .fn()
      .mockResolvedValue({ batchId: "b", changes: [], errors: [] });
    const { result } = setup({ preview });
    act(() => result.current.check());
    await waitFor(() => expect(preview).toHaveBeenCalled());
    expect(result.current.preview).toBeNull();
  });

  it("ghi xong thì đóng và báo; ghi lỗi thì đóng xem trước, không báo đã ghi", async () => {
    const ok = setup();
    act(() => ok.result.current.check());
    await waitFor(() => expect(ok.result.current.preview).not.toBeNull());
    await act(async () => {
      expect(await ok.result.current.apply(["c1"])).toBe(true);
    });
    expect(ok.options.apply).toHaveBeenCalledWith("b1", ["c1"]);
    expect(ok.options.onApplied).toHaveBeenCalledTimes(1);

    const bad = setup({ apply: vi.fn().mockRejectedValue(new Error("x")) });
    act(() => bad.result.current.check());
    await waitFor(() => expect(bad.result.current.preview).not.toBeNull());
    await act(async () => {
      expect(await bad.result.current.apply(["c1"])).toBe(false);
    });
    expect(bad.result.current.preview).toBeNull();
    expect(bad.options.onApplied).not.toHaveBeenCalled();
  });
});
