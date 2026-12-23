import { describe, expect, it } from "vitest";
import { isBranchNoValid, toBranchNoPayload } from "./branchNo.helper";

describe("mã số chi nhánh", () => {
  it("bắt buộc đúng 2 chữ số, ô trống không hợp lệ", () => {
    expect(isBranchNoValid("")).toBe(false);
    expect(isBranchNoValid("01")).toBe(true);
    expect(isBranchNoValid("1")).toBe(false);
    expect(isBranchNoValid("A1")).toBe(false);
  });

  it("chỉ gửi branchNo khi giá trị đổi", () => {
    expect(toBranchNoPayload("01", "01")).toEqual({});
    expect(toBranchNoPayload("02", "01")).toEqual({ branchNo: "02" });
    expect(toBranchNoPayload("03", null)).toEqual({ branchNo: "03" });
  });
});
