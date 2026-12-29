import { describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("../garageCashflowApi", () => ({
  garageCashflowApi: {
    cancel: vi.fn().mockResolvedValue({ data: { id: "v1" } }),
  },
}));

import { v2TraceabilityKeys } from "@/v2/shared/utils/v2TraceabilityKeys";
import { useGarageCashflowMutations } from "./useGarageCashflowMutations";

describe("useGarageCashflowMutations", () => {
  it("hủy phiếu làm mới thu chi, công nợ, phiếu dịch vụ và sao kê", async () => {
    const qc = new QueryClient();
    const spy = vi.spyOn(qc, "invalidateQueries");
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useGarageCashflowMutations(), {
      wrapper,
    });
    await act(() => result.current.cancel.mutateAsync("v1"));
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(5));
    expect(spy.mock.calls.map((c) => c[0]?.queryKey)).toEqual([
      ["v2", "cashflow-vouchers-garage"],
      ["v2", "debts-garage"],
      ["cases-garage"],
      ["v2", "cashflow-vouchers-management"],
      [...v2TraceabilityKeys.all],
    ]);
  });

  it("lập phiếu từ dòng sao kê làm mới cả drawer sao kê và sơ đồ chứng từ", async () => {
    const qc = new QueryClient();
    const spy = vi.spyOn(qc, "invalidateQueries");
    const createWith = vi.fn().mockResolvedValue({ data: { id: "v1" } });
    const { result } = renderHook(
      () => useGarageCashflowMutations(createWith),
      {
        wrapper: ({ children }: { children: React.ReactNode }) => (
          <QueryClientProvider client={qc}>{children}</QueryClientProvider>
        ),
      },
    );
    await act(() => result.current.create.mutateAsync({} as never));
    expect(createWith).toHaveBeenCalledTimes(1);
    const keys = spy.mock.calls.map((c) => c[0]?.queryKey);
    expect(keys).toContainEqual(["v2", "cashflow-vouchers-management"]);
    expect(keys).toContainEqual(v2TraceabilityKeys.all);
  });
});
