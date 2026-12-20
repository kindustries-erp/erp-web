import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { InvoiceRow } from "@/v2/core/invoices";
import { useInvoiceMatching } from "./useInvoiceMatching";

const matchPairs = vi.fn();
const cancelMatch = vi.fn();
vi.mock("../api/mutations/useInvoiceAdjustmentMutations", () => ({
  useInvoiceAdjustmentMutations: () => ({
    matching: false,
    cancelling: true,
    matchPairs,
    cancelMatch,
  }),
}));

const invoice = { id: "inv-1" } as InvoiceRow;

describe("useInvoiceMatching", () => {
  beforeEach(() => vi.clearAllMocks());

  it("không có quyền sửa thì không có thao tác ghép", () => {
    const { result } = renderHook(() => useInvoiceMatching(invoice, false));
    expect(result.current.actions).toBeUndefined();
    expect(result.current.openMatching).toBeUndefined();
    expect(result.current.drawerOpen).toBe(false);
  });

  it("mở, đóng màn ghép và gửi đúng cặp, đúng lý do", () => {
    const { result } = renderHook(() => useInvoiceMatching(invoice, true));
    act(() => result.current.openMatching?.());
    expect(result.current.drawerOpen).toBe(true);
    act(() => result.current.close());
    expect(result.current.drawerOpen).toBe(false);

    const pair = { adjustingId: "a", originalId: "b" } as never;
    result.current.actions?.onMatch(pair);
    result.current.actions?.onUnmatch("m-1", "Ghép nhầm");
    expect(matchPairs).toHaveBeenCalledWith([pair]);
    expect(cancelMatch).toHaveBeenCalledWith("m-1", "Ghép nhầm");
    expect(result.current.actions?.busy).toBe(true);
  });
});
