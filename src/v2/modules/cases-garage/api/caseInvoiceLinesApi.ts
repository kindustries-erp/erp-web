import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  GarageCaseInvoiceLineInput,
  GarageCaseInvoiceLinesDraftResponse,
  GarageCaseInvoiceLinesResponse,
} from "@/v2/core/cases-garage";

import { branchHeaders } from "./garageRequest";

const BASE = "/api/v2/cases-garage";

/** Dịch vụ xuất hóa đơn của phiếu (chế độ "Xuất hóa đơn theo hạng mục riêng"). */
export const caseInvoiceLinesApi = {
  list: async (id: string, branchId?: string) =>
    (
      await v2HttpClient.get<GarageCaseInvoiceLinesResponse>(
        `${BASE}/${id}/invoice-lines`,
        branchHeaders(branchId),
      )
    ).data,

  /**
   * Thay cả bộ dòng. Gửi kèm `separateInvoiceLines` để bật/tắt chế độ cùng lúc (một transaction); tắt thì
   * `items` phải rỗng. 400 khi chế độ chưa bật mà có dòng, hoặc tổng có thuế lệch tổng phiếu.
   */
  replace: async (
    id: string,
    items: GarageCaseInvoiceLineInput[],
    separateInvoiceLines?: boolean,
    branchId?: string,
  ) =>
    (
      await v2HttpClient.put<GarageCaseInvoiceLinesResponse>(
        `${BASE}/${id}/invoice-lines`,
        separateInvoiceLines === undefined
          ? { items }
          : { items, separateInvoiceLines },
        branchHeaders(branchId),
      )
    ).data,

  /** Bản nháp sao chép từ dịch vụ thực làm (đã phân bổ chiết khấu cả phiếu); server không lưu. */
  draftFromActual: async (id: string, branchId?: string) =>
    (
      await v2HttpClient.get<GarageCaseInvoiceLinesDraftResponse>(
        `${BASE}/${id}/invoice-lines/draft-from-actual`,
        branchHeaders(branchId),
      )
    ).data,
};
