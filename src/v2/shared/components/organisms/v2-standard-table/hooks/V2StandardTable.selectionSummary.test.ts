import { describe, expect, it } from "vitest";
import { collectSelectedRows } from "./V2StandardTable.selectionSummary";

interface Row {
  id: string;
  amount: number;
}

const key = (row: Row) => row.id;
const page1: Row[] = [
  { id: "a", amount: 1 },
  { id: "b", amount: 2 },
];
const page2: Row[] = [
  { id: "c", amount: 3 },
  { id: "d", amount: 4 },
];

describe("collectSelectedRows", () => {
  it("lấy dòng của key đã chọn ở trang hiện tại", () => {
    const next = collectSelectedRows(new Map(), page1, key, ["a", "b"]);
    expect([...next.keys()]).toEqual(["a", "b"]);
  });

  it("giữ dòng đã chọn ở trang trước khi chuyển sang trang khác", () => {
    const afterPage1 = collectSelectedRows(new Map(), page1, key, ["a"]);
    const afterPage2 = collectSelectedRows(afterPage1, page2, key, ["a", "c"]);
    expect([...afterPage2.values()]).toEqual([
      { id: "a", amount: 1 },
      { id: "c", amount: 3 },
    ]);
  });

  it("bỏ khỏi cache key đã bỏ chọn", () => {
    const cache = collectSelectedRows(new Map(), page1, key, ["a", "b"]);
    const next = collectSelectedRows(cache, page2, key, ["b"]);
    expect([...next.keys()]).toEqual(["b"]);
  });

  it("bỏ qua key chưa từng thấy", () => {
    const next = collectSelectedRows(new Map(), page1, key, ["zzz"]);
    expect(next.size).toBe(0);
  });

  it("không sửa cache đầu vào", () => {
    const cache = new Map<string, Row>([["a", { id: "a", amount: 1 }]]);
    collectSelectedRows(cache, page2, key, ["c"]);
    expect([...cache.keys()]).toEqual(["a"]);
  });
});
