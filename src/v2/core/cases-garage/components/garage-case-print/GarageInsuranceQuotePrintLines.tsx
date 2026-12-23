import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatQuotePrintNumber,
  formatQuotePrintPercent,
} from "./garageCasePrint.helper";
import type { GarageInsuranceSettlementPrintLinesProps } from "./GarageInsuranceSettlementPrintLines";
import {
  INSURANCE_QUOTE_COL_WIDTHS,
  QUOTE_CELL,
  QUOTE_CENTER,
  QUOTE_HEAD,
  QUOTE_NUM,
} from "./garageRepairQuotePrint.style";
import "./garageCasePrint.locale";

const ADJUST_CELL = `${QUOTE_CELL} text-center font-bold`;
const LABEL_SPAN = 5;
const VALUE_SPAN = INSURANCE_QUOTE_COL_WIDTHS.length - LABEL_SPAN;

/** Tiền làm tròn đồng, kiểu số của mẫu báo giá (`1,000,000`). */
const money = (value: number) => formatQuotePrintNumber(Math.round(value));

/**
 * Bảng hạng mục của báo giá xe bảo hiểm: dịch vụ rồi phụ tùng, STT đánh liền, mỗi dòng tách KHTT và BHTT (trước
 * thuế). Cuối bảng là Thành tiền, Tiền thuế, Tổng cộng rồi Giảm giá, Miễn thường, Giảm trừ, Nội bộ khuyến mại.
 */
export function GarageInsuranceQuotePrintLines({
  rows,
  totals,
  adjustments,
}: GarageInsuranceSettlementPrintLinesProps) {
  const { t } = useV2Translation();
  const s = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.settlement.${key}`, fallback);
  const c = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.insuranceQuote.columns.${key}`, fallback);
  const heads = [
    t("v2.garageCasePrint.common.stt", "STT"),
    s("columns.jobName", "Tên công việc"),
    s("columns.unit", "ĐVT"),
    t("v2.garageCasePrint.common.quantity", "SL"),
    s("columns.vatRate", "% VAT"),
    s("columns.unitPrice", "Đơn giá"),
    s("columns.amount", "Thành tiền"),
    c("customerPay", "KHTT"),
    c("insurerPay", "BHTT"),
    c("discountRate", "Giảm giá"),
    c("total", "Tổng thành (VNĐ)"),
  ];
  const summary: [string, number][] = [
    [s("totals.amount", "Thành tiền"), totals.amount],
    [s("totals.tax", "Tiền thuế (VAT)"), totals.tax],
    [s("totals.total", "Tổng cộng"), totals.total],
  ];
  const adjustRows: [string, string][] = [
    [
      s("adjust.discount", "Giảm giá"),
      `${adjustments.discountRate.toFixed(2)}%`,
    ],
    [s("adjust.deductible", "Miễn thường"), money(adjustments.deductible)],
    [s("adjust.penalty", "Giảm trừ"), money(adjustments.penalty)],
    [
      s("adjust.internalPromotion", "Nội bộ khuyến mại"),
      money(adjustments.internalPromotion),
    ],
  ];
  return (
    <table
      className="w-full table-fixed border-collapse"
      data-testid="print-insurance-quote-lines"
    >
      <colgroup>
        {INSURANCE_QUOTE_COL_WIDTHS.map((width, index) => (
          <col key={index} style={{ width: `${width}pt` }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {heads.map((label) => (
            <th key={label} className={QUOTE_HEAD}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <td className={QUOTE_CENTER}>{row.stt}</td>
            <td className={QUOTE_CELL}>{row.name}</td>
            <td className={QUOTE_CENTER}>{row.unit}</td>
            <td className={QUOTE_CENTER}>
              {formatQuotePrintNumber(row.quantity)}
            </td>
            <td className={QUOTE_CENTER}>
              {formatQuotePrintPercent(row.taxRate)}
            </td>
            <td className={QUOTE_NUM}>
              {formatQuotePrintNumber(row.unitPrice)}
            </td>
            <td className={QUOTE_NUM}>{money(row.amount)}</td>
            <td className={QUOTE_NUM}>{money(row.customerAmount)}</td>
            <td className={QUOTE_NUM}>{money(row.insurerAmount)}</td>
            <td className={QUOTE_CENTER}>
              {formatQuotePrintPercent(row.discountRate ?? 0)}
            </td>
            <td className={QUOTE_NUM}>{money(row.afterDiscount)}</td>
          </tr>
        ))}
        {summary.map(([label, value]) => (
          <tr key={label} className="font-bold">
            <td colSpan={LABEL_SPAN} className={QUOTE_CELL}>
              {label}
            </td>
            <td colSpan={VALUE_SPAN} className={QUOTE_NUM}>
              {money(value)}
            </td>
          </tr>
        ))}
      </tbody>
      <tbody data-testid="print-insurance-quote-adjustments">
        {adjustRows.map(([label, value]) => (
          <tr key={label}>
            <td colSpan={LABEL_SPAN} className={ADJUST_CELL}>
              {label}
            </td>
            <td colSpan={VALUE_SPAN} className={ADJUST_CELL}>
              {value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
