import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useV2PageBranchScope } from "./useV2PageBranchScope";

const auth: { effectivePermissions: unknown[] } = { effectivePermissions: [] };
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: typeof auth) => unknown) => selector(auth),
}));
const listBranchScopeOptions = vi.fn(async () => [
  {
    id: "id-pq",
    code: "PQ",
    name: "Phổ Quang",
    branchNo: "01",
    unitKeys: ["garage"],
  },
  {
    id: "id-dt",
    code: "ĐT",
    name: "Đào Trí",
    branchNo: "02",
    unitKeys: ["dao-tri"],
  },
]);
vi.mock("@/v2/shared/api/v2BranchOptionsApi", () => ({
  v2BranchOptionsApi: {
    listBranchScopeOptions: () => listBranchScopeOptions(),
  },
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

describe("useV2PageBranchScope", () => {
  beforeEach(() => {
    auth.effectivePermissions = [];
    listBranchScopeOptions.mockClear();
  });
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("không có ?branch= và không bị giới hạn: toàn công ty, không tải danh sách chi nhánh", () => {
    window.history.replaceState(null, "", "/invoices-finance");
    const { result } = renderHook(() => useV2PageBranchScope("invoices"), {
      wrapper,
    });
    expect(result.current).toMatchObject({
      scope: null,
      pending: false,
      locked: false,
    });
    expect(listBranchScopeOptions).not.toHaveBeenCalled();
  });

  it("?branch=PQ01 khóa trang theo Phổ Quang và bỏ khóa được", async () => {
    window.history.replaceState(null, "", "/invoices-finance?branch=PQ01");
    const { result } = renderHook(() => useV2PageBranchScope("invoices"), {
      wrapper,
    });
    expect(result.current.pending).toBe(true);
    await waitFor(() => expect(result.current.scope?.id).toBe("id-pq"));
    expect(result.current.locked).toBe(false);
  });

  it("?branch=garage khóa theo chi nhánh đang gắn với nhóm Garage", async () => {
    window.history.replaceState(null, "", "/invoices-finance?branch=garage");
    const { result } = renderHook(() => useV2PageBranchScope("invoices"), {
      wrapper,
    });
    await waitFor(() => expect(result.current.scope?.id).toBe("id-pq"));
    expect(result.current.invalid).toBeNull();
  });

  it("mã không có thật là notFound, lỗi tải danh sách là loadError", async () => {
    window.history.replaceState(null, "", "/invoices-finance?branch=ABC");
    const first = renderHook(() => useV2PageBranchScope("invoices"), {
      wrapper,
    });
    await waitFor(() => expect(first.result.current.invalid).toBe("notFound"));
    first.unmount();
    listBranchScopeOptions.mockRejectedValueOnce(new Error("mất mạng"));
    const second = renderHook(() => useV2PageBranchScope("invoices"), {
      wrapper,
    });
    await waitFor(() =>
      expect(second.result.current.invalid).toBe("loadError"),
    );
  });

  it("quyền giới hạn Đào Trí: ?branch=PQ01 bị bỏ qua, trang khóa Đào Trí", async () => {
    auth.effectivePermissions = [
      { collection: "invoices", actions: ["read"], branchIds: ["id-dt"] },
    ];
    window.history.replaceState(null, "", "/invoices-finance?branch=PQ01");
    const { result } = renderHook(() => useV2PageBranchScope("invoices"), {
      wrapper,
    });
    await waitFor(() =>
      expect(result.current.scope?.label).toContain("Đào Trí"),
    );
    expect(result.current.scope?.id).toBe("id-dt");
    expect(result.current.locked).toBe(true);
  });

  it("quyền cấp hai chi nhánh: có danh sách để đổi, chọn thì ghi ?branch=", async () => {
    auth.effectivePermissions = [
      {
        collection: "invoices",
        actions: ["read"],
        branchIds: ["id-dt", "id-pq"],
      },
    ];
    window.history.replaceState(null, "", "/invoices-finance");
    const { result } = renderHook(() => useV2PageBranchScope("invoices"), {
      wrapper,
    });
    await waitFor(() => expect(result.current.options).toHaveLength(2));
    expect(result.current.scope?.id).toBe("id-dt");
    act(() => result.current.select("id-pq"));
    await waitFor(() => expect(result.current.scope?.id).toBe("id-pq"));
    expect(window.location.search).toContain("branch=id-pq");
  });

  it("trang không khai tài nguyên thì không khóa", () => {
    window.history.replaceState(null, "", "/x?branch=PQ01");
    const { result } = renderHook(() => useV2PageBranchScope(undefined), {
      wrapper,
    });
    expect(result.current.scope).toBeNull();
  });
});
