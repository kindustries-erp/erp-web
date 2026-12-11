import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  useCreateGarageCaseFromReception,
  useOpenGarageCase,
} from "./useOpenGarageCase";

describe("useOpenGarageCase", () => {
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("đóng phiếu tiếp nhận và mở phiếu dịch vụ trên URL", () => {
    window.history.replaceState(null, "", "/?tab=receptions&reception=r1");
    const { result } = renderHook(() => useOpenGarageCase());

    result.current("k1");

    const search = new URLSearchParams(window.location.search);
    expect(search.get("reception")).toBeNull();
    expect(search.get("open")).toBe("k1");
    expect(search.get("tab")).toBe("receptions");
  });

  it("tạo phiếu dịch vụ: đóng phiếu tiếp nhận, mở form tạo mới kèm phiếu nguồn", () => {
    window.history.replaceState(null, "", "/?tab=receptions&reception=r1");
    const { result } = renderHook(() => useCreateGarageCaseFromReception());

    result.current("r1");

    const search = new URLSearchParams(window.location.search);
    expect(search.get("reception")).toBeNull();
    expect(search.get("open")).toBe("new");
    expect(search.get("fromReception")).toBe("r1");
  });
});
