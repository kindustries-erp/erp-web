import type {
  InvoiceLineItem,
  InvoiceRow,
} from "../../../domain/invoice.types";

/** Dữ liệu mẫu cho test và Storybook, không import từ code chạy thật. */
export const mockInvoice: InvoiceRow = {
  id: "inv-1",
  direction: "IN",
  invoiceNo: "97216",
  serialNo: "C26MLV",
  invoiceDate: "2026-12-01",
  partner: "Công ty A",
  taxCode: "0101010101",
  taxTab: "new",
  branchId: "b1",
  preVat: 140377,
  vat: 11230,
  total: 151607,
  paid: 0,
  posting: "UNPOSTED",
  note: "",
};

export const mockLine = (
  patch: Partial<InvoiceLineItem> = {},
): InvoiceLineItem => ({
  id: "i1",
  lineNo: 1,
  itemCode: "PT-BÌA NHỰA 12 NGĂN",
  description: "Bìa nhựa 12 ngăn",
  unit: "CÁI",
  quantity: 2,
  unitPrice: 63546.5,
  preVatAmount: 127093,
  discountAmount: 0,
  vatRate: 0.08,
  vatAmount: 10167,
  totalAmount: 137260,
  lineKind: "GOODS",
  computedFields: [],
  ...patch,
});

export const mockNoteLine = mockLine({
  id: "note",
  itemCode: null,
  description: "SỬA XE 51H21959 QT GR-PDV2612-0024",
  unit: null,
  quantity: 0,
  unitPrice: 0,
  preVatAmount: 0,
  vatRate: 0,
  vatAmount: 0,
  totalAmount: 0,
  lineKind: "NOTE",
});
