import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";

const api = vi.hoisted(() => ({ changeStatus: vi.fn(), cancel: vi.fn() }));
vi.mock("../../api/garageCashflowApi", async (orig) => {
  const actual = await orig<typeof import("../../api/garageCashflowApi")>();
  return {
    ...actual,
    garageCashflowApi: { ...actual.garageCashflowApi, ...api },
  };
});

import { debtOf, flowOf } from "../../test/flowOf";
import { useGarageCashflowCommands } from "./GarageCashflowListPage.commands.hook";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);
const row = { id: "v1", voucherCode: "PT-1" } as CashflowVoucherRecord;

describe("useGarageCashflowCommands", () => {
  it("duyệt gửi APPROVED; hủy chỉ chạy sau xác nhận", async () => {
    api.changeStatus.mockResolvedValue(flowOf(row, [debtOf("1", 0)]));
    api.cancel.mockResolvedValue(
      flowOf(row, [debtOf("1", -40), debtOf("2", 0)]),
    );
    const { result } = renderHook(() => useGarageCashflowCommands(), {
      wrapper,
    });
    act(() => result.current.approve(row));
    await waitFor(() =>
      expect(api.changeStatus).toHaveBeenCalledWith("v1", "APPROVED"),
    );

    expect(result.current.balances).toBeNull();

    act(() => result.current.askCancel(row));
    expect(api.cancel).not.toHaveBeenCalled();
    expect(result.current.cancelTarget).toBe(row);
    await act(() => result.current.confirmCancel());
    expect(api.cancel).toHaveBeenCalledWith("v1");
    expect(result.current.cancelTarget).toBeNull();
    expect(result.current.balances).toEqual({
      voucherCode: "PT-1",
      balances: [debtOf("1", -40)],
    });
    act(() => result.current.closeBalances());
    expect(result.current.balances).toBeNull();
  });

  it("hủy lỗi thì giữ hộp xác nhận", async () => {
    api.cancel.mockRejectedValue(new Error("x"));
    const { result } = renderHook(() => useGarageCashflowCommands(), {
      wrapper,
    });
    act(() => result.current.askCancel(row));
    await act(() => result.current.confirmCancel());
    expect(result.current.cancelTarget).toBe(row);
  });
});
