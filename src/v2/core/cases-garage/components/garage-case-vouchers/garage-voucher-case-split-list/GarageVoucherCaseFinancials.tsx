import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatGarageMoney } from "../../../cases/garageCaseMoney.format";
import type { GarageVoucherType } from "../garageCaseVoucherDraft.helper";
import type { GarageVoucherCaseSplitItem } from "../garageVoucherCaseSplit.rule";
import { garageVoucherCaseSettled } from "./garageVoucherCaseFinancials.rule";

interface Cell {
  key: string;
  label: string;
  value: number | null | undefined;
}

export interface GarageVoucherCaseFinancialsProps {
  item: GarageVoucherCaseSplitItem;
  voucherType: GarageVoucherType;
}

/**
 * Mini table công nợ của phiếu DV đã chọn, đặt ngay dưới ô phiếu DV: hàng Thu (doanh thu, phải thu BH/KH,
 * đã thu, còn phải thu) và hàng Chi (chi phí, phải trả, đã trả, còn phải trả). Hàng không thuộc loại phiếu đang lập bị làm mờ.
 */
export function GarageVoucherCaseFinancials({
  item,
  voucherType,
}: GarageVoucherCaseFinancialsProps) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.garageCaseVouchers.split.${key}`);
  const { collected, paid } = garageVoucherCaseSettled(item);
  const rows: { key: GarageVoucherType; label: string; cells: Cell[] }[] = [
    {
      key: "RECEIPT",
      label: tr("rowReceipt"),
      cells: [
        { key: "revenue", label: tr("labelRevenue"), value: item.revenue },
        {
          key: "insurer",
          label: tr("labelInsurer"),
          value: item.insurerReceivable,
        },
        {
          key: "customer",
          label: tr("labelCustomer"),
          value: item.customerReceivable,
        },
        { key: "collected", label: tr("labelCollected"), value: collected },
        {
          key: "receivable",
          label: tr("labelReceivable"),
          value: item.balance,
        },
      ],
    },
    {
      key: "PAYMENT",
      label: tr("rowPayment"),
      cells: [
        { key: "cost", label: tr("labelCost"), value: item.cost },
        {
          key: "payable",
          label: tr("labelPayable"),
          value: item.payableAmount,
        },
        { key: "paid", label: tr("labelPaid"), value: paid },
        {
          key: "remainingPayable",
          label: tr("labelRemainingPayable"),
          value: item.remainingPayable,
        },
      ],
    },
  ];

  return (
    <div
      role="table"
      className="flex flex-col gap-1 overflow-x-auto rounded-md bg-muted px-2 py-1.5"
      data-testid="garage-voucher-case-financials"
    >
      {rows.map((row) => (
        <div
          key={row.key}
          role="row"
          data-row={row.key}
          className={cn(
            "grid min-w-[30rem] grid-cols-[2rem_repeat(5,minmax(0,1fr))] items-start gap-x-3",
            row.key !== voucherType && "opacity-60",
          )}
        >
          <V2Text
            role="rowheader"
            variant="caption"
            color="muted"
            className="pt-0.5 font-medium"
          >
            {row.label}
          </V2Text>
          {row.cells.map((cell) => (
            <div key={cell.key} role="cell" className="flex min-w-0 flex-col">
              <V2Text variant="caption" color="muted">
                {cell.label}
              </V2Text>
              <V2Text
                variant="body-sm"
                className="tabular-nums"
                data-financial={cell.key}
              >
                {cell.value == null ? "—" : formatGarageMoney(cell.value)}
              </V2Text>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
