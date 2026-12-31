import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatPrintNumber,
  type GarageExpectedProfitPrintModel,
} from "./garageCasePrint.helper";
import { buildGarageExpectedProfitPrintRows } from "./garageExpectedProfitPrint.rows";
import "./garageCasePrint.locale";

/** Danh sách tổng và giá vốn căn phải, đánh số kèm công thức, kết thúc bằng lãi tạm tính. */
export function GarageExpectedProfitPrintTotals({
  totals,
}: {
  totals: GarageExpectedProfitPrintModel["totals"];
}) {
  const { t } = useV2Translation();
  return (
    <dl
      className="ml-auto mt-2 w-7/12 break-inside-avoid"
      data-testid="print-profit-totals"
    >
      {buildGarageExpectedProfitPrintRows(totals).map((row) => (
        <div
          key={row.key}
          className={`flex justify-between gap-2 ${row.indent ? "pl-4" : ""} ${row.bold ? "font-bold" : ""}`}
        >
          <dt>
            {t(`v2.garageCasePrint.profit.totals.${row.key}`, row.fallback)}{" "}
            <span className="font-normal">{row.note}</span>
          </dt>
          <dd>{formatPrintNumber(row.value)}</dd>
        </div>
      ))}
    </dl>
  );
}
