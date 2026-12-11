import { V2Text, type V2Column } from "@/v2/shared/components";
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

const PARTY_KEY: Record<DebtPartyType, keyof DebtAmounts & string> = {
  CUSTOMER: "customerBalance",
  INSURER: "insurerBalance",
  SUPPLIER: "supplierBalance",
  COMMISSION_BROKER: "commissionBalance",
};

/** Cột phát sinh, đã trả, còn nợ, phần theo bên của chiều nợ, tuổi nợ lớn nhất. */
export function debtMoneyColumns<T extends DebtAmounts>(
  t: DebtTranslate,
  direction: DebtDirection,
  withParties: boolean,
): V2Column<T>[] {
  const f = (k: string, fb: string) => t(`v2.debts.fields.${k}`, fb);
  const parties = withParties
    ? debtPartiesOf(direction).map((p) =>
        debtAmountColumn<T>(PARTY_KEY[p], t(`v2.debts.parties.${p}`, p), {
          size: 130,
        }),
      )
    : [];
  return [
    debtAmountColumn<T>("totalAmount", f("totalAmount", "Phát sinh")),
    debtAmountColumn<T>("paidAmount", f("paidAmount", "Đã thanh toán")),
    debtAmountColumn<T>("balanceAmount", f("balanceAmount", "Còn nợ"), {
      size: 150,
      mobileSlot: "meta",
      strong: true,
    }),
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
