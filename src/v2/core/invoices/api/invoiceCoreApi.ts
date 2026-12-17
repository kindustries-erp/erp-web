import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  InvoiceDirection,
  InvoiceListResponseDto,
} from "../domain/invoice.types";

export interface InvoiceCoreListParams {
  direction?: InvoiceDirection;
  page: number;
  pageSize: number;
  search?: string;
  sort?: string;
}

/** API đọc danh sách hóa đơn dùng chung ở tầng core (VD: picker cấn trừ ngân hàng). */
export const invoiceCoreApi = {
  list: async (
    params: InvoiceCoreListParams,
  ): Promise<InvoiceListResponseDto> => {
    const { data } = await v2HttpClient.get<InvoiceListResponseDto>(
      "/api/v2/invoices",
      { params },
    );
    return data;
  },
};
