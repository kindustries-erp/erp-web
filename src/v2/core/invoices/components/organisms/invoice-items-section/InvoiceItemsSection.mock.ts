import type {
  InvoiceLineItem,
  InvoiceRow,
} from "../../../domain/invoice.types";
import type { InvoiceAdjustedLines } from "../../../domain/invoiceAdjustment.types";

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

/** Giảm đơn giá: tiền giảm, số lượng giữ nguyên; kèm một dòng không khớp và phần không ghi dòng. */
export const mockAdjustedLines: InvoiceAdjustedLines = {
  lines: [
    {
      lineId: "i1",
      adjustment: { quantity: 0, preVatAmount: -10_000, totalAmount: -10_800 },
      effective: { quantity: 2, preVatAmount: 117_093, totalAmount: 126_460 },
    },
  ],
  unmatched: [
    {
      id: "u1",
      invoiceId: "adj",
      invoiceNo: "1840",
      description: "Phí vận chuyển",
      unit: "LẦN",
      quantity: -1,
      preVatAmount: -5_000,
      totalAmount: -5_400,
    },
  ],
  adjustments: [
    {
      invoiceId: "adj",
      invoiceNo: "1840",
      invoiceDate: "2026-12-05",
      totalAmount: -16_500,
      unspecifiedAmount: -300,
    },
  ],
};
