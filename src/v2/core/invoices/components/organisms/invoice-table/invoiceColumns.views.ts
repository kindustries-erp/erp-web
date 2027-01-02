import type { V2Column } from "@/v2/shared/components";
import type { InvoiceRow, InvoiceView } from "../../../domain/invoice.types";

/** Thứ tự chung của mọi cột; cột đang ẩn khi bật lại vẫn nằm đúng chỗ. */
const BASE_ORDER = [
  "invoiceDate",
  "periodDate",
  "invoiceNo",
  "serialNo",
  "partner",
  "taxCode",
  "pdfStatus",
  "category",
  "categoryGroup",
  "accounting",
  "grossAmount",
  "discountAmount",
  "preVatAmount",
  "vatRate",
  "vatAmount",
  "totalAmount",
  "adjustmentAmount",
  "effectiveAmount",
  "netOffAmount",
  "remainingAmount",
  "overpaidAmount",
  "taxInvoiceStatus",
  "posting",
  "settlementOrder",
  "licensePlate",
  "branchIds",
  "note",
] as const;

type InvoiceColumnKey = (typeof BASE_ORDER)[number];

interface InvoiceViewLayout {
  /** Cột ẩn sẵn, người dùng bật lại được ở menu cột */
  hidden: InvoiceColumnKey[];
  /** Độ rộng khác mặc định */
  sizes?: Partial<Record<InvoiceColumnKey, number>>;
  order?: readonly InvoiceColumnKey[];
}

/** Thuế: PDF gốc đứng sau trạng thái để cụm người bán và tiền thuế đọc liền nhau. */
const TAX_ORDER = BASE_ORDER.filter((key) => key !== "pdfStatus").flatMap(
  (key): InvoiceColumnKey[] =>
    key === "taxInvoiceStatus" ? [key, "pdfStatus"] : [key],
);

const VIEW_LAYOUTS: Record<InvoiceView, InvoiceViewLayout> = {
  /** Xem nhanh hóa đơn và số tiền */
  overview: {
    hidden: [
      "serialNo",
      "category",
      "categoryGroup",
      "accounting",
      "vatRate",
      "netOffAmount",
      "remainingAmount",
      "overpaidAmount",
      "settlementOrder",
      "licensePlate",
      "note",
    ],
  },
  /** Hạch toán vào đâu, thu/chi đủ chưa, có chứng từ gốc chưa */
  audit: {
    hidden: [
      "grossAmount",
      "discountAmount",
      "preVatAmount",
      "vatRate",
      "vatAmount",
    ],
    sizes: { partner: 260 },
  },
  /** Bảng kê thuế: trước thuế, thuế suất, thuế, tổng */
  tax: {
    hidden: [
      "category",
      "categoryGroup",
      "accounting",
      "grossAmount",
      "discountAmount",
      "adjustmentAmount",
      "effectiveAmount",
      "netOffAmount",
      "remainingAmount",
      "overpaidAmount",
      "posting",
      "settlementOrder",
      "licensePlate",
    ],
    order: TAX_ORDER,
  },
};

/** Sắp xếp, ẩn/hiện và đặt độ rộng cột theo chế độ xem. Thẻ mobile cũng bỏ cột ẩn. */
export const applyInvoiceViewLayout = (
  columns: V2Column<InvoiceRow>[],
  view: InvoiceView,
): V2Column<InvoiceRow>[] => {
  const { hidden, sizes = {}, order = BASE_ORDER } = VIEW_LAYOUTS[view];
  const byKey = new Map(columns.map((column) => [column.key, column]));
  return order.flatMap((key) => {
    const column = byKey.get(key);
    if (!column) return [];
    const size = sizes[key] ?? column.size;
    return hidden.includes(key)
      ? [
          {
            ...column,
            size,
            defaultHidden: true,
            mobileSlot: "hidden" as const,
          },
        ]
      : [{ ...column, size }];
  });
};
