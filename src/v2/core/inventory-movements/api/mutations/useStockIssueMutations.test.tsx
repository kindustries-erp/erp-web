import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createInventoryMovementsKeys } from "../inventoryMovementsKeys";
import type { StockIssueApi } from "../../domain/stockIssue";
import { useStockIssueMutations } from "./useStockIssueMutations";

const showToast = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/stores/useV2ToastStore", () => ({
  useV2ToastStore: { getState: () => ({ showToast }) },
}));

const keys = createInventoryMovementsKeys(["test-issue-mutations"]);
const mocks = {
  create: vi.fn().mockResolvedValue({ id: "new" }),
  update: vi.fn().mockResolvedValue({ id: "i1" }),
  post: vi.fn().mockResolvedValue({ id: "i1" }),
  cancel: vi.fn().mockResolvedValue({ id: "i1" }),
  remove: vi.fn().mockResolvedValue(undefined),
};
const api = mocks as unknown as StockIssueApi;
const payload = { voucherDate: "2026-12-22", lines: [] };

function setup(callbacks: { onSaved?: (id: string) => void } = {}) {
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(
    () =>
      useStockIssueMutations({
        api,
        keys,
        t: (_k, fallback) => fallback ?? "",
        ...callbacks,
      }),
    { wrapper },
  );
  return { result, invalidate };
}

describe("useStockIssueMutations", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lưu: không có id thì tạo, có id thì sửa; làm mới cả họ kho và trả id", async () => {
    const onSaved = vi.fn();
    const { result, invalidate } = setup({ onSaved });
    await act(() => result.current.save.mutateAsync({ id: null, payload }));
    expect(api.create).toHaveBeenCalledWith(payload);
    expect(onSaved).toHaveBeenCalledWith("new");
    await act(() => result.current.save.mutateAsync({ id: "i1", payload }));
    expect(api.update).toHaveBeenCalledWith("i1", payload);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: keys.all });
  });

  it("ghi sổ và hủy gọi đúng API, báo toast thành công", async () => {
    const { result } = setup();
    await act(() => result.current.post.mutateAsync("i1"));
    await act(() =>
      result.current.cancel.mutateAsync({ id: "i1", reason: "nhầm" }),
    );
    expect(api.post).toHaveBeenCalledWith("i1");
    expect(api.cancel).toHaveBeenCalledWith("i1", "nhầm");
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "success" }),
    );
  });

  it("ghi sổ lỗi (thiếu tồn): báo toast lỗi, không làm mới", async () => {
    mocks.post.mockRejectedValueOnce(new Error("Không đủ tồn"));
    const { result, invalidate } = setup();
    act(() => result.current.post.mutate("i1"));
    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith(
        expect.objectContaining({ variant: "destructive" }),
      ),
    );
    expect(invalidate).not.toHaveBeenCalled();
  });
});
