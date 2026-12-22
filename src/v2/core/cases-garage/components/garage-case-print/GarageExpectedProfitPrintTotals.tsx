import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatPrintNumber,
  type GarageExpectedProfitPrintModel,
} from "./garageCasePrint.helper";
import "./garageCasePrint.locale";

type Row = { label: string; value: number; indent?: boolean; bold?: boolean };

/** Danh sách tổng và giá vốn căn phải, kết thúc bằng lãi tạm tính. */
export function GarageExpectedProfitPrintTotals({
  totals,
}: {
  totals: GarageExpectedProfitPrintModel["totals"];
}) {
  const { t } = useV2Translation();
  const l = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.profit.totals.${key}`, fallback);
  const rows: Row[] = [
    { label: l("amount", "Tổng thành tiền"), value: totals.amount },
    { label: l("discount", "Chiết khấu"), value: totals.discount },
    {
      label: l("afterDiscount", "Tổng tiền sau Chiết Khấu"),
      value: totals.afterDiscount,
      bold: true,
    },
    {
      label: l("deductible", "Chi phí khấu trừ + chế tài"),
      value: totals.deductible,
    },
    {
      label: l("afterPenalty", "Chi phí sau chế tài"),
      value: totals.afterPenalty,
    },
    { label: l("vat", "Thuế VAT"), value: totals.vat },
    { label: l("customerPay", "Khách hàng TT"), value: totals.customerPay },
    { label: l("insurerPay", "Bảo Hiểm TT"), value: totals.insurerPay },
    { label: l("afterVat", "Tổng tiền sau VAT"), value: totals.afterVat },
    {
      label: l("commission", "Chi phí hoa hồng"),
      value: totals.commissions.general,
    },
    {
      label: l("insurerCommission", "Chi phí hoa hồng GĐV"),
      value: totals.commissions.insurer,
    },
    {
      label: l("brokerCommission", "Chi phí hoa hồng MG"),
      value: totals.commissions.broker,
    },
    {
      label: l("partsInCase", "Chi phí phụ tùng trong phiếu"),
      value: totals.costs.partsInCase,
      indent: true,
    },
    ...(totals.costs.servicesInCase
      ? [
          {
            label: l("servicesInCase", "Chi phí dịch vụ trong phiếu"),
            value: totals.costs.servicesInCase,
            indent: true,
          },
        ]
      : []),
    {
      label: l("partsOutside", "Chi phí phụ tùng ngoài phiếu"),
      value: totals.costs.partsOutside,
      indent: true,
    },
    {
      label: l("outsource", "Chi phí gia công thuê ngoài"),
      value: totals.costs.outsource,
      indent: true,
    },
    {
      label: l("totalCost", "Tổng Chi Phí giá vốn tạm tính"),
      value: totals.totalCost,
      bold: true,
    },
    { label: l("profit", "Lãi tạm tính"), value: totals.profit, bold: true },
    {
      label: l("profitWithTax", "Lãi tạm tính có thuế"),
      value: totals.profitWithTax,
      bold: true,
    },
  ];
  return (
    <dl
      className="ml-auto mt-2 w-7/12 break-inside-avoid"
      data-testid="print-profit-totals"
    >
      {rows.map((row) => (
        <div
          key={row.label}
          className={`flex justify-between gap-2 ${row.indent ? "pl-4" : ""} ${row.bold ? "font-bold" : ""}`}
        >
          <dt>{row.label}</dt>
          <dd>{formatPrintNumber(row.value)}</dd>
        </div>
      ))}
    </dl>
  );
}
