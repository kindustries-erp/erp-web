import { describe, expect, it } from "vitest";

import { resolveEmployeeBranchScope } from "./employeeBranchScope";

const branches = [
  { id: "b1", code: "PQ", name: "Phổ Quang", branchNo: "01" },
  { id: "b2", code: "ĐT", name: "Đào Trí", branchNo: "02" },
  { id: "b3", code: "LVL", name: "Lê Văn Lương", branchNo: null },
];

describe("resolveEmployeeBranchScope", () => {
  it("nhận mã kèm số chi nhánh như sơ đồ công ty gọi, không phân biệt hoa thường", () => {
    expect(resolveEmployeeBranchScope(branches, "PQ01")).toEqual({
      id: "b1",
      label: "PQ · Phổ Quang",
    });
    expect(resolveEmployeeBranchScope(branches, "đt02")?.id).toBe("b2");
  });

  it("nhận mã chi nhánh hoặc id", () => {
    expect(resolveEmployeeBranchScope(branches, "LVL")?.id).toBe("b3");
    expect(resolveEmployeeBranchScope(branches, "b2")?.id).toBe("b2");
  });

  it("không có tham số hoặc không khớp thì không lọc", () => {
    expect(resolveEmployeeBranchScope(branches, null)).toBeNull();
    expect(resolveEmployeeBranchScope(branches, "  ")).toBeNull();
    expect(resolveEmployeeBranchScope(branches, "HN09")).toBeNull();
  });
});
