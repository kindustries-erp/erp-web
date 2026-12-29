import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { InvoiceItemLinkApi } from "../../domain/invoiceStock";
import { createInventoryMovementsKeys } from "../inventoryMovementsKeys";
import { useInvoiceItemLinkMutations } from "./useInvoiceItemLinkMutations";

const showToast = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/stores/useV2ToastStore", () => ({
  useV2ToastStore: { getState: () => ({ showToast }) },
}));

const keys = createInventoryMovementsKeys(["test-invoice-links"]);
const mocks = {
  listLinks: vi.fn(),
  setLink: vi.fn().mockResolvedValue(undefined),
  rescan: vi.fn().mockResolvedValue({
    invoices: 3,
    matched: 2,
    posted: 1,
    short: 1,
    reversed: 0,
  }),
};
const api = mocks as unknown as InvoiceItemLinkApi;

function setup(
  onLinked?: () => void,
  relatedKeys?: readonly (readonly unknown[])[],
) {
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(
    () =>
      useInvoiceItemLinkMutations({
        api,
        keys,
        t: (_k, fallback) => fallback ?? "",
        onLinked,
        relatedKeys,
      }),
    { wrapper },
  );
  return { result, invalidate };
}

describe("useInvoiceItemLinkMutations", () => {
  beforeEach(() => vi.clearAllMocks());

  it("ghép tay: gọi API theo id dòng hóa đơn, làm mới sổ kho hóa đơn và báo xong", async () => {
    const onLinked = vi.fn();
    const { result, invalidate } = setup(onLinked);
    await act(() =>
      result.current.setLink.mutateAsync({
        id: "line-1",
        payload: { itemCode: "PT-001" },
      }),
    );
    expect(mocks.setLink).toHaveBeenCalledWith("line-1", {
      itemCode: "PT-001",
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: keys.all });
    expect(onLinked).toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "success" }),
    );
  });

  it("ghép lỗi: báo toast lỗi, không gọi onLinked", async () => {
    mocks.setLink.mockRejectedValueOnce(new Error("Mã hàng không có"));
    const onLinked = vi.fn();
    const { result } = setup(onLinked);
    await act(async () => {
      await result.current.setLink
        .mutateAsync({ id: "line-1", payload: { itemCode: "X" } })
        .catch(() => undefined);
    });
    expect(onLinked).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });

  it("quét lại: toast nêu số hóa đơn, số dòng tự ghép và ghi sổ", async () => {
    const { result } = setup();
    await act(() =>
      result.current.rescan.mutateAsync({
        dateFrom: "2026-12-01",
        dateTo: "2026-12-20",
      }),
    );
    expect(mocks.rescan).toHaveBeenCalledWith({
      dateFrom: "2026-12-01",
      dateTo: "2026-12-20",
    });
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({
        description: "Hóa đơn: 3 · Tự ghép: 2 · Ghi sổ: 1 · Thiếu tồn: 1",
      }),
    );
  });

  it("ghép xong làm mới cả khóa của sổ liên quan", async () => {
    const { result, invalidate } = setup(undefined, [["other-stock"]]);
    await act(async () => {
      await result.current.setLink.mutateAsync({
        id: "line-1",
        payload: { itemCode: "PT01" },
      });
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["other-stock"] });
  });
});
