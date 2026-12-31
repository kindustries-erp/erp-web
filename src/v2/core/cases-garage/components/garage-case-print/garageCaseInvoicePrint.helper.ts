import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import {
  buildGaragePrintParty,
  type GaragePrintLineGroup,
  type GarageRepairQuotePrintModel,
} from "./garageCasePrint.helper";
import { garageWholePayment } from "./garageCasePrintPayment.helper";

const SERVICE_TYPE_CODE = "DV";
const num = (value: number | null | undefined) => value ?? 0;
const r2 = (value: number) => Math.round(value * 100) / 100;

const grossOf = (line: GarageCaseInvoiceLine) =>
  r2((line.quantity ?? 1) * num(line.unitPrice));

const sum = (
  lines: GarageCaseInvoiceLine[],
  pick: (line: GarageCaseInvoiceLine) => number,
) => r2(lines.reduce((total, line) => total + pick(line), 0));

function toGroup(lines: GarageCaseInvoiceLine[]): GaragePrintLineGroup {
  return {
    rows: lines.map((line, index) => {
      const amount = grossOf(line);
      const discount = num(line.lineDiscountAmount);
      return {
        key: line.id,
        stt: index + 1,
        code: line.productCode ?? "",
        name: line.productName ?? line.description ?? "",
        unit: line.unitName ?? "",
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        amount,
        discountRate: amount && discount ? r2((discount / amount) * 100) : null,
        afterDiscount: line.amountBeforeTax,
        taxRate: line.taxRate,
        unitCost: null,
        totalCost: null,
        isOutsourced: false,
        outsourceCost: null,
      };
    }),
    amount: sum(lines, grossOf),
    afterDiscount: sum(lines, (line) => line.amountBeforeTax),
    totalCost: 0,
    outsourceCost: 0,
  };
}

/**
 * Bản in Báo giá sửa chữa theo dịch vụ xuất hóa đơn: nhóm Nhân công - Dịch vụ là dòng loại `DV`, còn lại
 * là phụ tùng. Cộng = Σ (SL ?? 1) × đơn giá, Tổng CK = Σ chiết khấu dòng, VAT = Tổng cộng − (Cộng − Tổng CK),
 * Tổng cộng = Σ có thuế; Đã TT và Còn phải TT theo phiếu.
 */
export function buildGarageInvoiceQuotePrint(
  record: GarageCaseDetail,
  lines: readonly GarageCaseInvoiceLine[],
): GarageRepairQuotePrintModel {
  const sorted = [...lines].sort((a, b) => a.lineNumber - b.lineNumber);
  const services = sorted.filter(
    (line) => line.productTypeCode === SERVICE_TYPE_CODE,
  );
  const parts = sorted.filter(
    (line) => line.productTypeCode !== SERVICE_TYPE_CODE,
  );
  const total = sum(sorted, (line) => line.amountWithTax);
  const subtotal = sum(sorted, grossOf);
  const discount = sum(sorted, (line) => num(line.lineDiscountAmount));
  return {
    party: buildGaragePrintParty(record),
    services: toGroup(services),
    parts: toGroup(parts),
    totals: {
      subtotal,
      discount,
      // Dòng hóa đơn đã là số khách trả.
      internalPaid: 0,
      vat: r2(total - (subtotal - discount)),
      total,
      ...garageWholePayment(
        record.totalAmountWithTax ?? total,
        num(record.paidAmount),
      ),
    },
  };
}
