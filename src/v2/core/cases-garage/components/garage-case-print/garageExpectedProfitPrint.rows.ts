import type { GarageExpectedProfitPrintModel } from "./garageCasePrint.helper";

type Totals = GarageExpectedProfitPrintModel["totals"];

/** Dòng cộng và dòng trừ của công thức, theo `key` để số thứ tự luôn đúng khi có dòng ẩn. */
type Term = readonly [sign: 1 | -1, key: string];

interface RowConfig {
  key: string;
  fallback: string;
  value: number;
  indent?: boolean;
  bold?: boolean;
  terms?: readonly Term[];
}

export interface GarageExpectedProfitPrintRow extends Omit<RowConfig, "terms"> {
  /** `(1)` với dòng nhập, `(3) = (1) - (2)` với dòng tính ra. */
  note: string;
}

const plus = (key: string): Term => [1, key];
const minus = (key: string): Term => [-1, key];

function rowConfigs(totals: Totals): RowConfig[] {
  const { commissions, costs } = totals;
  const costRows: RowConfig[] = [
    {
      key: "partsInCase",
      fallback: "Chi phí phụ tùng trong phiếu",
      value: costs.partsInCase,
    },
    ...(costs.servicesInCase
      ? [
          {
            key: "servicesInCase",
            fallback: "Chi phí dịch vụ trong phiếu",
            value: costs.servicesInCase,
          },
        ]
      : []),
    {
      key: "partsOutside",
      fallback: "Chi phí phụ tùng ngoài phiếu",
      value: costs.partsOutside,
    },
    {
      key: "outsource",
      fallback: "Chi phí gia công thuê ngoài",
      value: costs.outsource,
    },
  ];
  return [
    { key: "amount", fallback: "Tổng thành tiền", value: totals.amount },
    { key: "discount", fallback: "Chiết khấu", value: totals.discount },
    {
      key: "afterDiscount",
      fallback: "Tổng tiền sau Chiết Khấu",
      value: totals.afterDiscount,
      bold: true,
      terms: [plus("amount"), minus("discount")],
    },
    {
      key: "deductible",
      fallback: "Chi phí khấu trừ + chế tài",
      value: totals.deductible,
    },
    {
      key: "afterPenalty",
      fallback: "Chi phí sau chế tài",
      value: totals.afterPenalty,
      terms: [plus("afterDiscount"), minus("deductible")],
    },
    { key: "vat", fallback: "Thuế VAT", value: totals.vat },
    {
      key: "customerPay",
      fallback: "Khách hàng TT",
      value: totals.customerPay,
    },
    { key: "insurerPay", fallback: "Bảo Hiểm TT", value: totals.insurerPay },
    {
      key: "afterVat",
      fallback: "Tổng tiền sau VAT",
      value: totals.afterVat,
      terms: [plus("afterDiscount"), plus("vat")],
    },
    {
      key: "commission",
      fallback: "Nội bộ thanh toán",
      value: commissions.general,
    },
    {
      key: "insurerCommission",
      fallback: "Chi phí hoa hồng GĐV",
      value: commissions.insurer,
    },
    {
      key: "brokerCommission",
      fallback: "Chi phí hoa hồng MG",
      value: commissions.broker,
    },
    ...costRows.map((row) => ({ ...row, indent: true })),
    {
      key: "totalCost",
      fallback: "Tổng Chi Phí giá vốn tạm tính",
      value: totals.totalCost,
      bold: true,
      terms: costRows.map((row) => plus(row.key)),
    },
    {
      key: "profit",
      fallback: "Lãi tạm tính",
      value: totals.profit,
      bold: true,
      terms: [
        plus("afterDiscount"),
        minus("commission"),
        minus("insurerCommission"),
        minus("brokerCommission"),
        minus("totalCost"),
      ],
    },
    {
      key: "profitWithTax",
      fallback: "Lãi tạm tính có thuế",
      value: totals.profitWithTax,
      bold: true,
      terms: [plus("profit"), plus("vat")],
    },
  ];
}

/**
 * Các dòng tổng của bản in Lợi nhuận dự kiến, đánh số theo thứ tự in. Số lưu trên phiếu cũ có thể không khớp
 * công thức (lệch từ 1 đồng), khi đó chỉ ghi số thứ tự.
 */
export function buildGarageExpectedProfitPrintRows(
  totals: Totals,
): GarageExpectedProfitPrintRow[] {
  const configs = rowConfigs(totals);
  const order = new Map(configs.map((row, index) => [row.key, index + 1]));
  const values = new Map(configs.map((row) => [row.key, row.value]));
  return configs.map(({ terms, ...row }) => {
    const own = `(${order.get(row.key)})`;
    const result = terms?.reduce(
      (total, [sign, key]) => total + sign * (values.get(key) ?? 0),
      0,
    );
    if (!terms || result === undefined || Math.abs(result - row.value) >= 1)
      return { ...row, note: own };
    const formula = terms
      .map(
        ([sign, key], index) =>
          `${index ? (sign > 0 ? " + " : " - ") : ""}(${order.get(key)})`,
      )
      .join("");
    return { ...row, note: `${own} = ${formula}` };
  });
}
