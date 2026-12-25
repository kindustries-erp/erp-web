import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

const ORDERS_URL = "/api/v2/procurement-orders-garage";
const VOUCHERS_URL = "/api/v2/cashflow-garage/vouchers";

/** Nội dung phiếu chi của đơn mua; không dùng nội dung tự ghi chi phí vận hành (API từ chối). */
export const GARAGE_ORDER_PAYMENT_CONTENT = "9. Phụ tùng / vật tư";
export const GARAGE_ORDER_PAYMENT_METHODS = ["Tiền mặt", "Chuyển khoản"];

export interface GarageOrderPaymentVoucher {
  id: string;
  voucherCode: string;
  transDate: string | null;
  amount: number;
  /** PENDING | APPROVED | PAID ... */
  status: string;
  paymentMethod: string | null;
}

/** Tổng đơn, đã chi, đang chờ chi và còn phải trả của một đơn mua. */
export interface GarageOrderPayments {
  orderId: string;
  totalAmount: number;
  paidAmount: number;
  committedAmount: number;
  remainingAmount: number;
  vouchers: GarageOrderPaymentVoucher[];
}

export type GarageOrderPostingStep =
  | "RECEIPT"
  | "ACCEPTANCE"
  | "INVOICE"
  | "PAYMENT";

export interface GarageOrderPostingEntry {
  id: string;
  entryNo: string | null;
  status: string;
  totalAmount: number;
  /** 1 sổ có hóa đơn, 0 sổ không hóa đơn; null là bút toán cũ chưa có cờ */
  invoiceFlag?: number | null;
}

/** Một bước đã thực hiện của đơn mua và bút toán ở từng sổ của bước đó (rỗng: chưa phát sinh). */
export interface GarageOrderPosting {
  step: GarageOrderPostingStep;
  documentId: string;
  documentNo: string | null;
  documentDate: string | null;
  amount: number;
  entries: GarageOrderPostingEntry[];
}

export interface GarageOrderAcceptItem {
  orderLineId: string;
  qty: number;
}

export interface GarageOrderPaymentPayload {
  procurementOrderId: string;
  amount: number;
  transDate: string;
  paymentMethod: string;
  note?: string;
}

const unwrap = <T>(body: T | { data: T }): T =>
  body && typeof body === "object" && "data" in body
    ? (body as { data: T }).data
    : (body as T);

export const garageOrderFlowApi = {
  payments: async (orderId: string): Promise<GarageOrderPayments> => {
    const { data } = await v2HttpClient.get<
      GarageOrderPayments | { data: GarageOrderPayments }
    >(`${ORDERS_URL}/${orderId}/payments`);
    return unwrap(data);
  },

  postings: async (orderId: string): Promise<GarageOrderPosting[]> => {
    const { data } = await v2HttpClient.get<
      GarageOrderPosting[] | { data: GarageOrderPosting[] }
    >(`${ORDERS_URL}/${orderId}/postings`);
    return unwrap(data) ?? [];
  },

  /** Xác nhận đã nhận dòng dùng ngay hoặc dịch vụ: không qua kho, không sinh phiếu nhập. */
  accept: async (
    orderId: string,
    items: GarageOrderAcceptItem[],
  ): Promise<void> => {
    await v2HttpClient.post(`${ORDERS_URL}/${orderId}/acceptances`, { items });
  },

  /** Gắn (hoặc gỡ, khi null) hóa đơn mua của đơn; làm được cả khi đơn đã phát hành hay đã đóng. */
  setSupplierInvoice: async (
    orderId: string,
    supplierInvoiceId: string | null,
  ): Promise<void> => {
    await v2HttpClient.patch(`${ORDERS_URL}/${orderId}/supplier-invoice`, {
      supplierInvoiceId,
    });
  },

  /** Lập phiếu chi gắn đơn mua; phiếu đi tiếp qua bước duyệt phiếu chi sẵn có. */
  createPayment: (payload: GarageOrderPaymentPayload) =>
    flowRequest<{ id: string }>({
      url: VOUCHERS_URL,
      body: {
        voucherType: "PAYMENT",
        paymentContent: GARAGE_ORDER_PAYMENT_CONTENT,
        ...payload,
      },
    }),
};
