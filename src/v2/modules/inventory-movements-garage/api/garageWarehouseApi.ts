import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { StockWarehouseApi } from "@/v2/core/inventory-movements";

const WAREHOUSES = "/api/v2/warehouses-garage";
const ITEM_WAREHOUSES =
  "/api/v2/inventory-movements-garage-ledger/item-warehouses";
/** Số kho ít (vài kho mỗi chi nhánh) nên tải một lần, lọc ở client */
const PAGE_SIZE = 200;

/** Danh mục kho Garage và phân bổ một mã hàng theo kho */
export const garageWarehouseApi: StockWarehouseApi = {
  list: async () =>
    (await v2HttpClient.get(WAREHOUSES, { params: { pageSize: PAGE_SIZE } }))
      .data.items,
  ofItem: async (itemCode) =>
    (await v2HttpClient.get(ITEM_WAREHOUSES, { params: { itemCode } })).data
      .items,
  create: async (payload) =>
    (await v2HttpClient.post(WAREHOUSES, payload)).data.data,
  update: async (id, payload) =>
    (await v2HttpClient.patch(`${WAREHOUSES}/${id}`, payload)).data.data,
  remove: async (id) => {
    await v2HttpClient.delete(`${WAREHOUSES}/${id}`);
  },
};
