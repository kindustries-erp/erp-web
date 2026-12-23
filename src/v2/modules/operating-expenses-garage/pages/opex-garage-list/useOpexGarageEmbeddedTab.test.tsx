import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { OPEX_COST_GROUPS } from "@/v2/core/operating-expenses";
import {
  OPEX_GARAGE_EMBEDDED_TAB,
  useOpexGarageEmbeddedTab,
} from "./useOpexGarageEmbeddedTab";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));
vi.mock("../../api", async () => ({
  ...(await vi.importActual<typeof import("../../api")>("../../api")),
  useOpexGarageBranchesQuery: () => ({ data: [] }),
  useOpexGarageMutations: () => ({ remove: { isPending: false } }),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

describe("useOpexGarageEmbeddedTab", () => {
  it("gói chi phí vận hành thành một tab; nhóm chi phí là nhóm lọc nhanh trên thanh công cụ", () => {
    const { result } = renderHook(() => useOpexGarageEmbeddedTab(), {
      wrapper,
    });
    const { tab } = result.current;
    expect(tab.key).toBe(OPEX_GARAGE_EMBEDDED_TAB);
    expect(tab.kind).toBe("list");
    if (tab.kind !== "list") return;
    const group = tab.table.toolbar?.filterGroup;
    expect(group?.items.map((item) => item.key)).toEqual([
      "all",
      ...OPEX_COST_GROUPS,
    ]);
    expect(group?.activeKey).toBe("all");
    expect(tab.resetKey).toBe("all");
  });

  it("chọn nhóm chi phí thì bảng dựng lại theo nhóm đó", () => {
    const { result } = renderHook(() => useOpexGarageEmbeddedTab(), {
      wrapper,
    });
    const pick = () => {
      const { tab } = result.current;
      if (tab.kind !== "list") throw new Error("không phải tab bảng");
      return tab;
    };
    act(() => pick().table.toolbar?.filterGroup?.onChange(OPEX_COST_GROUPS[0]));
    expect(pick().resetKey).toBe(OPEX_COST_GROUPS[0]);
    expect(pick().table.toolbar?.filterGroup?.activeKey).toBe(
      OPEX_COST_GROUPS[0],
    );
  });
});
