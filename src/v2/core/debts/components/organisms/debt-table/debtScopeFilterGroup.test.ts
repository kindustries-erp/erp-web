import { describe, expect, it, vi } from "vitest";
import { buildDebtScopeFilterGroup } from "./debtScopeFilterGroup";

const t = ((key: string) => key) as never;

describe("buildDebtScopeFilterGroup", () => {
  it("có hai lựa chọn, khóa gốc là Tất cả", () => {
    const group = buildDebtScopeFilterGroup(t, "outstanding", vi.fn());
    expect(group.items.map((i) => i.key)).toEqual(["outstanding", "all"]);
    expect(group.items[0].label).toBe("v2.debts.scope.outstanding");
    expect(group.title).toBe("v2.debts.scopeTitle");
    expect(group.activeKey).toBe("outstanding");
    expect(group.allKey).toBe("all");
  });

  it("đổi lựa chọn gọi onChange, khóa lạ về mặc định", () => {
    const onChange = vi.fn();
    const group = buildDebtScopeFilterGroup(t, "all", onChange);
    group.onChange("all");
    group.onChange("bogus");
    expect(onChange.mock.calls).toEqual([["all"], ["outstanding"]]);
  });
});
