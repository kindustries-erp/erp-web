import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  debtCaseRowFixture,
  debtGroupRowFixture,
} from "@/v2/core/debts/test/debts.fixtures";
import { debtsGarageApi } from "../../api/debtsGarageApi";
import { useGroupVoucherOpener } from "./useGroupVoucherOpener";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

const setup = () => {
  const openVoucher = vi.fn();
  const { result } = renderHook(() => useGroupVoucherOpener(openVoucher), {
    wrapper,
  });
  return { open: result.current, openVoucher };
};

describe("useGroupVoucherOpener", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("nhóm chỉ có một phiếu DV còn nợ: chọn sẵn phiếu đó và số khách còn nợ", async () => {
    const cases = vi.spyOn(debtsGarageApi, "cases").mockResolvedValue({
      items: [debtCaseRowFixture],
      total: 1,
      extra: null,
    });
    const { open, openVoucher } = setup();
    await open("RECEIPT", debtGroupRowFixture);
    expect(cases).toHaveBeenCalledWith(
      "RECEIVABLE",
      debtGroupRowFixture.groupKey,
      expect.anything(),
      { groupBy: "vehicle", scope: "outstanding" },
    );
    const state = openVoucher.mock.calls[0][0];
    expect(state.preset.case.id).toBe(debtCaseRowFixture.caseId);
    expect(state.preset.amount).toBe(debtCaseRowFixture.customerBalance);
  });

  it("nhiều phiếu còn nợ hoặc lỗi tải: chỉ điền biển số", async () => {
    vi.spyOn(debtsGarageApi, "cases").mockResolvedValue({
      items: [debtCaseRowFixture, { ...debtCaseRowFixture, caseId: "c2" }],
      total: 2,
      extra: null,
    });
    const first = setup();
    await first.open("RECEIPT", debtGroupRowFixture);
    expect(first.openVoucher.mock.calls[0][0].preset).toEqual({
      licensePlate: "30A12345",
    });

    vi.spyOn(debtsGarageApi, "cases").mockRejectedValue(new Error("x"));
    const second = setup();
    await second.open("PAYMENT", debtGroupRowFixture);
    expect(second.openVoucher.mock.calls[0][0].voucherType).toBe("PAYMENT");
    expect(second.openVoucher.mock.calls[0][0].preset).toEqual({
      licensePlate: "30A12345",
    });
  });
});
