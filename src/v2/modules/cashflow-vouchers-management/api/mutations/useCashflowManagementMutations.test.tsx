import { describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const links = vi.hoisted(() => ({ link: vi.fn(), unlink: vi.fn() }));
const api = vi.hoisted(() => ({ update: vi.fn() }));
vi.mock("../cashflowInvoiceLinksApi", () => ({
  cashflowInvoiceLinksApi: links,
}));
vi.mock("../cashflowManagementApi", () => ({ cashflowManagementApi: api }));

import { useCashflowManagementMutations } from "./useCashflowManagementMutations";

const setup = () => {
  const qc = new QueryClient();
  const spy = vi.spyOn(qc, "invalidateQueries");
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useCashflowManagementMutations(), {
    wrapper,
  });
  return { result, spy };
};

const keysOf = (spy: ReturnType<typeof setup>["spy"]) =>
  spy.mock.calls.map((c) => c[0]?.queryKey);

describe("useCashflowManagementMutations", () => {
  it("link hóa đơn xong thì làm mới cache của module", async () => {
    links.link.mockResolvedValueOnce({ linkedCount: 1, skippedCount: 0 });
    const { result, spy } = setup();
    await act(() =>
      result.current.link.mutateAsync({
        id: "v1",
        invoiceIds: ["i1"],
        linkSource: "MANUAL",
      }),
    );
    expect(links.link).toHaveBeenCalledWith("v1", ["i1"], "MANUAL");
    await waitFor(() =>
      expect(keysOf(spy)).toEqual([["v2", "cashflow-vouchers-management"]]),
    );
  });

  it("gỡ link lỗi vẫn làm mới để không hiện dữ liệu cũ", async () => {
    links.unlink.mockRejectedValueOnce(new Error("404"));
    const { result, spy } = setup();
    await act(async () => {
      await expect(
        result.current.unlink.mutateAsync({ id: "v1", invoiceId: "i1" }),
      ).rejects.toThrow("404");
    });
    expect(keysOf(spy)).toHaveLength(1);
  });

  it("sửa nhãn lỗi thì không làm mới", async () => {
    api.update.mockRejectedValueOnce(new Error("400"));
    const { result, spy } = setup();
    await act(async () => {
      await expect(
        result.current.update.mutateAsync({ id: "v1", payload: {} }),
      ).rejects.toThrow("400");
    });
    expect(spy).not.toHaveBeenCalled();
  });
});
