import { expect, it } from "vitest";
import { accountLabel, accountOptions } from "./v2AccountLabel";

it("xếp theo mã tài khoản kiểu chuỗi, mục chưa khai đứng cuối, trùng mã giữ thứ tự", () => {
  const items = [
    { value: "x", name: "Khác" },
    { value: "c", name: "Tạm ứng", account: "141" },
    { value: "b", name: "Phải thu khác", account: "1388" },
    { value: "a", name: "Khách trả", account: "131" },
    { value: "a2", name: "Hoàn tiền", account: "131" },
  ];
  const options = accountOptions(items, "chưa khai tài khoản");
  expect(options.map((o) => o.label)).toEqual([
    "131 - Khách trả",
    "131 - Hoàn tiền",
    "1388 - Phải thu khác",
    "141 - Tạm ứng",
    "Khác (chưa khai tài khoản)",
  ]);
  expect(options[0].aliases).toEqual(["Khách trả"]);
  expect(accountOptions(items)[4].label).toBe("Khác");
  expect(accountLabel(null, "Khác")).toBe("Khác");
});
