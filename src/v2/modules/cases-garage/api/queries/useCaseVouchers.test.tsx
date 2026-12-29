import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { caseVouchersApi } from "../caseVouchersApi";
import { casesDashboardKeys } from "./casesDashboardKeys";
import { casesKeys } from "./casesKeys";
import {
  useCaseVouchersQuery,
  useCreateCaseVoucherMutation,
} from "./useCaseVouchers";

vi.mock("../caseVouchersApi", () => ({
  caseVouchersApi: { listByCase: vi.fn(), create: vi.fn() },
}));

const api = vi.mocked(caseVouchersApi);

function render<T>(hook: () => T) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const view = renderHook(hook, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  return { ...view, client, invalidate };
}

beforeEach(() => {
  api.listByCase.mockReset().mockResolvedValue({ items: [] } as never);
  api.create.mockReset().mockResolvedValue({
    data: { id: "v1" },
    balances: [],
    issues: [],
  } as never);
});

describe("useCaseVouchersQuery", () => {
  it("tải theo phiếu, khóa nằm dưới phiếu", async () => {
    const { result, client } = render(() => useCaseVouchersQuery("c1"));
    await waitFor(() => expect(result.current.data).toEqual({ items: [] }));
    expect(api.listByCase).toHaveBeenCalledWith("c1");
    expect(
      client.getQueryData(casesKeys.detailResource("c1", "vouchers")),
    ).toEqual({ items: [] });
  });

  it("tắt hoặc thiếu id thì không tải", () => {
    render(() => useCaseVouchersQuery("c1", false));
    render(() => useCaseVouchersQuery(""));
    expect(api.listByCase).not.toHaveBeenCalled();
  });
});

describe("useCreateCaseVoucherMutation", () => {
  const payload = {
    voucherType: "PAYMENT" as const,
    amount: 50,
    transDate: "2026-12-01",
  };

  it("gắn caseId, báo phiếu mới, tải lại phiếu và dashboard", async () => {
    const onCreated = vi.fn();
    const { result, invalidate } = render(() =>
      useCreateCaseVoucherMutation("c1", { onCreated }),
    );
    act(() => result.current.create(payload));
    await waitFor(() =>
      expect(onCreated).toHaveBeenCalledWith({ id: "v1" }, [], []),
    );
    expect(api.create).toHaveBeenCalledWith({ ...payload, caseId: "c1" });
    await waitFor(() => {
      expect(invalidate).toHaveBeenCalledWith({ queryKey: casesKeys.all });
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: casesDashboardKeys.all,
      });
    });
  });

  it("lỗi: báo lỗi, vẫn tải lại, hết trạng thái đang lưu", async () => {
    api.create.mockRejectedValue(new Error("400"));
    const onError = vi.fn();
    const onCreated = vi.fn();
    const { result, invalidate } = render(() =>
      useCreateCaseVoucherMutation("c1", { onError, onCreated }),
    );
    act(() => result.current.create(payload));
    await waitFor(() => expect(onError).toHaveBeenCalled());
    expect(onCreated).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({ queryKey: casesKeys.all }),
    );
    await waitFor(() => expect(result.current.isSaving).toBe(false));
  });
});
