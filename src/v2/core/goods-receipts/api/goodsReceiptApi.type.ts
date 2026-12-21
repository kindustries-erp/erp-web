import type { FlowResult } from "@/v2/shared/api/flowResult";
import type {
  V2FetchOptionsParams,
  V2FetchOptionsResult,
  V2SummaryMetric,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  GoodsReceiptFormValue,
  GoodsReceiptRecord,
} from "../domain/goodsReceipt";

/** Kết quả danh sách phiếu nhập từ API */
export interface GoodsReceiptListResult {
  items: GoodsReceiptRecord[];
  total: number;
  /** Số liệu tổng theo key đã gửi trong `summary_keys`; `null` = API không tính được */
  summaries?: Record<string, V2SummaryMetric | null>;
}

/**
 * Hợp đồng API của một họ phiếu nhập. Mỗi module cung cấp một đối tượng
 * đúng hợp đồng này (endpoint riêng), core chỉ gọi qua interface.
 */
export interface GoodsReceiptApi {
  list: (query: V2TableQuery) => Promise<GoodsReceiptListResult>;
  options: (params: V2FetchOptionsParams) => Promise<V2FetchOptionsResult>;
  get: (id: string) => Promise<GoodsReceiptRecord>;
  nextCode: () => Promise<{ nextCode: string }>;
  create: (form: GoodsReceiptFormValue) => Promise<GoodsReceiptRecord>;
  update: (
    id: string,
    form: GoodsReceiptFormValue,
  ) => Promise<GoodsReceiptRecord>;
  /** Lưu (tạo mới khi id null, sửa khi có id) rồi nhập kho trong một bước; họ không hỗ trợ thì bỏ trống */
  saveAndPost?: (
    id: string | null,
    form: GoodsReceiptFormValue,
  ) => Promise<FlowResult<GoodsReceiptRecord>>;
  /** Ghi sổ và hoàn nhập là lệnh flow: `balances` là số đặt / đã nhận của từng dòng đơn mua nguồn */
  post: (id: string) => Promise<FlowResult<GoodsReceiptRecord>>;
  cancel: (id: string) => Promise<FlowResult<GoodsReceiptRecord>>;
  remove: (id: string) => Promise<GoodsReceiptRecord>;
}
