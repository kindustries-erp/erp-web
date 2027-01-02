import { describe, expect, it } from "vitest";
import {
  applyRoleBranchScope,
  areRoleBranchScopesEqual,
  extractRoleBranchScope,
  hasUnscopedPermission,
  uniformRoleBranchScope,
} from "./roleBranchScope";

describe("phạm vi chi nhánh của vai trò", () => {
  it("đọc chi nhánh từ conditions, gộp theo tài nguyên, bỏ tài nguyên không dùng chung bảng", () => {
    expect(
      extractRoleBranchScope({
        "invoices|read": { branchIds: ["dt"] },
        "invoices|update": { branchIds: ["dt", "pq"] },
        "garage|read": { branchIds: ["dt"] },
        "employees|read": { other: 1 },
      }),
    ).toEqual({ invoices: ["dt", "pq"] });
  });

  it("ghi chi nhánh vào mọi dòng của tài nguyên, giữ điều kiện khác", () => {
    const out = applyRoleBranchScope(
      [
        { resource: "invoices", action: "read" },
        { resource: "invoices", action: "update", conditions: { x: 1 } },
        { resource: "garage", action: "read" },
      ],
      { invoices: ["dt"] },
    );
    expect(out).toEqual([
      {
        resource: "invoices",
        action: "read",
        conditions: { branchIds: ["dt"] },
      },
      {
        resource: "invoices",
        action: "update",
        conditions: { x: 1, branchIds: ["dt"] },
      },
      { resource: "garage", action: "read" },
    ]);
  });

  it("bỏ chọn chi nhánh thì gỡ branchIds (về toàn công ty)", () => {
    expect(
      applyRoleBranchScope(
        [
          {
            resource: "employees",
            action: "read",
            conditions: { branchIds: ["dt"] },
          },
        ],
        {},
      ),
    ).toEqual([{ resource: "employees", action: "read" }]);
  });

  it("so sánh không phụ thuộc thứ tự", () => {
    expect(
      areRoleBranchScopesEqual(
        { invoices: ["a", "b"] },
        { invoices: ["b", "a"] },
      ),
    ).toBe(true);
    expect(areRoleBranchScopesEqual({ invoices: [] }, {})).toBe(true);
    expect(areRoleBranchScopesEqual({ invoices: ["a"] }, {})).toBe(false);
  });

  it("một phạm vi cho mọi tài nguyên dùng chung bảng, trống là toàn công ty", () => {
    const scope = uniformRoleBranchScope(["dt"]);
    expect(scope.fixed_assets).toEqual(["dt"]);
    expect(scope.procurement_orders).toEqual(["dt"]);
    expect(scope.garage).toBeUndefined();
    expect(uniformRoleBranchScope([])).toEqual({});
  });

  it("hasUnscopedPermission: còn tài nguyên dùng chung bảng chưa giới hạn thì true", () => {
    const list = [
      { resource: "payroll", action: "read" },
      { resource: "calendar_events", action: "read" },
    ];
    expect(hasUnscopedPermission(list, {})).toBe(true);
    expect(hasUnscopedPermission(list, { payroll: [] })).toBe(true);
    expect(hasUnscopedPermission(list, { payroll: ["dt"] })).toBe(false);
  });
});
