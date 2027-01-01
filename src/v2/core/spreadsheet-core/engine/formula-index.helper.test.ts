import { describe, expect, it } from "vitest";
import type { CellScalarValue } from "../domain/types/spreadsheet.types";
import { exactPosition, matchingPositions } from "./formula-index.helper";
import { matchesCriteria } from "./formula-values.helper";

const SAMPLE: CellScalarValue[] = [
  "PDV-1",
  "pdv-1",
  null,
  "",
  0,
  5,
  "5",
  5.5,
  true,
  "TRUE",
  "a b",
];
/** Đủ dài để dùng bảng tra. */
const LONG = Array.from({ length: 8 }, () => SAMPLE).flat();
const scan = (values: CellScalarValue[], criteria: CellScalarValue) =>
  values.flatMap((v, i) => (matchesCriteria(v, criteria) ? [i] : []));

describe("bảng tra của công thức", () => {
  it.each([
    "PDV-1",
    " pdv-1 ",
    "",
    null,
    0,
    5,
    "5",
    "không có",
    99,
    ">1",
    "<>5",
    "=5",
    true,
  ])("điều kiện %j cho cùng kết quả như dò từng ô", (criteria) => {
    expect(matchingPositions(LONG.length, [[LONG, criteria]])).toEqual(
      scan(LONG, criteria),
    );
  });

  it("nhiều điều kiện: lấy phần giao, giữ thứ tự", () => {
    const side = LONG.map((_, i) => (i % 2 ? "Thu" : "Chi"));
    expect(
      matchingPositions(LONG.length, [
        [LONG, "pdv-1"],
        [side, "Thu"],
      ]),
    ).toEqual(scan(LONG, "pdv-1").filter((i) => i % 2));
  });

  it("dò chính xác: số chỉ khớp số, chữ không phân biệt hoa thường, lấy ô đầu", () => {
    for (const values of [SAMPLE, LONG]) {
      expect(exactPosition(values, "PDV-1")).toBe(0);
      expect(exactPosition(values, 5)).toBe(5);
      expect(exactPosition(values, "5")).toBe(6);
      expect(exactPosition(values, "x")).toBe(-1);
    }
  });
});
