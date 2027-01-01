import { describe, expect, it } from "vitest";
import type { ReconciliationChange } from "../types/reconciliation.types";
import type {
  ReconciliationReview,
  ReconciliationReviewRow,
} from "../types/reconciliationReview.types";
import { countWarnings, defaultSelection } from "./reconciliationChange.rule";
import {
  defaultExpandedGroups,
  filterReview,
  reviewRelinkKind,
  reviewRowSelectable,
  reviewTabCounts,
  rowsToChangeIds,
  selectedRowIds,
} from "./reconciliationReview.rule";

const row = (
  id: string,
  status: ReconciliationReviewRow["status"],
  changeIds: string[] = [],
): ReconciliationReviewRow => ({
  id,
  sheet: "RECON",
  rowNumber: 1,
  status,
  changeIds,
  cells: {},
  current: null,
  messages: [],
});

const change = (id: string, over: Partial<ReconciliationChange> = {}) =>
  ({
    id,
    kind: "CREATE",
    entityCode: "",
    linkCode: null,
    field: null,
    before: null,
    after: null,
    current: null,
    beforeLabel: null,
    afterLabel: null,
    currentLabel: null,
    conflict: false,
    ...over,
  }) as ReconciliationChange;

const review: ReconciliationReview = {
  groups: [
    {
      key: "g1",
      code: "A",
      title: "",
      subtitle: "",
      amount: null,
      unresolved: false,
      counts: { error: 0, warning: 1, change: 2 },
      rows: [
        row("r1", "CREATE", ["c1"]),
        row("r2", "LINK", ["l1", "m1"]),
        row("r3", "WARNING", ["c3"]),
        row("r4", "UNCHANGED"),
      ],
    },
    {
      key: "g2",
      code: "B",
      title: "",
      subtitle: "",
      amount: null,
      unresolved: false,
      counts: { error: 1, warning: 0, change: 1 },
      rows: [row("r5", "ERROR", ["m2"]), row("r6", "MISSING", ["x1"])],
    },
  ],
  counts: {
    groups: 2,
    rows: 6,
    error: 1,
    warning: 1,
    create: 1,
    link: 1,
    mismatch: 0,
    missing: 1,
    unchanged: 1,
  },
};

const changes = [
  change("c1"),
  change("l1", { kind: "LINK_ADD" }),
  change("m1", { kind: "MISMATCH", selectable: false }),
  change("c3", { conflict: true, warning: "Mã dòng tiền không tồn tại" }),
  change("m2", { kind: "MISMATCH", selectable: false }),
  change("x1", { kind: "MISSING", selectable: false }),
];

describe("reconciliationReview", () => {
  it("dòng cảnh báo chọn được nhưng không chọn sẵn; dòng lỗi, mất, không đổi chỉ xem", () => {
    expect(defaultSelection(changes)).toEqual(["c1", "l1"]);
    expect(
      review.groups
        .flatMap((g) => g.rows)
        .filter(reviewRowSelectable)
        .map((r) => r.id),
    ).toEqual(["r1", "r2", "r3"]);
    expect(countWarnings(changes, ["c1", "c3"])).toBe(1);
  });

  it("chọn dòng ↔ chọn thay đổi, bỏ phần chỉ xem", () => {
    expect(rowsToChangeIds(review, ["r2", "r3", "r5"], changes)).toEqual([
      "l1",
      "c3",
    ]);
    expect(selectedRowIds(review, ["c1", "l1", "m2"])).toEqual(["r1", "r2"]);
  });

  it("lọc theo tab, đếm tab và mở sẵn nhóm có lỗi hoặc cảnh báo", () => {
    expect(filterReview(review, "error").map((g) => g.key)).toEqual(["g2"]);
    expect(
      filterReview(review, "change").flatMap((g) => g.rows.map((r) => r.id)),
    ).toEqual(["r1", "r2", "r6"]);
    expect(filterReview(review, "all")).toBe(review.groups);
    expect(reviewTabCounts(review)).toEqual({
      all: 6,
      error: 1,
      warning: 1,
      change: 3,
      unchanged: 1,
    });
    expect(defaultExpandedGroups(review)).toEqual(["g1", "g2"]);
  });
});

describe("reviewRelinkKind", () => {
  const change = (id: string, kind: string) =>
    ({ id, kind }) as ReconciliationChange;
  const changes = [
    change("add", "LINK_ADD"),
    change("swap", "LINK_CHANGE"),
    change("drop", "LINK_REMOVE"),
  ];

  it("phân biệt gắn mới, đổi, gỡ và dòng có nhiều việc", () => {
    const kind = (...ids: string[]) =>
      reviewRelinkKind(row("r", "LINK", ids), changes);
    expect(kind("add")).toBeUndefined();
    expect(kind("swap")).toBe("LINK_CHANGE");
    expect(kind("drop")).toBe("LINK_REMOVE");
    expect(kind("add", "drop")).toBe("LINK_MIXED");
  });

  it("nhóm có gỡ chứng từ thì mở sẵn dù không có cảnh báo", () => {
    const clean = {
      ...review,
      groups: [
        {
          ...review.groups[0],
          counts: { error: 0, warning: 0, change: 1 },
          rows: [row("r", "LINK", ["drop"])],
        },
      ],
    };
    expect(defaultExpandedGroups(clean)).toEqual([]);
    expect(defaultExpandedGroups(clean, changes)).toEqual(["g1"]);
  });
});
