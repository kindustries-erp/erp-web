import { describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const links = vi.hoisted(() => ({ link: vi.fn(), unlink: vi.fn() }));
const api = vi.hoisted(() => ({ update: vi.fn(), createManual: vi.fn() }));
const importApi = vi.hoisted(() => ({
  importStatement: vi.fn(),
  rollbackBatch: vi.fn(),
}));
vi.mock("../cashflowImportApi", () => ({ cashflowImportApi: importApi }));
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
    links.link.mockResolvedValueOnce({ linked: [], skipped: [] });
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
      expect(keysOf(spy)).toEqual([
        ["v2", "cashflow-vouchers-management"],
        ["v2-traceability-graph"],
      ]),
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
    expect(keysOf(spy)).toHaveLength(2);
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

  it("nhập tay thành công thì làm mới, lỗi thì không", async () => {
    api.createManual.mockResolvedValueOnce({ id: "v9" });
    const ok = setup();
    await act(() =>
      ok.result.current.createManual.mutateAsync({
        sourceType: "CASH",
        cashBookId: "cb1",
        transactedAt: "2026-12-10T03:00:00.000Z",
        direction: "IN",
        amount: 1000,
      }),
    );
    await waitFor(() => expect(keysOf(ok.spy)).toHaveLength(2));

    api.createManual.mockRejectedValueOnce(new Error("400"));
    const bad = setup();
    await act(async () => {
      await expect(
        bad.result.current.createManual.mutateAsync({
          sourceType: "CASH",
          cashBookId: "cb1",
          transactedAt: "2026-12-10T03:00:00.000Z",
          direction: "IN",
          amount: 1000,
        }),
      ).rejects.toThrow("400");
    });
    expect(bad.spy).not.toHaveBeenCalled();
  });

  it("import và hoàn tác lô thành công thì làm mới cache", async () => {
    importApi.importStatement.mockResolvedValueOnce({ importBatchId: "b1" });
    importApi.rollbackBatch.mockResolvedValueOnce({ rolledBackCount: 1 });
    const { result, spy } = setup();
    await act(() =>
      result.current.importStatement.mutateAsync({
        files: [],
        sourceType: "BANK",
        bankAccountId: "a1",
      }),
    );
    await act(() => result.current.rollbackBatch.mutateAsync("b1"));
    expect(importApi.rollbackBatch).toHaveBeenCalledWith("b1");
    await waitFor(() => expect(keysOf(spy)).toHaveLength(4));
  });
});
