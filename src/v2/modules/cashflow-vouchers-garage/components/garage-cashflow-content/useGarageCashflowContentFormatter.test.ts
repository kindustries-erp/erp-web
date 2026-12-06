import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import "../../garageCashflow.locale";
import "@/v2/core/cases-garage";
import { useGarageCashflowContentFormatter } from "./useGarageCashflowContentFormatter";

describe("useGarageCashflowContentFormatter", () => {
  it("đổi nội dung đã lưu thành nhãn đầy đủ; giá trị lạ và rỗng giữ nguyên", () => {
    const { result } = renderHook(() => useGarageCashflowContentFormatter());
    const format = result.current;
    expect(format("1. KH thanh toán")).not.toBe("1. KH thanh toán");
    expect(format("1. KH thanh toán")).toMatch(/Khách hàng/);
    expect(format("4. HHBH")).toBe("4. HHBH");
    expect(format(null)).toBe("");
  });
});
