import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useGarageDebtsSelection } from "./useGarageDebtsSelection";

describe("useGarageDebtsSelection", () => {
  beforeEach(() => window.sessionStorage.clear());

  it("giữ lựa chọn độc lập giữa phải thu và phải trả", () => {
    const { result } = renderHook(() =>
      useGarageDebtsSelection("vehicle:outstanding"),
    );
    act(() => result.current.setKeysOf("RECEIVABLE", ["a", "b"]));
    expect(result.current.keysOf("RECEIVABLE")).toEqual(["a", "b"]);
    expect(result.current.keysOf("PAYABLE")).toEqual([]);
  });

  it("đổi cách gộp hoặc phạm vi thì lựa chọn cũ không còn hiệu lực", () => {
    const { result, rerender } = renderHook(
      ({ scope }: { scope: string }) => useGarageDebtsSelection(scope),
      { initialProps: { scope: "vehicle:outstanding" } },
    );
    act(() => result.current.setKeysOf("RECEIVABLE", ["a"]));
    rerender({ scope: "customer:outstanding" });
    expect(result.current.keysOf("RECEIVABLE")).toEqual([]);
  });

  it("chọn lại trong phạm vi mới thì có lựa chọn mới", () => {
    const { result, rerender } = renderHook(
      ({ scope }: { scope: string }) => useGarageDebtsSelection(scope),
      { initialProps: { scope: "vehicle:outstanding" } },
    );
    rerender({ scope: "customer:all" });
    act(() => result.current.setKeysOf("PAYABLE", ["x"]));
    expect(result.current.keysOf("PAYABLE")).toEqual(["x"]);
  });

  it("giữ lựa chọn khi unmount rồi mount lại (rời trang, quay lại)", () => {
    const first = renderHook(() =>
      useGarageDebtsSelection("vehicle:outstanding"),
    );
    act(() => first.result.current.setKeysOf("PAYABLE", ["x", "y"]));
    first.unmount();
    const second = renderHook(() =>
      useGarageDebtsSelection("vehicle:outstanding"),
    );
    expect(second.result.current.keysOf("PAYABLE")).toEqual(["x", "y"]);
  });

  it("lựa chọn đã lưu nhưng khác phạm vi thì coi như rỗng", () => {
    const first = renderHook(() =>
      useGarageDebtsSelection("vehicle:outstanding"),
    );
    act(() => first.result.current.setKeysOf("RECEIVABLE", ["a"]));
    first.unmount();
    const second = renderHook(() => useGarageDebtsSelection("customer:all"));
    expect(second.result.current.keysOf("RECEIVABLE")).toEqual([]);
  });

  it("dữ liệu lưu hỏng thì bỏ qua, không văng lỗi", () => {
    window.sessionStorage.setItem("v2.debtsGarage.selection", "{not json");
    const { result } = renderHook(() =>
      useGarageDebtsSelection("vehicle:outstanding"),
    );
    expect(result.current.keysOf("RECEIVABLE")).toEqual([]);
  });
});
