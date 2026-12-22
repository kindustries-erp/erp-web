import { describe, expect, it } from "vitest";
import {
  emptyGarageItemGroupForm,
  toGarageItemGroupForm,
  validateGarageItemGroupForm,
} from "./garageItemGroup";

describe("garageItemGroup", () => {
  it("mã nhóm sai định dạng hoặc thiếu tên thì báo đúng trường", () => {
    const form = emptyGarageItemGroupForm();
    expect(validateGarageItemGroupForm(form)).toBe("groupCode");
    expect(validateGarageItemGroupForm({ ...form, groupCode: "VT PT" })).toBe(
      "groupCode",
    );
    expect(validateGarageItemGroupForm({ ...form, groupCode: "VT-PT" })).toBe(
      "groupName",
    );
    expect(
      validateGarageItemGroupForm({
        ...form,
        groupCode: "VT-PT",
        groupName: "Phụ tùng",
      }),
    ).toBeNull();
  });

  it("nạp form từ nhóm, tài khoản thiếu thành null", () => {
    expect(
      toGarageItemGroupForm({
        id: "g1",
        groupCode: "PT",
        groupName: "Phụ tùng",
        isActive: false,
        inventoryAccountId: "a1",
        revenueAccountId: null,
        cogsAccountId: null,
      }),
    ).toEqual({
      groupCode: "PT",
      groupName: "Phụ tùng",
      isActive: false,
      inventoryAccountId: "a1",
      revenueAccountId: null,
      cogsAccountId: null,
    });
  });
});
