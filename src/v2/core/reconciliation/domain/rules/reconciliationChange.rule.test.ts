import { describe, expect, it } from "vitest";
import type { ReconciliationChange } from "../types/reconciliation.types";
import {
  changeValue,
  countConflicts,
  defaultSelection,
} from "./reconciliationChange.rule";

const change = (over: Partial<ReconciliationChange>): ReconciliationChange => ({
  id: "a",
  kind: "LINK_ADD",
  entityCode: "BNK-1",
  linkCode: "HD-1",
  field: null,
  before: "0.00",
  after: "1000.00",
  current: "0.00",
  beforeLabel: null,
  afterLabel: null,
  currentLabel: null,
  conflict: false,
  ...over,
});

describe("reconciliationChange", () => {
  it("không chọn sẵn mục xung đột và đếm mục xung đột đã chọn", () => {
    const changes = [change({}), change({ id: "b", conflict: true })];
    expect(defaultSelection(changes)).toEqual(["a"]);
    expect(countConflicts(changes, ["a"])).toBe(0);
    expect(countConflicts(changes, ["a", "b"])).toBe(1);
  });

  it("số tiền định dạng, ô chữ dùng nhãn", () => {
    expect(changeValue(change({}), "after", (v) => `${v}đ`)).toBe("1000đ");
    const field = change({
      kind: "FIELD",
      after: "p1",
      afterLabel: "Công ty A",
    });
    expect(changeValue(field, "after", String)).toBe("Công ty A");
    expect(
      changeValue({ ...field, before: null }, "before", String),
    ).toBeNull();
  });
});
