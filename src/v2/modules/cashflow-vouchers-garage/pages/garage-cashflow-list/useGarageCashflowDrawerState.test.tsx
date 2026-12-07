import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { garageCashflowApi } from "../../api/garageCashflowApi";
import { GarageCashflowDrawerMode as Mode } from "../../drawers/garage-cashflow-drawer";
import { useGarageCashflowDrawerState } from "./useGarageCashflowDrawerState";

const render = () => {
  const client = new QueryClient();
  return renderHook(() => useGarageCashflowDrawerState(), {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
};
const ID = "13761f5c-c721-47c7-8194-dc8f782a80b4";

const back = () =>
  act(() => {
    window.history.replaceState(null, "", "/x?tab=vouchers");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });

describe("useGarageCashflowDrawerState", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/x?tab=vouchers");
    vi.spyOn(garageCashflowApi, "get").mockImplementation(
      async (id) => ({ id, voucherCode: "PT-1" }) as never,
    );
  });

  it("mở theo link, đóng thì bỏ khỏi URL", () => {
    window.history.replaceState(null, "", `/x?tab=vouchers&open=${ID}`);
    const { result } = render();
    expect(result.current.drawer).toEqual({ mode: Mode.VIEW, recordId: ID });
    act(() => result.current.setDrawer(null));
    expect(result.current.drawer).toBeNull();
    expect(window.location.search).toBe("?tab=vouchers");
  });

  it("Back đóng drawer xem nhưng giữ form đang sửa", () => {
    const { result } = render();
    act(() => result.current.setDrawer({ mode: Mode.VIEW, recordId: ID }));
    expect(window.location.search).toBe(`?tab=vouchers&open=${ID}`);
    back();
    expect(result.current.drawer).toBeNull();

    act(() => result.current.setDrawer({ mode: Mode.EDIT, recordId: ID }));
    back();
    expect(result.current.drawer?.mode).toBe(Mode.EDIT);
  });

  it("hiện số phiếu trên URL, mở lại cùng phiếu không thêm lịch sử", async () => {
    const { result } = render();
    act(() => result.current.setDrawer({ mode: Mode.VIEW, recordId: ID }));
    await waitFor(() =>
      expect(window.location.search).toBe("?tab=vouchers&open=PT-1"),
    );
    const length = window.history.length;
    act(() => result.current.setDrawer({ mode: Mode.VIEW, recordId: ID }));
    expect(window.history.length).toBe(length);
    expect(result.current.drawer?.recordId).toBe(ID);
  });
});
