import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatPrintNumber } from "./garageCasePrint.helper";
import {
  hasGarageOverPayment,
  type GaragePrintPayment,
} from "./garageCasePrintPayment.helper";
import type {
  GarageInsuranceSettlementPrintModel,
  GarageSettlementPartyAmounts,
} from "./garageInsuranceSettlementPrint.helper";
import {
  QUOTE_CELL,
  QUOTE_SMALL,
  SETTLEMENT_SPLIT_WIDTHS,
} from "./garageRepairQuotePrint.style";
import "./garageCasePrint.locale";

/** Nội bộ ghi vào chi phí của xưởng, không phải khoản chờ thu, nên luôn bằng 0. */
const NO_PAYMENT: GaragePrintPayment = { paid: 0, remaining: 0, over: 0 };
/** Không biết chắc bên nào đã trả thì in gạch, không in số đoán. */
const UNKNOWN = "—";
const SPLIT_CELL = `${QUOTE_CELL} text-center font-bold italic`;
const SPLIT_LABEL = `${QUOTE_CELL} pr-[3pt] text-right font-bold italic`;

function Cols({ widths }: { widths: number[] }) {
  return (
    <colgroup>
      {widths.map((width, index) => (
        <col key={index} style={{ width: `${width}pt` }} />
      ))}
    </colgroup>
  );
}

export interface GarageInsuranceSettlementPrintTotalsProps {
  split: GarageInsuranceSettlementPrintModel["split"];
  payments: GarageInsuranceSettlementPrintModel["payments"];
  /** In các dòng Đã TT, Còn phải TT, Thu dư; báo giá xe bảo hiểm tắt. */
  showPayments?: boolean;
  advisorName: string;
  /** Độ rộng 5 cột bảng chia; mặc định theo mẫu Quyết toán lệnh. */
  widths?: number[];
  /** Kiểu số của mẫu; tiền luôn làm tròn đồng. */
  format?: (value: number) => string;
}

/** Dưới bảng hạng mục: bảng chia theo bên trả (phải trả; đã trả, còn lại, thu dư khi `showPayments`) và hai ô chữ ký (dùng chung Quyết toán lệnh, Báo giá bảo hiểm). */
export function GarageInsuranceSettlementPrintTotals({
  split,
  payments,
  showPayments = true,
  advisorName,
  widths = SETTLEMENT_SPLIT_WIDTHS,
  format = formatPrintNumber,
}: GarageInsuranceSettlementPrintTotalsProps) {
  const { t } = useV2Translation();
  const s = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.settlement.${key}`, fallback);
  const parties: GarageSettlementPartyAmounts[] = [
    split.internal,
    split.customer,
    split.insurer,
    split.total,
  ];
  const paid = [
    NO_PAYMENT,
    payments.customer,
    payments.insurer,
    payments.total,
  ];
  const q = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.quote.${key}`, fallback);
  const due = (key: keyof GarageSettlementPartyAmounts) =>
    parties.map((party) => party[key]);
  const payment = (key: keyof GaragePrintPayment) =>
    paid.map((party) => party?.[key] ?? null);
  const splitRows: [string, (number | null)[]][] = [
    [s("split.amount", "Thành tiền"), due("preTax")],
    [s("split.tax", "Thuế"), due("tax")],
    [s("split.grandTotal", "Tổng cộng"), due("afterTax")],
  ];
  if (showPayments) {
    splitRows.push(
      [q("paid", "Đã TT"), payment("paid")],
      [q("remaining", "Còn phải TT"), payment("remaining")],
    );
    if (hasGarageOverPayment(payments.total))
      splitRows.push([q("over", "Thu dư"), payment("over")]);
  }
  const signers: [string, string][] = [
    [s("signCustomer", "KHÁCH HÀNG"), ""],
    [s("signAdvisor", "CỐ VẤN DỊCH VỤ"), advisorName],
  ];
  return (
    // Bảng chia và chữ ký luôn cùng trang, không để riêng chữ ký sang trang sau.
    <div className="break-inside-avoid">
      <table
        className="mt-[10pt] table-fixed border-collapse"
        data-testid="print-settlement-split"
      >
        <Cols widths={widths} />
        <thead>
          <tr>
            <th className={SPLIT_CELL} />
            <th className={SPLIT_CELL}>
              {s("split.internal", "Nội bộ thanh toán")}
            </th>
            <th className={SPLIT_CELL}>
              {s("split.customer", "Khách hàng thanh toán")}
            </th>
            <th className={SPLIT_CELL}>
              {s("split.insurer", "BH thanh toán")}
            </th>
            <th className={SPLIT_CELL}>{s("split.total", "Tổng thành")}</th>
          </tr>
        </thead>
        <tbody>
          {splitRows.map(([label, values]) => (
            <tr key={label}>
              <td className={SPLIT_LABEL}>{label}</td>
              {values.map((value, index) => (
                <td key={index} className={SPLIT_CELL}>
                  {value === null ? UNKNOWN : format(Math.round(value))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-[12pt] grid grid-cols-[270pt_222pt] text-center">
        {signers.map(([label, name]) => (
          <div key={label}>
            <p className="font-bold">{label}</p>
            <p className={`${QUOTE_SMALL} mt-[2.1pt] italic`}>
              {s("signNote", "(Ký và ghi rõ họ tên)")}
            </p>
            {name ? <p className="mt-[38.5pt] font-bold">{name}</p> : null}
          </div>
        ))}
      </div>
    </div>
  );
}
