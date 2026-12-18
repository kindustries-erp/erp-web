import { describe, expect, it } from "vitest";
import { taxCodeFromPortalUsername } from "./originalPdf.helper";

describe("taxCodeFromPortalUsername", () => {
  it("bỏ hậu tố chi nhánh của tài khoản Cổng", () => {
    expect(taxCodeFromPortalUsername("0318334886-003")).toBe("0318334886");
    expect(taxCodeFromPortalUsername(" 0101234567 ")).toBe("0101234567");
    expect(taxCodeFromPortalUsername(null)).toBe("");
  });
});
