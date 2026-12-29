import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  InventoryMovementsApi,
  InvoiceItemLinkApi,
  InvoiceItemLinkScope,
} from "@/v2/core/inventory-movements";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { createGarageLedgerReadApi, garageStockApi } from "./garageStockApi";

const LEDGER = "/api/v2/inventory-movements-garage-invoice-ledger";
const MAX_PAGE_SIZE = 200;

/** Tham số danh sách dòng hóa đơn; chỉ gửi tham số API hỗ trợ. Chọn cả hai loại hóa đơn nghĩa là không lọc */
export const toInvoiceItemLinkParams = (
  query: V2TableQuery,
  scope: InvoiceItemLinkScope,
) => {
  const statuses = query.columnFilters.status ?? [];
  const directions = query.columnFilters.direction ?? [];
  const substitutes = query.columnFilters.substitute ?? [];
  return {
    page: query.page,
    pageSize: Math.min(query.pageSize, MAX_PAGE_SIZE),
    search: query.search?.trim() || undefined,
    scope,
    status: statuses.length ? statuses.join(",") : undefined,
    direction: directions.length === 1 ? directions[0] : undefined,
    substitute: substitutes.length === 1 ? substitutes[0] : undefined,
    dateFrom: query.dateRanges.invoiceDate?.from || undefined,
    dateTo: query.dateRanges.invoiceDate?.to || undefined,
  };
};

/** Sổ kho hóa đơn Garage: phần đọc tồn và thẻ kho đi endpoint riêng, phần chứng từ giữ của kho thật */
export const garageInvoiceStockApi: InventoryMovementsApi = {
  ...garageStockApi,
  ...createGarageLedgerReadApi(LEDGER),
};

/** Ghép dòng hóa đơn với mã hàng garage */
export const garageInvoiceItemLinkApi: InvoiceItemLinkApi = {
  listLinks: async (query, scope) => {
    const { data } = await v2HttpClient.get(`${LEDGER}/links`, {
      params: toInvoiceItemLinkParams(query, scope),
    });
    return {
      items: data.items,
      total: data.pagination.total,
      statusCounts: data.extraData?.statusCounts ?? {},
    };
  },
  setLink: async (invoiceItemId, payload) => {
    await v2HttpClient.patch(`${LEDGER}/links/${invoiceItemId}`, payload);
  },
  rescan: async (range) =>
    (await v2HttpClient.post(`${LEDGER}/links/rescan`, range)).data,
  offsetCandidates: async (invoiceItemId, itemCode) =>
    (
      await v2HttpClient.get(
        `${LEDGER}/links/${invoiceItemId}/offset-candidates`,
        { params: { itemCode } },
      )
    ).data.items,
  invoiceOnlyItems: async () =>
    (
      await v2HttpClient.get("/api/v2/items-garage", {
        params: { invoiceOnly: "only", pageSize: MAX_PAGE_SIZE },
      })
    ).data.items,
  receiptOffsets: async (receiptId) =>
    (await v2HttpClient.get(`${LEDGER}/links/receipt-offsets/${receiptId}`))
      .data.items,
};
