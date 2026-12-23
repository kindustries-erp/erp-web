import { describe, expect, it } from "vitest";

import { moneyAccountOptions } from "./moneyAccountOptions";

const accounts = [
  {
    id: "1",
    accountCode: "1111",
    accountName: "Tiền mặt",
    baseAccountId: null,
  },
  {
    id: "2",
    accountCode: "1111021",
    accountName: "Tiền mặt ĐT",
    baseAccountId: "1",
  },
  { id: "3", accountCode: "11211", accountName: "TCB", baseAccountId: null },
  { id: "4", account_code: "11212", account_name: "VCB" },
  { id: "5", accountCode: "131", accountName: "Phải thu", baseAccountId: null },
];

describe("moneyAccountOptions", () => {
  it("chỉ giữ TK gốc đúng đầu mã, bỏ TK con theo chi nhánh", () => {
    expect(moneyAccountOptions(accounts, "112")).toEqual([
      { value: "3", label: "11211 - TCB" },
      { value: "4", label: "11212 - VCB" },
    ]);
    expect(moneyAccountOptions(accounts, "111")).toEqual([
      { value: "1", label: "1111 - Tiền mặt" },
    ]);
  });

  it("nhận cả dạng { items }", () => {
    expect(moneyAccountOptions({ items: accounts }, "111")).toHaveLength(1);
    expect(moneyAccountOptions(null, "111")).toEqual([]);
  });
});
