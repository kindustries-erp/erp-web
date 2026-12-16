import type * as React from "react";
import {
  V2PaymentProgressCell,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import {
  NumberFilterOperator,
  TableColumnAlign,
} from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { V2MobileSlot } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import { debtPartiesOf } from "../../../domain/rules/debtGroupBy.rule";
import type {
  DebtAmounts,
  DebtDirection,
  DebtPartyKey,
  DebtPartyType,
} from "../../../domain/types/debtGroup.types";
import { DebtAgingBadge } from "../../molecules/debt-aging-badge";

export type DebtTranslate = (key: string, fallback?: string) => string;

const money = (v: number) => (v ? formatAmount(v) : "—");

/** Một cột tiền có header filter số và ô tổng theo `summaries` của API. */
export function debtAmountColumn<T extends DebtAmounts>(
  key: keyof DebtAmounts & string,
  label: string,
  opts: { size?: number; mobileSlot?: V2MobileSlot; strong?: boolean } = {},
): V2Column<T> {
  return {
    key,
    ...headerFilter.amount(label),
    size: opts.size ?? 140,
    align: TableColumnAlign.RIGHT,
    mobileSlot: opts.mobileSlot ?? "hidden",
    summary: { variant: "amount", metricTitle: label },
    cell: (row) => (
      <V2Text as="span" weight={opts.strong ? "semibold" : undefined}>
        {money(row[key] as number)}
      </V2Text>
    ),
  };
}

type Money = keyof DebtAmounts & string;

/** Bên công nợ: khóa API và ba cột tiền (tổng, đã thu/trả, còn nợ). */
const PARTY: Record<DebtPartyType, [DebtPartyKey, Money, Money, Money]> = {
  CUSTOMER: ["customer", "customerTotal", "customerPaid", "customerBalance"],
  INSURER: ["insurer", "insurerTotal", "insurerPaid", "insurerBalance"],
  SUPPLIER: ["supplier", "supplierTotal", "supplierPaid", "supplierBalance"],
  COMMISSION_BROKER: [
    "commission",
    "commissionTotal",
    "commissionPaid",
    "commissionBalance",
  ],
};

/** Nội dung popup phiếu thu/chi của ô theo bên (module gọi API). */
export type DebtPaymentDetailsRenderer<T> = (
  row: T,
  party: DebtPartyKey,
) => React.ReactNode;

/** Ô tiến độ: dòng chính còn nợ, dòng phụ đã thu/trả kèm %, dòng cuối tổng. Khóa cột là cột còn nợ. */
function progressColumn<T extends DebtAmounts>(
  key: Money,
  label: string,
  pick: (row: T) => [number, number, number],
  paidLabel: string,
  opts: {
    size?: number;
    mobileSlot?: V2MobileSlot;
    details?: (row: T) => React.ReactNode;
    detailsTitle?: string;
  } = {},
): V2Column<T> {
  return {
    key,
    ...headerFilter.amount(label),
    size: opts.size ?? 170,
    align: TableColumnAlign.RIGHT,
    mobileSlot: opts.mobileSlot ?? "hidden",
    summary: { variant: "amount", metricTitle: label },
    cell: (row) => {
      const [total, paid, balance] = pick(row);
      return (
        <V2PaymentProgressCell
          total={total || null}
          paid={paid}
          balance={total || balance ? balance : null}
          paidLabel={paidLabel}
          details={paid > 0 ? opts.details?.(row) : undefined}
          detailsTitle={opts.detailsTitle}
        />
      );
    },
  };
}

/**
 * Cột tổng phải thu/phải trả (gộp phát sinh, đã thanh toán, còn nợ vào một ô), các bên của chiều nợ
 * (ô theo bên, bấm mở phiếu thu/chi), tuổi nợ lớn nhất. Lọc, sắp xếp, dòng tổng theo số còn nợ.
 */
export function debtMoneyColumns<T extends DebtAmounts>(
  t: DebtTranslate,
  direction: DebtDirection,
  withParties: boolean,
  renderDetails?: DebtPaymentDetailsRenderer<T>,
): V2Column<T>[] {
  const f = (k: string, fb: string) => t(`v2.debts.fields.${k}`, fb);
  const receivable = direction === "RECEIVABLE";
  const paidLabel = receivable
    ? f("received", "Đã thu")
    : f("paidOut", "Đã trả");
  const parties = withParties
    ? debtPartiesOf(direction).map((p) => {
        const [party, total, paid, balance] = PARTY[p];
        const label = t(`v2.debts.parties.${p}`, p);
        const title = (
          receivable
            ? f("receiptsTitle", "Phiếu thu {{party}}")
            : f("paymentsTitle", "Phiếu chi {{party}}")
        ).replace("{{party}}", label);
        return progressColumn<T>(
          balance,
          t(`v2.debts.partyColumns.${p}`, label),
          (row) =>
            [row[total], row[paid], row[balance]] as [number, number, number],
          paidLabel,
          {
            details: renderDetails
              ? (row) => renderDetails(row, party)
              : undefined,
            detailsTitle: title,
          },
        );
      })
    : [];
  return [
    progressColumn<T>(
      "balanceAmount",
      receivable
        ? f("receivableTotal", "Tổng phải thu")
        : f("payableTotal", "Tổng phải trả"),
      (row) => [row.totalAmount, row.paidAmount, row.balanceAmount],
      paidLabel,
      { size: 180, mobileSlot: "meta" },
    ),
    ...parties,
    {
      key: "maxAgingDays",
      ...headerFilter.qty(f("maxAgingDays", "Tuổi nợ (ngày)"), {
        quickPresets: [
          {
            key: "aging0_30",
            label: t("v2.debts.aging.aging0_30", "0–30 ngày"),
            filter: {
              operator: NumberFilterOperator.BETWEEN,
              value: "0",
              valueTo: "30",
            },
          },
          {
            key: "aging31_60",
            label: t("v2.debts.aging.aging31_60", "31–60 ngày"),
            filter: {
              operator: NumberFilterOperator.BETWEEN,
              value: "31",
              valueTo: "60",
            },
          },
          {
            key: "aging61_90",
            label: t("v2.debts.aging.aging61_90", "61–90 ngày"),
            filter: {
              operator: NumberFilterOperator.BETWEEN,
              value: "61",
              valueTo: "90",
            },
          },
          {
            key: "agingOver90",
            label: t("v2.debts.aging.agingOver90", "Trên 90 ngày"),
            filter: {
              operator: NumberFilterOperator.GREATER_THAN,
              value: "90",
            },
          },
        ],
      }),
      size: 110,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "badge",
      cell: (row) => <DebtAgingBadge days={row.maxAgingDays} />,
    },
  ];
}
