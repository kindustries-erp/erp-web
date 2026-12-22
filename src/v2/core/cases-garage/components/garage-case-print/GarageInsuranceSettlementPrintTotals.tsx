import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatPrintNumber } from "./garageCasePrint.helper";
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
  advisorName: string;
  /** Độ rộng 5 cột bảng chia; mặc định theo mẫu Quyết toán lệnh. */
  widths?: number[];
  /** Kiểu số của mẫu; tiền luôn làm tròn đồng. */
  format?: (value: number) => string;
}

/** Dưới bảng hạng mục: bảng chia theo bên trả và hai ô chữ ký (dùng chung Quyết toán lệnh, Báo giá bảo hiểm). */
export function GarageInsuranceSettlementPrintTotals({
  split,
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
  const splitRows: [string, keyof GarageSettlementPartyAmounts][] = [
    [s("split.amount", "Thành tiền"), "preTax"],
    [s("split.tax", "Thuế"), "tax"],
    [s("split.grandTotal", "Tổng cộng"), "afterTax"],
  ];
  const signers: [string, string][] = [
    [s("signCustomer", "KHÁCH HÀNG"), ""],
    [s("signAdvisor", "CỐ VẤN DỊCH VỤ"), advisorName],
  ];
  return (
    <>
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
          {splitRows.map(([label, key]) => (
            <tr key={key}>
              <td className={SPLIT_LABEL}>{label}</td>
              {parties.map((party, index) => (
                <td key={index} className={SPLIT_CELL}>
                  {format(Math.round(party[key]))}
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
    </>
  );
}
