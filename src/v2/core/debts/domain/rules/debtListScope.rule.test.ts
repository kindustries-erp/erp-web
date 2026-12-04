import { describe, expect, it } from "vitest";
import {
  DEFAULT_DEBT_LIST_SCOPE,
  isDebtListScope,
  parseDebtListScope,
} from "./debtListScope.rule";

describe("debtListScope.rule", () => {
  it("mặc định chỉ hiện nhóm còn nợ", () => {
    expect(DEFAULT_DEBT_LIST_SCOPE).toBe("outstanding");
  });

  it("nhận đúng hai phạm vi", () => {
    expect(isDebtListScope("outstanding")).toBe(true);
    expect(isDebtListScope("all")).toBe(true);
    expect(isDebtListScope("paid")).toBe(false);
  });

  it("giá trị lạ trả về mặc định", () => {
    expect(parseDebtListScope("all")).toBe("all");
    expect(parseDebtListScope(undefined)).toBe("outstanding");
    expect(parseDebtListScope("x")).toBe("outstanding");
  });
});
