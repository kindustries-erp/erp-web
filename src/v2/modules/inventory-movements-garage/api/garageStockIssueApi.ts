import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { StockIssueApi } from "@/v2/core/inventory-movements";

const ISSUES = "/api/v2/inventory-movements-garage-issues";

/** Lệnh ghi phiếu xuất kho Garage. Phiếu sinh từ phiếu dịch vụ không sửa qua đây (API trả 400) */
export const garageStockIssueApi: StockIssueApi = {
  create: async (payload) =>
    (await v2HttpClient.post(ISSUES, payload)).data.data,
  update: async (id, payload) =>
    (await v2HttpClient.patch(`${ISSUES}/${id}`, payload)).data.data,
  post: async (id) =>
    (await v2HttpClient.post(`${ISSUES}/${id}/post`)).data.data,
  cancel: async (id, reason) =>
    (await v2HttpClient.post(`${ISSUES}/${id}/cancel`, { reason })).data.data,
  setWarehouse: async (id, warehouseId) =>
    (await v2HttpClient.patch(`${ISSUES}/${id}/warehouse`, { warehouseId }))
      .data.data,
  remove: async (id) => {
    await v2HttpClient.delete(`${ISSUES}/${id}`);
  },
};
