import type { InvoiceRow } from "../domain/invoice.types";

/** Hóa đơn rỗng dùng khi drawer đang tải, để hook luôn có dữ liệu hợp lệ. */
export const EMPTY_INVOICE: InvoiceRow = {
  id: "",
  direction: "IN",
  invoiceNo: "",
  serialNo: "",
  invoiceDate: "",
  partner: "",
  taxCode: "",
  taxTab: "new",
  branchId: "",
  preVat: 0,
  vat: 0,
  total: 0,
  paid: 0,
  posting: "UNPOSTED",
  note: "",
  status: "ISSUED",
};
