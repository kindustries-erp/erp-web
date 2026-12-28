/** Phiếu mẫu cho test và story của hai bản in; không import từ code chạy thật. */
import type { GarageCaseDetail } from "../../../cases";
import {
  caseDetail,
  caseLine,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";

const service = (id: string, name: string, amount: number) =>
  caseLine({
    id,
    lineNumber: Number(id),
    productCode: `DV${id}`,
    productName: name,
    productTypeCode: "DV",
    quantity: 1,
    unitPrice: amount,
    amountBeforeTax: amount,
    totalCost: null,
    partsCost: null,
    taxRate: 0,
  });

const part = (
  id: string,
  name: string,
  quantity: number,
  unitPrice: number,
  totalCost: number | null,
) =>
  caseLine({
    id,
    lineNumber: Number(id),
    productCode: `PT${id}`,
    productName: name,
    productTypeCode: "PT",
    quantity,
    unitPrice,
    amountBeforeTax: Math.round(quantity * unitPrice),
    totalCost,
    partsCost: null,
    taxRate: 0,
  });

/** Dịch vụ 300.000 + 400.000; phụ tùng 2.112.000 + 420.000 + 2.650.000; Cộng 5.882.000. */
export const printCase = (
  overrides: Partial<GarageCaseDetail> = {},
): GarageCaseDetail =>
  caseDetail({
    caseCode: "PDV-2026-001",
    licensePlate: "51H-123.45",
    voucherCustomerName: "Công ty ABC",
    customerPhone: "84912345678",
    advisorName: "Nguyễn Văn A",
    requestDescription: "Kiểm tra tổng quát, thay dầu",
    totalAmountWithTax: 5_882_000,
    paidAmount: 0,
    vatAmount: 0,
    services: [
      service("1", "Công thay dầu", 300_000),
      service("2", "Công kiểm tra gầm", 400_000),
      part("3", "Dầu nhớt", 6.6, 320_000, 1_254_000),
      part("4", "Lọc gió", 1, 420_000, null),
      part("5", "Má phanh", 1, 2_650_000, 0),
    ],
    quoteDetail: quoteDetail({
      customerPhone: null,
      preTaxAmount: 5_882_000,
      discountAmount: 0,
      goodsTotalAmount: 5_882_000,
      externalPartsCost: 100_000,
      outsourceLaborCost: 50_000,
      generalCommissionAmount: 20_000,
      insurerCommissionAmount: 10_000,
      brokerCommissionAmount: 5_000,
    }),
    ...overrides,
  });

const job = (id: string, name: string, price: number) =>
  caseLine({
    id,
    lineNumber: Number(id),
    productCode: `DV${id}`,
    productName: name,
    productTypeCode: "DV",
    unitName: "Công",
    quantity: 1,
    unitPrice: price,
    amountBeforeTax: price,
    lineDiscountRate: 0,
    lineDiscountAmount: 0,
    taxRate: 8,
  });

/** Phiếu theo tờ Quyết toán lệnh mẫu: 2.000.000, giảm 10%, miễn thường 500.000, thuế 8%. */
export const settlementCase = () =>
  caseDetail({
    origin: "NATIVE",
    caseCode: "GR-PDV2612-0031",
    voucherCustomerName: "Hoàng Thị Thảo Sương",
    advisorName: "Trần Xuân Sơn",
    services: [
      job("1", "Sơn cửa trước trái", 800_000),
      job("2", "Sơn cửa sau trái", 800_000),
      job("3", "Sơn càn sau trái", 400_000),
      job("4", "Công tháo lắp", 0),
    ],
    quoteDetail: quoteDetail({
      isInsuranceVehicle: true,
      insurerName: "Bảo hiểm DBV",
      insuranceSplitWithTax: true,
      discountRate: 10,
      discountAmount: null,
      deductibleAmount: 500_000,
      penaltyAmount: null,
      preTaxAmount: 2_000_000,
    }),
  });

/**
 * Phiếu theo tờ Báo giá sửa chữa mẫu của xe bảo hiểm (GR-PDV2612-0024): 7.825.000, miễn thường 925.926, giảm trừ
 * 782.500, thuế 8%. Phụ tùng cố ý nhập đầu tiên để kiểm thứ tự in.
 */
export const insuranceQuoteCase = (
  origin: GarageCaseDetail["origin"] = "NATIVE",
) =>
  caseDetail({
    origin,
    status: "QUOTED",
    caseCode: "GR-PDV2612-0024",
    totalAmountWithTax: 8_451_000,
    vatAmount: 626_000,
    insurerReceivableAmount: 6_605_900,
    customerReceivableAmount: 1_845_100,
    services: [
      {
        ...job("1", "Đèn xi nhan trước trái", 600_000),
        productTypeCode: "PT",
        unitName: "Cái",
      },
      job("2", "Sơn nắp cabo", 1_000_000),
      job("3", "Sơn cản trước trái", 375_000),
      job("4", "Các việc còn lại", 5_850_000),
    ],
    quoteDetail: quoteDetail({
      isInsuranceVehicle: true,
      insurerName: "Tổng Công ty Bảo Hiểm Bảo Việt",
      insuranceSplitWithTax: true,
      discountRate: null,
      discountAmount: null,
      deductibleAmount: 925_926,
      penaltyAmount: 782_500,
      preTaxAmount: 7_825_000,
    }),
  });

/** Khách phải trả 1.845.100, đã trả dư 260.000; bảo hiểm chưa trả 6.605.900. */
export const overpaidInsuranceCase = (): GarageCaseDetail => ({
  ...insuranceQuoteCase(),
  status: "COMPLETED",
  paidAmount: 2_105_100,
  payerCollection: {
    customer: {
      due: 1_845_100,
      paid: 2_105_100,
      outstanding: 0,
      overCollected: 260_000,
    },
    insurer: {
      due: 6_605_900,
      paid: 0,
      outstanding: 6_605_900,
      overCollected: 0,
    },
  },
});
