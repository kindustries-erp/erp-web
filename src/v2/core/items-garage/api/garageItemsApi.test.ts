import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { emptyGarageItemForm } from "../domain/garageItem";
import { garageItemsV2Api, toGarageItemPayload } from "./garageItemsApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn() },
}));

describe("toGarageItemPayload", () => {
  it("cắt khoảng trắng, gửi giá bán và giá mua dạng số", () => {
    expect(
      toGarageItemPayload({
        ...emptyGarageItemForm(),
        itemCode: " DV-1 ",
        itemName: " Thay dầu ",
        unit: " Lần ",
        itemType: "DV",
        itemGroup: " dv-s ",
        unitPrice: 150000,
        purchasePrice: 90000,
      }),
    ).toEqual({
      itemCode: "DV-1",
      itemName: "Thay dầu",
      unit: "Lần",
      itemType: "DV",
      itemGroup: "dv-s",
      isOutsourced: false,
      unitPrice: 150000,
      purchasePrice: 90000,
      inventoryAccountId: null,
      revenueAccountId: null,
      cogsAccountId: null,
    });
  });

  it("mã trống thì không gửi; cờ GCN chỉ gửi với loại DV", () => {
    const form = {
      ...emptyGarageItemForm(),
      itemName: "Sơn",
      itemType: "DV",
      isOutsourced: true,
    };
    const payload = toGarageItemPayload(form);
    expect(payload.itemCode).toBeUndefined();
    expect(payload.isOutsourced).toBe(true);
    expect(toGarageItemPayload({ ...form, itemType: "PT" }).isOutsourced).toBe(
      false,
    );
  });

  it("nhóm và đơn giá trống thì gửi null để xóa giá trị đang lưu", () => {
    const payload = toGarageItemPayload({
      ...emptyGarageItemForm(),
      itemCode: "PT-1",
      itemName: "Lọc dầu",
    });
    expect(payload).toMatchObject({
      itemGroup: null,
      unitPrice: null,
      purchasePrice: null,
    });
    expect(payload.unit).toBeUndefined();
    expect(payload.itemType).toBeUndefined();
  });
});

describe("garageItemsV2Api.list", () => {
  beforeEach(() => vi.clearAllMocks());

  it("đọc tổng số dòng từ `pagination` của response v2", async () => {
    vi.mocked(v2HttpClient.get).mockResolvedValue({
      data: {
        items: [{ id: "a", itemCode: "PT-1", itemName: "Lọc dầu" }],
        pagination: { page: 1, pageSize: 20, total: 42, totalPages: 3 },
        summaries: {},
      },
    });
    const query = {
      page: 1,
      pageSize: 20,
      search: "",
      sorts: [],
      columnFilters: {},
      columnSearch: {},
      columnOperators: {},
      dateRanges: {},
    } as unknown as V2TableQuery;

    const result = await garageItemsV2Api.list(query);

    expect(result.total).toBe(42);
    expect(result.items).toHaveLength(1);
  });
});
