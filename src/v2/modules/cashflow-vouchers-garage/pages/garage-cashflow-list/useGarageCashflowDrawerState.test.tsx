import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { GarageCashflowDrawerMode as Mode } from "../../drawers/garage-cashflow-drawer";
import { useGarageCashflowDrawerState } from "./useGarageCashflowDrawerState";

const back = () =>
  act(() => {
    window.history.replaceState(null, "", "/x?tab=vouchers");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });

describe("useGarageCashflowDrawerState", () => {
  beforeEach(() => window.history.replaceState(null, "", "/x?tab=vouchers"));

  it("mở theo link, đóng thì bỏ khỏi URL", () => {
    window.history.replaceState(null, "", "/x?tab=vouchers&open=v1");
    const { result } = renderHook(() => useGarageCashflowDrawerState());
    expect(result.current.drawer).toEqual({ mode: Mode.VIEW, recordId: "v1" });
    act(() => result.current.setDrawer(null));
    expect(result.current.drawer).toBeNull();
    expect(window.location.search).toBe("?tab=vouchers");
  });

  it("Back đóng drawer xem nhưng giữ form đang sửa", () => {
    const { result } = renderHook(() => useGarageCashflowDrawerState());
    act(() => result.current.setDrawer({ mode: Mode.VIEW, recordId: "v1" }));
    expect(window.location.search).toBe("?tab=vouchers&open=v1");
    back();
    expect(result.current.drawer).toBeNull();

    act(() => result.current.setDrawer({ mode: Mode.EDIT, recordId: "v1" }));
    back();
    expect(result.current.drawer?.mode).toBe(Mode.EDIT);
  });
});
