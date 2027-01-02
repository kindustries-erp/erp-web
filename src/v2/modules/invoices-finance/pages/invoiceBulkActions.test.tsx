import { describe, expect, it, vi } from "vitest";
import { buildInvoiceBulkActions } from "./invoiceBulkActions";

const setup = (selected: string[], canUpdate = true) => {
  const onCategorize = vi.fn();
  const onCompare = vi.fn();
  const items = buildInvoiceBulkActions({
    t: (key, fallback) => fallback ?? key,
    canUpdate,
    selected,
    onCategorize,
    onCompare,
  }).flatMap((group) => group.items);
  const find = (key: string) => items.find((item) => item.key === key);
  return { onCategorize, onCompare, find };
};

describe("buildInvoiceBulkActions", () => {
  it("Mục đích nhận đúng các hóa đơn đang chọn, kể cả một dòng hoặc nhiều hơn ba dòng", () => {
    for (const ids of [["a"], ["a", "b", "c", "d"]]) {
      const { find, onCategorize } = setup(ids);
      const item = find("categorize-selected");
      expect(item?.label).toBe("Đặt mục đích hóa đơn");
      expect(item?.disabled).toBeFalsy();
      item?.onClick?.();
      expect(onCategorize).toHaveBeenCalledWith(ids);
    }
  });

  it("không có quyền sửa thì không có Mục đích, vẫn so sánh được", () => {
    const { find, onCompare } = setup(["a", "b"], false);
    expect(find("categorize-selected")).toBeUndefined();
    find("compare-selected")?.onClick?.();
    expect(onCompare).toHaveBeenCalledWith(["a", "b"]);
  });

  it("So sánh bị khóa khi chọn ít hơn 2 hoặc nhiều hơn 3 hóa đơn", () => {
    expect(setup(["a"]).find("compare-selected")?.disabled).toBe(true);
    expect(setup(["a", "b", "c"]).find("compare-selected")?.disabled).toBe(
      false,
    );
    expect(setup(["a", "b", "c", "d"]).find("compare-selected")?.disabled).toBe(
      true,
    );
  });
});
