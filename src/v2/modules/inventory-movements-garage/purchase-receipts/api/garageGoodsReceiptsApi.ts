import { flowRequest, type FlowResult } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { GOODS_RECEIPT_DEFAULT_UNIT } from "@/v2/core/goods-receipts";
import type {
  V2FetchOptionsParams,
  V2FetchOptionsResult,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import type {
  GarageGoodsReceipt,
  GarageGoodsReceiptFormValue,
} from "@/v2/modules/inventory-movements-garage/purchase-receipts/domain/entities/garageGoodsReceipt";
import type {
  GarageGoodsReceiptDto,
  GarageGoodsReceiptEnvelopeDto,
  GarageGoodsReceiptListResultDto,
  GarageGoodsReceiptPayloadDto,
  ColumnOptionsResultDto,
  NextCodeDto,
} from "./dtos/garageGoodsReceipt.dto";

const BASE = "/api/v2/garage-goods-receipts";
const OPTIONS_PAGE_SIZE = 20;

export const toGarageGoodsReceiptsListParams = (query: V2TableQuery) => ({
  page: query.page,
  pageSize: query.pageSize,
  search: query.search?.trim() || undefined,
  sort: query.sorts.length
    ? query.sorts
        .map((sort) =>
          sort.direction === "desc" ? `-${sort.columnKey}` : sort.columnKey,
        )
        .join(",")
    : undefined,
  column_filters: Object.keys(query.columnFilters).length
    ? JSON.stringify(query.columnFilters)
    : undefined,
  column_search: Object.keys(query.columnSearch).length
    ? JSON.stringify(query.columnSearch)
    : undefined,
  column_operators: Object.keys(query.columnOperators).length
    ? JSON.stringify(query.columnOperators)
    : undefined,
  date_ranges: Object.keys(query.dateRanges).length
    ? JSON.stringify(query.dateRanges)
    : undefined,
  summary_keys: toSummaryKeysParam(query),
});

/** Đưa phiếu từ API về dạng form của core: đơn mua nguồn và dòng đơn mua được giữ lại để sửa tiếp */
export const toGarageGoodsReceipt = (
  dto: GarageGoodsReceiptDto,
): GarageGoodsReceipt =>
  ({
    ...dto,
    sourceOrderId: dto.garageProcurementOrderId ?? null,
    sourceOrderNo: dto.garageProcurementOrderNo ?? null,
    sourceOrderTotal: dto.orderTotalAmount ?? null,
    lines: dto.lines?.map((l) => ({
      ...l,
      sourceLineId: l.procurementOrderLineId ?? null,
    })),
  }) as GarageGoodsReceipt;

export const toGarageGoodsReceiptPayload = (
  form: GarageGoodsReceiptFormValue,
): GarageGoodsReceiptPayloadDto => ({
  garageProcurementOrderId: form.sourceOrderId?.trim() || undefined,
  receiptNo: form.receiptNo.trim() || undefined,
  receiptDate: form.receiptDate.trim(),
  supplierId: form.supplierId.trim() || undefined,
  supplierName: form.supplierName.trim() || undefined,
  // Chi nhánh tùy chọn: rỗng gửi null để cập nhật xóa được chi nhánh cũ
  branchId: form.branchId.trim() || null,
  branchName: form.branchName.trim() || null,
  // Rỗng gửi null: nhập vào kho mặc định của chi nhánh
  warehouseId: form.warehouseId || null,
  totalAmount: form.totalAmount.trim() ? Number(form.totalAmount) : undefined,
  status: form.status,
  paymentStatus: form.paymentStatus,
  remarks: form.remarks.trim() || undefined,
  lines: form.lines.map((l) => ({
    id: l.id,
    itemCode: l.itemCode.trim() || undefined,
    itemName: l.itemName.trim(),
    unit: l.unit.trim() || GOODS_RECEIPT_DEFAULT_UNIT,
    qtyReceived: Number(l.qtyReceived || 0),
    unitCost: Number(l.unitCost || 0),
    amount: Number(l.amount || 0),
    notes: l.notes.trim() || undefined,
    hasInvoice: l.hasInvoice !== false,
    procurementOrderLineId: l.sourceLineId?.trim() || undefined,
  })),
});

/** Gửi lệnh ghi sổ / hoàn nhập và đưa phiếu trong kết quả về dạng form của core */
const receiptFlow = async (
  url: string,
  method: "POST" | "PATCH" = "POST",
  body?: GarageGoodsReceiptPayloadDto,
): Promise<FlowResult<GarageGoodsReceipt>> => {
  const result = await flowRequest<GarageGoodsReceiptDto>({
    url,
    method,
    body,
  });
  return { ...result, data: toGarageGoodsReceipt(result.data) };
};

export const garageGoodsReceiptsV2Api = {
  list: async (query: V2TableQuery) => {
    const { data } = await v2HttpClient.get<GarageGoodsReceiptListResultDto>(
      BASE,
      {
        params: toGarageGoodsReceiptsListParams(query),
      },
    );
    return {
      items: data.items,
      total: data.pagination.total,
      summaries: data.summaries,
    };
  },
  options: async (
    params: V2FetchOptionsParams,
  ): Promise<V2FetchOptionsResult> => {
    const { data } = await v2HttpClient.get<ColumnOptionsResultDto>(
      `${BASE}/column-options`,
      {
        params: {
          column: params.columnKey,
          search: params.search,
          page: params.pageParam,
          pageSize: OPTIONS_PAGE_SIZE,
          filters: params.filtersStr,
        },
      },
    );
    return toFetchOptionsResult(data);
  },
  get: async (id: string): Promise<GarageGoodsReceipt> => {
    const { data } = await v2HttpClient.get<GarageGoodsReceiptEnvelopeDto>(
      `${BASE}/${id}`,
    );
    return toGarageGoodsReceipt(data.data);
  },
  nextCode: async (date?: string) => {
    const { data } = await v2HttpClient.get<NextCodeDto>(`${BASE}/next-code`, {
      params: date ? { date } : undefined,
    });
    return data;
  },
  create: async (form: GarageGoodsReceiptFormValue) => {
    const { data } = await v2HttpClient.post<GarageGoodsReceiptEnvelopeDto>(
      BASE,
      toGarageGoodsReceiptPayload(form),
    );
    return data.data as GarageGoodsReceipt;
  },
  update: async (id: string, form: GarageGoodsReceiptFormValue) => {
    const { data } = await v2HttpClient.patch<GarageGoodsReceiptEnvelopeDto>(
      `${BASE}/${id}`,
      toGarageGoodsReceiptPayload(form),
    );
    return data.data as GarageGoodsReceipt;
  },
  /** Một request, một transaction: lưu phiếu rồi nhập kho, lỗi thì không để phiếu nháp mồ côi */
  saveAndPost: (id: string | null, form: GarageGoodsReceiptFormValue) =>
    receiptFlow(
      id ? `${BASE}/${id}/save-and-post` : `${BASE}/save-and-post`,
      id ? "PATCH" : "POST",
      toGarageGoodsReceiptPayload(form),
    ),
  post: (id: string) => receiptFlow(`${BASE}/${id}/post`),
  cancel: (id: string) => receiptFlow(`${BASE}/${id}/cancel`),
  remove: async (id: string) => {
    const { data } = await v2HttpClient.delete<GarageGoodsReceiptEnvelopeDto>(
      `${BASE}/${id}`,
    );
    return data.data as GarageGoodsReceipt;
  },
};
