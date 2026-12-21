import { describe, expect, it } from "vitest";
import { isBranchNoValid, toBranchNoPayload } from "./branchNo.helper";

describe("mã số chi nhánh", () => {
  it("nhận ô trống hoặc đúng 2 chữ số", () => {
    expect(isBranchNoValid("")).toBe(true);
    expect(isBranchNoValid("01")).toBe(true);
    expect(isBranchNoValid("1")).toBe(false);
    expect(isBranchNoValid("A1")).toBe(false);
  });

  it("chỉ gửi branchNo khi giá trị đổi; xóa thì gửi null", () => {
    expect(toBranchNoPayload("01", "01")).toEqual({});
    expect(toBranchNoPayload("", null)).toEqual({});
    expect(toBranchNoPayload("02", "01")).toEqual({ branchNo: "02" });
    expect(toBranchNoPayload("", "01")).toEqual({ branchNo: null });
  });
});
