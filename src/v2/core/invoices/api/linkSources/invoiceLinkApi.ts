import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { InvoiceListResponseDto } from "../../domain/invoice.types";
import { resolveInvoicePartnerName } from "../../domain/rules/invoicePartner.rule";
import type {
  InvoiceLinkDto,
  LinkPageDto,
  LinkPageQuery,
} from "./linkSourceDto";

const V2_LIST_URL = "/api/v2/invoices";

/** Danh sách hóa đơn (cả đầu ra và đầu vào) cho modal chọn hóa đơn để ghép nối; chỉ đọc */
export const invoiceLinkApi = {
  list: async (query: LinkPageQuery): Promise<LinkPageDto<InvoiceLinkDto>> => {
    const { data } = await v2HttpClient.get<InvoiceListResponseDto>(
      V2_LIST_URL,
      {
        params: {
          page: query.page,
          pageSize: query.pageSize,
          sort: "-invoiceDate",
          ...(query.search ? { search: query.search } : {}),
        },
      },
    );
    return {
      items: data.items.map((row) => ({
        id: row.id,
        direction: row.direction === "IN" ? "IN" : "OUT",
        invoiceNo: row.invoiceNo ?? null,
        serialNo: row.serialNo ?? null,
        invoiceDate: row.invoiceDate ?? null,
        partnerName: resolveInvoicePartnerName(row) ?? null,
        totalAmount:
          row.totalAmount === null || row.totalAmount === undefined
            ? null
            : Number(row.totalAmount),
      })),
      total: data.pagination.total,
      page: data.pagination.page,
      pageSize: data.pagination.pageSize,
      totalPages: data.pagination.totalPages,
    };
  },
};
