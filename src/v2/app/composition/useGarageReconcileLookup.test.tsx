import { act, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useGarageReconcileLookup } from "./useGarageReconcileLookup";

const permission = vi.hoisted(() => ({ value: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => permission.value,
}));
vi.mock("@/v2/modules/cases-garage", () => ({
  ReconciliationGarageDrawer: ({ target }: { target: unknown }) => (
    <span data-testid="recon-drawer">{JSON.stringify(target)}</span>
  ),
}));

describe("useGarageReconcileLookup", () => {
  beforeEach(() => {
    permission.value = true;
  });

  it("có quyền: có mục Đối soát thu chi & hóa đơn, bấm mở drawer theo kỳ", () => {
    const { result } = renderHook(() => useGarageReconcileLookup());
    expect(result.current.lookupItems.map((i) => i.key)).toEqual(["reconcile"]);
    act(() => result.current.lookupItems[0].onClick?.());
    render(<>{result.current.overlay}</>);
    expect(screen.getByTestId("recon-drawer").textContent).toBe("{}");
  });

  it("không quyền: không có mục và không có drawer", () => {
    permission.value = false;
    const { result } = renderHook(() => useGarageReconcileLookup());
    expect(result.current.lookupItems).toEqual([]);
    expect(result.current.overlay).toBeNull();
  });
});
