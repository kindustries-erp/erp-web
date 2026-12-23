import { describe, expect, it } from "vitest";
import {
  CASHFLOW_CLASSIFICATION_VALUES,
  CASHFLOW_PURPOSE_VALUES,
  CASHFLOW_PURPOSES_BY_CLASSIFICATION,
  b03CodeOf,
  classificationOf,
  isPurposeAllowed,
  isPurposeAllowedForDirection,
  purposesForDirection,
} from "./cashflowAttributes";

describe("cashflowAttributes", () => {
  it("mọi mục đích đều thuộc ít nhất một phân loại", () => {
    const covered = new Set(
      Object.values(CASHFLOW_PURPOSES_BY_CLASSIFICATION).flat(),
    );
    expect([...covered].sort()).toEqual([...CASHFLOW_PURPOSE_VALUES].sort());
  });

  it("mỗi phân loại đều có danh sách mục đích", () => {
    for (const classification of CASHFLOW_CLASSIFICATION_VALUES) {
      expect(
        CASHFLOW_PURPOSES_BY_CLASSIFICATION[classification].length,
      ).toBeGreaterThan(0);
    }
  });

  it("không có mục đích trùng trong cùng một phân loại", () => {
    for (const purposes of Object.values(CASHFLOW_PURPOSES_BY_CLASSIFICATION)) {
      expect(new Set(purposes).size).toBe(purposes.length);
    }
  });

  it("mục đích rỗng luôn hợp lệ", () => {
    expect(isPurposeAllowed(null, null)).toBe(true);
    expect(isPurposeAllowed("OPERATING", undefined)).toBe(true);
  });

  it("mục đích có nhưng chưa có phân loại thì không hợp lệ", () => {
    expect(isPurposeAllowed(null, "SALARY")).toBe(false);
  });

  it("chỉ hợp lệ khi thuộc đúng phân loại", () => {
    expect(isPurposeAllowed("OPERATING", "SALARY")).toBe(true);
    expect(isPurposeAllowed("INVESTING", "SALARY")).toBe(false);
  });
});

describe("catalog mục đích theo B03", () => {
  it("nhóm suy ra từ mục đích", () => {
    expect(classificationOf("INTEREST_EXPENSE")).toBe("OPERATING");
    expect(classificationOf("DIVIDEND_PAID")).toBe("FINANCING");
    expect(classificationOf("LENDING")).toBe("INVESTING");
    expect(classificationOf("TAX")).toBeNull();
    expect(classificationOf(null)).toBeNull();
  });

  it("mã B03 theo chiều; sai chiều hoặc chuyển nội bộ thì null", () => {
    expect(b03CodeOf("LOAN", "IN")).toBe("33");
    expect(b03CodeOf("LOAN", "OUT")).toBe("34");
    expect(b03CodeOf("SALARY", "IN")).toBeNull();
    expect(b03CodeOf("INTERNAL_TRANSFER", "OUT")).toBeNull();
  });

  it("lọc mục đích theo chiều", () => {
    const inbound = purposesForDirection("IN");
    expect(inbound).toContain("CUSTOMER_PAYMENT");
    expect(inbound).toContain("INTERNAL_TRANSFER");
    expect(inbound).not.toContain("INTEREST_EXPENSE");
    expect(purposesForDirection("OUT")).not.toContain("CUSTOMER_PAYMENT");
    expect(purposesForDirection(null)).toHaveLength(
      CASHFLOW_PURPOSE_VALUES.length,
    );
    expect(isPurposeAllowedForDirection(null, "IN")).toBe(true);
  });
});
