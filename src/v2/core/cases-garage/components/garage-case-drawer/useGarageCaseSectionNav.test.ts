import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { V2SectionStatus } from "@/v2/shared/components/molecules/v2-section-nav";
import { useGarageCaseSectionNav } from "./useGarageCaseSectionNav";

const progress = {
  headerDone: true,
  quoteDone: false,
  linesCount: 1,
};

describe("useGarageCaseSectionNav", () => {
  it("gộp các section cùng hàng: khách hàng + xe, bảo hiểm + báo giá", () => {
    const { result } = renderHook(() => useGarageCaseSectionNav(progress));
    expect(result.current.items.map((i) => i.key)).toEqual([
      "customer",
      "lines",
      "insurance",
      "summary",
    ]);
    expect(result.current.items[2].label).toBe("Bảo hiểm & báo giá");
    expect(result.current.items[0]).toMatchObject({
      label: "Thông tin khách hàng & xe",
      status: V2SectionStatus.COMPLETE,
    });
  });

  it("đang nhập: đầu phiếu có lỗi thì bước khách hàng & xe báo lỗi", () => {
    const { result } = renderHook(() =>
      useGarageCaseSectionNav(
        { ...progress, headerDone: false, headerError: true },
        true,
      ),
    );
    expect(result.current.items[0].status).toBe(V2SectionStatus.ERROR);
  });

  it("chưa có tiến độ thì không có bước nào", () => {
    const { result } = renderHook(() => useGarageCaseSectionNav());
    expect(result.current.items).toEqual([]);
  });
});
