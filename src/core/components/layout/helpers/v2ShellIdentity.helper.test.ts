import { describe, expect, it } from "vitest";
import {
  getShellDisplayName,
  getShellInitials,
} from "./v2ShellIdentity.helper";

describe("getShellDisplayName", () => {
  it("ưu tiên họ tên nhân viên", () => {
    expect(
      getShellDisplayName({ fullName: "Trần Minh", email: "a@x.com" }, "Admin"),
    ).toBe("Trần Minh");
  });

  it("rơi xuống email nhân viên rồi email hồ sơ, cuối cùng là fallback", () => {
    expect(getShellDisplayName({ email: "e@x.com" }, "Admin")).toBe("e@x.com");
    expect(getShellDisplayName({ profileEmail: "p@x.com" }, "Admin")).toBe(
      "p@x.com",
    );
    expect(getShellDisplayName({}, "Admin")).toBe("Admin");
  });
});

describe("getShellInitials", () => {
  it("lấy chữ cái đầu của tối đa hai từ cuối", () => {
    expect(getShellInitials("Nguyễn Văn An")).toBe("VA");
    expect(getShellInitials("Admin")).toBe("A");
  });

  it("bỏ khoảng trắng thừa", () => {
    expect(getShellInitials("  Lê   Hoa ")).toBe("LH");
  });
});
