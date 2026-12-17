import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NEW_RECEPTION, useReceptionOpenParam } from "./useReceptionOpenParam";

let search = new URLSearchParams();
const update = vi.fn((fn: (s: URLSearchParams) => void, ...rest: unknown[]) => {
  void rest;
  fn(search);
});

vi.mock("@/v2/shared/hooks/useV2SearchParams", () => ({
  useV2SearchParams: () => search,
}));
vi.mock("@/v2/shared/utils/v2Url", () => ({
  updateV2SearchParams: (fn: (s: URLSearchParams) => void, mode?: "push") =>
    update(fn, mode),
}));

describe("useReceptionOpenParam", () => {
  beforeEach(() => {
    search = new URLSearchParams();
    update.mockClear();
  });

  it("đọc id phiếu và trạng thái tạo mới từ URL", () => {
    search.set("reception", "r1");
    const { result, rerender } = renderHook(() => useReceptionOpenParam());
    expect(result.current.openId).toBe("r1");
    expect(result.current.isNew).toBe(false);

    search.set("reception", NEW_RECEPTION);
    rerender();
    expect(result.current.isNew).toBe(true);
    expect(result.current.openId).toBeNull();
  });

  it("mở bằng push, thay id và đóng bằng replace", () => {
    const { result } = renderHook(() => useReceptionOpenParam());
    result.current.openNew();
    expect(update).toHaveBeenLastCalledWith(expect.any(Function), "push");
    expect(search.get("reception")).toBe(NEW_RECEPTION);

    result.current.replace("r9");
    expect(update).toHaveBeenLastCalledWith(expect.any(Function), undefined);
    expect(search.get("reception")).toBe("r9");

    result.current.close();
    expect(search.has("reception")).toBe(false);
  });
});
