import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { emptyGarageItemGroupForm } from "../domain/garageItemGroup";
import {
  garageItemGroupsV2Api,
  toGarageItemGroupPayload,
} from "./garageItemGroupsApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), patch: vi.fn() },
}));

describe("garageItemGroupsV2Api", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chuẩn hóa mã nhóm chữ hoa, tài khoản trống gửi null", () => {
    expect(
      toGarageItemGroupPayload({
        ...emptyGarageItemGroupForm(),
        groupCode: " vt-pt ",
        groupName: " Phụ tùng ",
        inventoryAccountId: "a1",
      }),
    ).toEqual({
      groupCode: "VT-PT",
      groupName: "Phụ tùng",
      inventoryAccountId: "a1",
      revenueAccountId: null,
      cogsAccountId: null,
      isActive: true,
    });
  });

  it("tải toàn bộ nhóm trong một trang", async () => {
    vi.mocked(v2HttpClient.get).mockResolvedValue({
      data: { items: [{ id: "g1" }] },
    });
    await expect(garageItemGroupsV2Api.list()).resolves.toEqual([{ id: "g1" }]);
    expect(v2HttpClient.get).toHaveBeenCalledWith(
      "/api/v2/items-garage/groups",
      { params: { page: 1, pageSize: 200 } },
    );
  });

  it("cập nhật gọi PATCH theo id", async () => {
    vi.mocked(v2HttpClient.patch).mockResolvedValue({
      data: { data: { id: "g1" } },
    });
    await garageItemGroupsV2Api.update("g1", emptyGarageItemGroupForm());
    expect(v2HttpClient.patch).toHaveBeenCalledWith(
      "/api/v2/items-garage/groups/g1",
      expect.objectContaining({ isActive: true }),
    );
  });
});
