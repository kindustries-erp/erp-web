import { expect, it } from "vitest";
import { copyCells } from "./copy-cells.helper";

it("bản sao nông: cùng ô, cùng thứ tự; sửa bản sao không đụng bản gốc", () => {
  const cells = { B1: { raw: "2" }, A1: { raw: "1" } };
  const copy = copyCells(cells);
  expect(Object.entries(copy)).toEqual(Object.entries(cells));
  expect(copy.B1).toBe(cells.B1);
  copy.C1 = { raw: "3" };
  delete copy.A1;
  expect(Object.keys(cells)).toEqual(["B1", "A1"]);
});
