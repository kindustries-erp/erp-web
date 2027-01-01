import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  CASES_DASHBOARD_STATS_QUERY_KEY,
  GARAGE_WORKSHOP_BOARD_QUERY_KEY,
} from "@/v2/core/cases-garage";
import { useCreateCaseFromReceptionMutation } from "./useReceptionCaseLink";
import { useVehicleReceptionMutations } from "./useVehicleReceptionMutations";

vi.mock("../vehicleReceptionsGarageApi", () => ({
  vehicleReceptionsGarageApi: {
    create: vi.fn(async () => ({ id: "r1" })),
    remove: vi.fn(async () => undefined),
    createCase: vi.fn(async () => ({ id: "r1", caseId: "k1" })),
  },
}));

function setup() {
  const qc = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  const spy = vi.spyOn(qc, "invalidateQueries");
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  const boardRefreshed = () =>
    [GARAGE_WORKSHOP_BOARD_QUERY_KEY, CASES_DASHBOARD_STATS_QUERY_KEY].every(
      (key) =>
        spy.mock.calls.some(
          ([f]) => JSON.stringify(f?.queryKey) === JSON.stringify(key),
        ),
    );
  return { wrapper, boardRefreshed };
}

describe("làm mới board tiến độ xưởng và số trên tab từ phiếu tiếp nhận", () => {
  it("tạo phiếu tiếp nhận thì làm mới board và số trên tab", async () => {
    const { wrapper, boardRefreshed } = setup();
    const { result } = renderHook(() => useVehicleReceptionMutations(), {
      wrapper,
    });
    await act(() => result.current.create.mutateAsync({} as never));
    expect(boardRefreshed()).toBe(true);
  });

  it("xóa phiếu tiếp nhận thì làm mới board và số trên tab", async () => {
    const { wrapper, boardRefreshed } = setup();
    const { result } = renderHook(() => useVehicleReceptionMutations(), {
      wrapper,
    });
    await act(() => result.current.remove.mutateAsync("r1" as never));
    expect(boardRefreshed()).toBe(true);
  });

  it("tạo phiếu dịch vụ từ phiếu tiếp nhận thì làm mới board và số trên tab", async () => {
    const { wrapper, boardRefreshed } = setup();
    const { result } = renderHook(() => useCreateCaseFromReceptionMutation(), {
      wrapper,
    });
    await act(() =>
      result.current.mutateAsync({ receptionId: "r1", payload: {} }),
    );
    expect(boardRefreshed()).toBe(true);
  });
});
