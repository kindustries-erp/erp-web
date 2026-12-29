import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useRoleDrawerBranchScope } from "./RoleDrawer.branchScope.hook";

vi.mock("@/v2/shared/api/v2BranchOptionsApi", () => ({
  v2BranchOptionsApi: {
    listBranchOptions: vi.fn(async () => [
      { value: "id-dt", label: "ĐT — Đào Trí" },
    ]),
  },
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

describe("useRoleDrawerBranchScope", () => {
  it("nạp chi nhánh từ quyền đã lưu, đổi thì dirty, reset về ban đầu, apply ghi vào quyền", async () => {
    const { result } = renderHook(() => useRoleDrawerBranchScope(true), {
      wrapper,
    });
    await waitFor(() => expect(result.current.context.options).toHaveLength(1));

    act(() =>
      result.current.load({ "invoices|read": { branchIds: ["id-dt"] } }),
    );
    expect(result.current.context.scope.invoices).toEqual(["id-dt"]);
    expect(result.current.dirty).toBe(false);

    act(() => result.current.context.onChange("employees", ["id-dt"]));
    expect(result.current.dirty).toBe(true);
    const applied = result.current.apply([
      { resource: "employees", action: "read" },
      { resource: "garage", action: "read" },
    ]);
    expect(applied[0]).toMatchObject({
      conditions: { branchIds: ["id-dt"] },
    });
    expect(
      (applied[1] as { conditions?: { branchIds?: string[] } }).conditions
        ?.branchIds,
    ).toBeUndefined();

    act(() => result.current.reset());
    expect(result.current.dirty).toBe(false);
    expect(result.current.context.scope.employees).toBeUndefined();
  });
});
