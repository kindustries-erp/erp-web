import { describe, expect, it } from "vitest";
import { employeeStatusConfirmMessage } from "./employeeStatusConfirm";

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("employeeStatusConfirmMessage", () => {
  it("nghỉ việc khi có tài khoản liên kết thì báo tài khoản sẽ bị khóa", () => {
    expect(
      employeeStatusConfirmMessage(
        t,
        { linkedUser: { id: "u1", email: "a@x.vn" } },
        false,
      ),
    ).toContain("Tài khoản đăng nhập liên kết sẽ bị khóa");
  });

  it("nghỉ việc khi chưa liên kết thì câu hỏi thường", () => {
    expect(employeeStatusConfirmMessage(t, { linkedUser: null }, false)).toBe(
      "Chuyển nhân viên này sang nghỉ việc?",
    );
  });

  it("đi làm lại không nhắc tới tài khoản", () => {
    expect(
      employeeStatusConfirmMessage(
        t,
        { linkedUser: { id: "u1", email: "a@x.vn" } },
        true,
      ),
    ).toBe("Chuyển nhân viên này sang đang làm?");
  });
});
