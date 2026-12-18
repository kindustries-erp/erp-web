import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  syncPortal: vi.fn(),
  bulkDownloadXml: vi.fn(),
  importXml: vi.fn(),
  login: vi.fn(),
  startOriginalPdfSync: vi.fn(),
  getPortalConfig: vi.fn(),
  getCaptcha: vi.fn(),
}));

vi.mock("../einvoiceSyncFinanceApi", () => ({ einvoiceSyncFinanceApi: api }));

import { useInvoiceSyncMutations } from "./useInvoiceSyncMutations";

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { wrapper, invalidate };
}

const keys = (spy: { mock: { calls: unknown[][] } }) =>
  spy.mock.calls.map((c) => (c[0] as { queryKey: unknown }).queryKey);

describe("useInvoiceSyncMutations", () => {
  beforeEach(() => Object.values(api).forEach((fn) => fn.mockReset()));

  it("đồng bộ Cổng và nhập XML làm mới danh sách + chip đếm", async () => {
    const { wrapper, invalidate } = setup();
    api.syncPortal.mockResolvedValue({ imported: 1 });
    api.importXml.mockResolvedValue({ created: 1 });
    const { result } = renderHook(() => useInvoiceSyncMutations(), { wrapper });

    await act(() =>
      result.current.syncPortal.mutateAsync({
        direction: "IN",
        dateFrom: "2026-12-01",
        dateTo: "2026-12-01",
        runId: "r1",
      }),
    );
    expect(keys(invalidate)).toContainEqual(["finance-invoices"]);

    invalidate.mockClear();
    const file = new File(["x"], "a.xml");
    await act(() =>
      result.current.importXml.mutateAsync({
        direction: "OUT",
        files: [file],
        runId: "r2",
      }),
    );
    expect(api.importXml).toHaveBeenCalledWith("OUT", [file], "r2");
    expect(keys(invalidate)).toContainEqual(["finance-invoices"]);
  });

  it("đăng nhập Cổng làm mới trạng thái token", async () => {
    const { wrapper, invalidate } = setup();
    api.login.mockResolvedValue({ success: true, hasToken: true });
    const { result } = renderHook(() => useInvoiceSyncMutations(), { wrapper });
    await act(() =>
      result.current.login.mutateAsync({
        username: "u",
        cvalue: "c",
        ckey: "k",
      }),
    );
    expect(keys(invalidate)).toContainEqual(["invoice-portal", "config"]);
  });
});
