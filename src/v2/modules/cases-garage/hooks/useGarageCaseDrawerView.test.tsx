import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  GarageCaseDetailView,
  GarageCaseDrawerSection,
} from "@/v2/core/cases-garage";
import { useGarageCaseDrawerView } from "./useGarageCaseDrawerView";
import { GarageCaseDrawerTab } from "./useGarageCaseOpenParam";

const render = (openTab: GarageCaseDrawerTab) =>
  renderHook(({ id, tab }) => useGarageCaseDrawerView(id, tab), {
    initialProps: { id: "case-1", tab: openTab },
  });

describe("useGarageCaseDrawerView", () => {
  it("openTab=financials mở tab Chi tiết ở chế độ Tài chính", () => {
    const { result } = render(GarageCaseDrawerTab.FINANCIALS);
    expect(result.current.section).toBe(GarageCaseDrawerSection.DETAIL);
    expect(result.current.detailView).toBe(GarageCaseDetailView.FINANCIALS);
  });

  it("đổi phiếu đưa tab và chế độ xem về mặc định", () => {
    const { result, rerender } = render(GarageCaseDrawerTab.DETAIL);
    act(() => {
      result.current.setSection(GarageCaseDrawerSection.HISTORY);
      result.current.setDetailView(GarageCaseDetailView.LINKED_DOCS);
    });
    expect(result.current.section).toBe(GarageCaseDrawerSection.HISTORY);
    rerender({ id: "case-2", tab: GarageCaseDrawerTab.DETAIL });
    expect(result.current.section).toBe(GarageCaseDrawerSection.DETAIL);
    expect(result.current.detailView).toBe(GarageCaseDetailView.QUOTE);
  });
});
