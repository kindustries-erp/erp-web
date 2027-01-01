import { describe, expect, it, vi } from "vitest";
import type { ReconciliationQuickFilters } from "../types/reconciliationUi.types";
import { reconciliationChips } from "./reconciliationChips.rule";

const chipsOf = (
  ui: Partial<ReconciliationQuickFilters>,
  fillable = true,
  scoped = false,
) => {
  const setUi = vi.fn();
  const chips = reconciliationChips({
    fillable,
    scoped,
    ui: {
      query: "",
      verdict: "all",
      edited: false,
      documents: "year",
      ...ui,
    },
    setUi,
    k: (key) => key,
  });
  return { chips, setUi, ids: chips.map((c) => c.id) };
};

describe("reconciliationChips", () => {
  it("không lọc gì thì không có nhãn", () => {
    expect(chipsOf({ query: "  " }).ids).toEqual([]);
  });

  it("ô tìm và Hàng đã sửa; Hàng đã sửa thay cho Kết luận", () => {
    const { chips, ids, setUi } = chipsOf({
      query: " A1 ",
      edited: true,
      verdict: "missing",
    });
    expect(ids).toEqual(["query", "edited"]);
    expect(chips[0].summary).toBe('"A1"');
    chips[1].onRemove();
    expect(setUi).toHaveBeenCalledWith({ edited: false });
  });

  it("Trong kỳ chỉ hiện ở sheet chứng từ; lọc của sheet Đối soát không hiện ở đó", () => {
    expect(chipsOf({ documents: "period" }).ids).toEqual([]);
    const { chips, ids, setUi } = chipsOf(
      { documents: "period", edited: true },
      false,
      true,
    );
    expect(ids).toEqual(["documents"]);
    chips[0].onRemove();
    expect(setUi).toHaveBeenCalledWith({ documents: "year" });
  });
});
