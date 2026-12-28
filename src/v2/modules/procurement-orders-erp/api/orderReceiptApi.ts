import type {
  ProcurementAssetCategoryOption,
  ProcurementOrderDetail,
} from "@/v2/core/procurement";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

export const ORDERS_ERP_URL = "/api/v2/procurement-orders-erp";
const ASSETS_URL = "/api/v2/fixed-assets-finance";

/** PENDING: có hoặc chờ hóa đơn (treo 335); NONE: không có hóa đơn (ghi 331). */
export type OrderInvoiceStatus = "PENDING" | "NONE";

/** Một lần xác nhận đã nhận của một dòng đơn. */
export interface OrderAcceptance {
  id: string;
  orderLineId: string;
  qty: number;
  amount: number | null;
  invoiceStatus: OrderInvoiceStatus;
  acceptedAt: string;
  note: string | null;
  isVoided: boolean;
}

export type OrderErpDetail = ProcurementOrderDetail & {
  acceptances?: OrderAcceptance[];
};

export interface OrderAcceptPayload {
  items: { orderLineId: string; qty: number }[];
  invoiceStatus: OrderInvoiceStatus;
  receivedDate: string;
}

export interface OrderAsset {
  id: string;
  assetCode: string;
  name: string;
  status: string;
  originalCost: number;
}

interface CategoryDto {
  id: string;
  name: string;
  assetClass: ProcurementAssetCategoryOption["assetClass"];
  isActive: boolean;
}

export const orderReceiptApi = {
  accept: async (orderId: string, payload: OrderAcceptPayload) => {
    await v2HttpClient.post(
      `${ORDERS_ERP_URL}/${orderId}/acceptances`,
      payload,
    );
  },
  voidAcceptance: async (
    orderId: string,
    acceptanceId: string,
    reason: string,
  ) => {
    await v2HttpClient.post(
      `${ORDERS_ERP_URL}/${orderId}/acceptances/${acceptanceId}/void`,
      { reason },
    );
  },
  /** Gắn hóa đơn mua (id) hoặc gỡ (null); làm được cả khi đơn đã đóng. */
  setInvoice: async (orderId: string, supplierInvoiceId: string | null) => {
    await v2HttpClient.patch(`${ORDERS_ERP_URL}/${orderId}/supplier-invoice`, {
      supplierInvoiceId,
    });
  },
  /** Thẻ tài sản sinh ra từ đơn. */
  assets: async (orderId: string): Promise<OrderAsset[]> => {
    const { data } = await v2HttpClient.get<{ items: OrderAsset[] }>(
      `${ASSETS_URL}/assets`,
      { params: { orderId, page: 1, pageSize: 200, sort: "assetCode" } },
    );
    return data.items;
  },
  categories: async (): Promise<ProcurementAssetCategoryOption[]> => {
    const { data } = await v2HttpClient.get<CategoryDto[]>(
      `${ASSETS_URL}/categories`,
    );
    return data
      .filter((c) => c.isActive)
      .map((c) => ({ value: c.id, label: c.name, assetClass: c.assetClass }));
  },
};
