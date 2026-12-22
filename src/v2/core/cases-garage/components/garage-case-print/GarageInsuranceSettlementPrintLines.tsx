import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatPrintNumber,
  formatPrintNumberOrBlank,
} from "./garageCasePrint.helper";
import type { GarageInsuranceSettlementPrintModel } from "./garageInsuranceSettlementPrint.helper";
import {
  QUOTE_CELL,
  QUOTE_CENTER,
  QUOTE_HEAD,
  QUOTE_NUM,
  SETTLEMENT_COL_WIDTHS,
} from "./garageRepairQuotePrint.style";
import "./garageCasePrint.locale";

const ADJUST_CELL = `${QUOTE_CELL} text-center font-bold`;

/** Tỷ lệ giảm giá có hai số lẻ kiểu Việt (`10,00%`). */
const rate = (value: number) =>
  `${value.toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

/** Phần trăm kiểu số Việt (`8%`, `0%`); trống thì ô trống. */
const percent = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : `${formatPrintNumber(value)}%`;

export interface GarageInsuranceSettlementPrintLinesProps {
  rows: GarageInsuranceSettlementPrintModel["rows"];
  totals: GarageInsuranceSettlementPrintModel["totals"];
  adjustments: GarageInsuranceSettlementPrintModel["adjustments"];
}

/**
 * Bảng hạng mục của Quyết toán lệnh: các dòng dịch vụ rồi phụ tùng đánh số liền, cuối bảng là Thành tiền,
 * Tiền thuế (VAT), Tổng cộng ở cột Tổng thành; Đơn giá XHĐ là tiền sau giảm giá cả phiếu. Ngay dưới (cùng bảng
 * để cột thẳng hàng) là Giảm giá, Miễn thường, Giảm trừ, Nội bộ khuyến mại: nhãn thẳng ô nhãn Thành tiền, giá trị
 * kéo tới hết cột Tổng thành, cột Đơn giá XHĐ để trống không viền.
 */
export function GarageInsuranceSettlementPrintLines({
  rows,
  totals,
  adjustments,
}: GarageInsuranceSettlementPrintLinesProps) {
  const { t } = useV2Translation();
  const s = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.settlement.${key}`, fallback);
  const heads = [
    t("v2.garageCasePrint.common.stt", "STT"),
    s("columns.jobName", "Tên công việc"),
    s("columns.unit", "ĐVT"),
    t("v2.garageCasePrint.common.quantity", "SL"),
    s("columns.vatRate", "% VAT"),
    s("columns.unitPrice", "Đơn giá"),
    s("columns.amount", "Thành tiền"),
    s("columns.discountRate", "Giảm"),
    s("columns.total", "Tổng thành"),
    s("columns.invoicePrice", "Đơn giá XHĐ"),
  ];
  const summary: [string, number, number | null][] = [
    [s("totals.amount", "Thành tiền"), totals.amount, null],
    [s("totals.tax", "Tiền thuế (VAT)"), totals.tax, null],
    [s("totals.total", "Tổng cộng"), totals.total, totals.invoiceTotal],
  ];
  const adjustRows: [string, string][] = [
    [s("adjust.discount", "Giảm giá"), rate(adjustments.discountRate)],
    [
      s("adjust.deductible", "Miễn thường"),
      formatPrintNumber(adjustments.deductible),
    ],
    [s("adjust.penalty", "Giảm trừ"), formatPrintNumber(adjustments.penalty)],
    [
      s("adjust.internalPromotion", "Nội bộ khuyến mại"),
      formatPrintNumber(adjustments.internalPromotion),
    ],
  ];
  return (
    <table
      className="w-full table-fixed border-collapse"
      data-testid="print-settlement-lines"
    >
      <colgroup>
        {SETTLEMENT_COL_WIDTHS.map((width, index) => (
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
            <td className={QUOTE_CENTER}>{formatPrintNumber(row.quantity)}</td>
            <td className={QUOTE_CENTER}>{percent(row.taxRate)}</td>
            <td className={QUOTE_NUM}>{formatPrintNumber(row.unitPrice)}</td>
            <td className={QUOTE_NUM}>{formatPrintNumber(row.amount)}</td>
            <td className={QUOTE_CENTER}>{percent(row.discountRate ?? 0)}</td>
            <td className={QUOTE_NUM}>
              {formatPrintNumber(row.afterDiscount)}
            </td>
            <td className={QUOTE_NUM}>
              {formatPrintNumberOrBlank(row.invoiceAmount)}
            </td>
          </tr>
        ))}
        {summary.map(([label, value, invoice]) => (
          <tr key={label} className="font-bold">
            <td colSpan={5} className={QUOTE_CELL}>
              {label}
            </td>
            <td colSpan={3} className={QUOTE_CELL} />
            <td className={QUOTE_NUM}>{formatPrintNumber(value)}</td>
            <td className={QUOTE_NUM}>
              {invoice === null ? "" : formatPrintNumber(invoice)}
            </td>
          </tr>
        ))}
      </tbody>
      <tbody data-testid="print-settlement-adjustments">
        {adjustRows.map(([label, value]) => (
          <tr key={label}>
            <td colSpan={5} className={ADJUST_CELL}>
              {label}
            </td>
            <td colSpan={4} className={ADJUST_CELL}>
              {value}
            </td>
            <td className="border-0" />
          </tr>
        ))}
      </tbody>
    </table>
  );
}
