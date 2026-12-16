import { describe, expect, it } from "vitest";
import { emptyChartAccountForm } from "./chartAccount";
import {
  isChartAccountFormDirty,
  toChartAccountForm,
  validateChartAccountForm,
} from "./chartAccountRules";

describe("chartAccountRules", () => {
  it("báo trường bắt buộc theo thứ tự mã, tên, loại", () => {
    const form = emptyChartAccountForm();
    expect(validateChartAccountForm(form)).toBe("accountCode");
    form.accountCode = "642";
    expect(validateChartAccountForm(form)).toBe("accountName");
    form.accountName = "Chi phí quản lý";
    expect(validateChartAccountForm(form)).toBe("accountType");
    form.accountType = "EXPENSE";
    expect(validateChartAccountForm(form)).toBeNull();
  });

  it("chuyển bản ghi sang form và nhận ra thay đổi", () => {
    const form = toChartAccountForm({
      id: "a1",
      accountCode: "642",
      accountName: "Chi phí quản lý",
      accountType: "EXPENSE",
      parentId: null,
      description: null,
      isActive: false,
    });
    expect(form.description).toBe("");
    expect(form.isActive).toBe(false);
    expect(isChartAccountFormDirty(form, { ...form })).toBe(false);
    expect(isChartAccountFormDirty({ ...form, isActive: true }, form)).toBe(
      true,
    );
  });
});
