import type { V2StatsResponse } from "@/v2/shared/types";
import type {
  V2FetchOptionsParams,
  V2FetchOptionsResult,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  StockBalanceListResult,
  StockTab,
  StockTransactionListResult,
} from "../domain/stockBalance";
import type {
  StockVoucherDetail,
  StockVoucherListResult,
  StockVoucherTypeCode,
} from "../domain/stockVoucher";

/**
 * Hợp đồng API đọc chứng từ và tồn kho của một họ kho. Mỗi module cung cấp một đối tượng
 * đúng hợp đồng này (endpoint riêng), core chỉ gọi qua interface.
 */
export interface InventoryMovementsApi {
  getVoucherStats: () => Promise<V2StatsResponse>;
  /** `warehouseId`: chỉ tính một kho; họ không theo dõi kho thì bỏ qua */
  getBalanceStats: (warehouseId?: string) => Promise<V2StatsResponse>;
  listVouchers: (
    query: V2TableQuery,
    type?: StockVoucherTypeCode,
  ) => Promise<StockVoucherListResult>;
  voucherOptions: (
    params: V2FetchOptionsParams,
  ) => Promise<V2FetchOptionsResult>;
  /** Chi tiết chỉ đọc theo loại phiếu; loại không khai báo thì không mở được drawer xem */
  getVoucher: (
    type: StockVoucherTypeCode,
    id: string,
  ) => Promise<StockVoucherDetail>;
  listBalances: (
    query: V2TableQuery,
    stockTab: StockTab,
    warehouseId?: string,
  ) => Promise<StockBalanceListResult>;
  balanceOptions?: (
    params: V2FetchOptionsParams,
    warehouseId?: string,
  ) => Promise<V2FetchOptionsResult>;
  listTransactions: (
    itemCode: string,
    page: number,
    pageSize: number,
    costingMethod?: "WEIGHTED_AVG" | "FIFO",
    dateRange?: { dateFrom?: string; dateTo?: string },
    warehouseId?: string,
  ) => Promise<StockTransactionListResult>;
}
