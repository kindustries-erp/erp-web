import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { StockTransferApi } from "@/v2/core/inventory-movements";

const TRANSFERS = "/api/v2/inventory-movements-garage-transfers";

/** Lệnh ghi phiếu điều chuyển kho Garage: khác chi nhánh thì gửi rồi nhận, cùng chi nhánh ghi sổ một bước */
export const garageStockTransferApi: StockTransferApi = {
  create: async (payload) =>
    (await v2HttpClient.post(TRANSFERS, payload)).data.data,
  update: async (id, payload) =>
    (await v2HttpClient.patch(`${TRANSFERS}/${id}`, payload)).data.data,
  send: async (id) =>
    (await v2HttpClient.post(`${TRANSFERS}/${id}/send`)).data.data,
  post: async (id) =>
    (await v2HttpClient.post(`${TRANSFERS}/${id}/post`)).data.data,
  cancel: async (id, reason) =>
    (await v2HttpClient.post(`${TRANSFERS}/${id}/cancel`, { reason })).data
      .data,
  remove: async (id) => {
    await v2HttpClient.delete(`${TRANSFERS}/${id}`);
  },
};
