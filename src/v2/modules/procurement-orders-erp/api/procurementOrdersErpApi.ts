import {
  createProcurementApi,
  type ProcurementApi,
  type ProcurementOrderRow,
} from "@/v2/core/procurement";
import { ORDERS_ERP_URL } from "./orderReceiptApi";

/** Tên chi nhánh do server tự điền; hóa đơn gắn qua route riêng nên không gửi cùng đầu đơn. */
const NOT_ACCEPTED = ["branchName", "supplierInvoiceNo", "supplierInvoiceId"];

export const toErpOrderPayload = (body: unknown): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(body as Record<string, unknown>).filter(
      ([key]) => !NOT_ACCEPTED.includes(key),
    ),
  );

const base = createProcurementApi<ProcurementOrderRow>(ORDERS_ERP_URL, {
  supportsDelete: true,
  supportsClone: true,
  saveAndAct: "save-and-confirm",
});

/** API đơn mua chung: lõi procurement, bỏ các trường đầu đơn mà API chung không nhận. */
export const procurementOrdersErpApi: ProcurementApi<ProcurementOrderRow> = {
  ...base,
  create: (payload) => base.create(toErpOrderPayload(payload)),
  updateHeader: async (id, payload) =>
    base.updateHeader?.(id, toErpOrderPayload(payload)),
  saveAndSubmit: (id, body) => base.saveAndSubmit!(id, toErpOrderPayload(body)),
};
