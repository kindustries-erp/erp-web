import { describe, expect, it } from "vitest";
import type { SheetGridColumn } from "../types/sheetGrid.types";
import {
  arrangeColumns,
  moveColumnKeys,
  orderColumns,
  stepTarget,
  zoneBands,
} from "./sheetLayout.rule";

const columns: SheetGridColumn[] = ["a", "b", "c", "d"].map((key, i) => ({
  key,
  header: key,
  width: 1,
  format: "text",
  required: i === 0,
  pinned: i < 2,
}));
const keys = (list: SheetGridColumn[]) => list.map((c) => c.key).join("");

describe("sheetLayout.rule", () => {
  it("thứ tự đã lưu; cột mới đứng sau cột trước nó, cột không còn thì bỏ", () => {
    expect(keys(orderColumns(columns, ["d", "a", "b", "x"]))).toBe("dabc");
    expect(keys(orderColumns(columns, ["c", "b"]))).toBe("acdb");
    expect(keys(orderColumns(columns))).toBe("abcd");
  });

  it("ẩn, chữ cột theo vị trí mới, cố định đếm cả cột ẩn; cột bắt buộc không ẩn được", () => {
    const { visible, hidden } = arrangeColumns(columns, {
      order: ["b", "a", "c", "d"],
      hidden: ["a", "b"],
    });
    expect(visible.map((c) => [c.key, c.position, c.pinned])).toEqual([
      ["a", 1, true],
      ["c", 2, false],
      ["d", 3, false],
    ]);
    expect(keys(hidden)).toBe("b");
    expect(arrangeColumns(columns, { pinned: 0 }).visible[0].pinned).toBe(
      false,
    );
  });

  it("dời khối cột, giữ thứ tự trong khối", () => {
    const order = ["a", "b", "c", "d"];
    expect(moveColumnKeys(order, ["c", "b"], null)).toEqual([..."adbc"]);
    expect(moveColumnKeys(order, ["d"], "a")).toEqual([..."dabc"]);
    expect(moveColumnKeys(order, ["b", "c"], "c")).toBe(order);
  });

  it("qua trái, qua phải một cột; sát mép thì không dời", () => {
    expect(stepTarget(columns, 1, 2, "left")).toBe("a");
    expect(stepTarget(columns, 0, 1, "left")).toBeUndefined();
    expect(stepTarget(columns, 0, 1, "right")).toBe("d");
    expect(stepTarget(columns, 1, 2, "right")).toBeNull();
    expect(stepTarget(columns, 2, 3, "right")).toBeUndefined();
  });

  it("cột ẩn sẵn: hiện được, và giữ hiện sau khi người dùng đã chọn", () => {
    const list = columns.map((c) => ({ ...c, hiddenByDefault: c.key === "d" }));
    expect(keys(arrangeColumns(list, {}).visible)).toBe("abc");
    expect(keys(arrangeColumns(list, { hidden: [] }).visible)).toBe("abcd");
  });

  it("chia khu vực quanh cột điền; dải tách ở mép cột ghim", () => {
    const fills: SheetGridColumn[] = columns.map((c) => ({
      ...c,
      tone: c.key === "c" ? "fill" : undefined,
    }));
    const bands = (pinned: string) =>
      zoneBands(arrangeColumns(fills, {}).visible, (key) =>
        pinned.includes(key),
      ).map((b) => `${b.zone}${b.span}${b.labelled ? "" : "-"}`);
    expect(bands("ab")).toEqual(["info2", "fill1", "calc1"]);
    expect(bands("a")).toEqual(["info1-", "info1", "fill1", "calc1"]);
    expect(zoneBands(arrangeColumns(columns, {}).visible, () => false)).toEqual(
      [],
    );
  });
});
