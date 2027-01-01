import * as React from "react";
import { Info } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2InfoHint } from "@/v2/shared/components/molecules/v2-info-hint";
import { V2Panel } from "@/v2/shared/components/molecules/v2-panel";
import {
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { debtMonthText } from "../../../domain/rules/debtGroupBy.rule";
import {
  formatDebtMonthAmount,
  sumDebtMonths,
} from "../../../domain/rules/debtMonths.rule";
import type { DebtMonth } from "../../../domain/types/debtAnalytics.types";
import { DebtMonthCard, type DebtMonthSides } from "./DebtMonthCard";

export interface DebtMonthTableProps {
  /** Cũ trước, mới sau (như API); bảng hiện tháng mới nhất ở trên */
  months?: DebtMonth[];
  loading?: boolean;
  /** Bấm một tháng để xem phiếu phải thu của tháng đó */
  onSelect: (month: string) => void;
  className?: string;
}

const AMOUNT_COLUMNS = [
  "receivable",
  "customer",
  "insurer",
  "payable",
  "parts",
  "outsource",
  "commission",
] as const;

/** Công nợ theo tháng phát sinh: số phát sinh và phần còn lại theo từng bên; dòng tổng khớp các thẻ tổng. */
export const DebtMonthTable: React.FC<DebtMonthTableProps> = ({
  months = [],
  loading = false,
  onSelect,
  className,
}) => {
  const { t } = useV2Translation();
  const m = (key: string) => t(`v2.debts.monthTable.${key}`);
  const rows = React.useMemo(() => [...months].reverse(), [months]);
  const total = React.useMemo(() => sumDebtMonths(months), [months]);

  const columns: V2DrawerLinesColumn[] = [
    { id: "month", header: m("month"), width: 96 },
    { id: "cases", header: m("cases"), width: 76, align: "right" },
    ...AMOUNT_COLUMNS.map((id) => ({
      id,
      header: m(id),
      grow: true,
      minWidth: id === "outsource" ? 160 : 128,
      align: "right" as const,
    })),
  ];
  const cells = ({
    receivable: r,
    payable: p,
  }: DebtMonthSides): Record<string, React.ReactNode> => {
    const strong = (value: number) => (
      <V2Text as="span" variant="body-sm" weight="semibold">
        {formatDebtMonthAmount(value)}
      </V2Text>
    );
    const { unclassified } = p.remainingBy;
    return {
      cases: r.caseCount,
      receivable: strong(r.total),
      customer: formatDebtMonthAmount(r.remainingBy.customer),
      insurer: formatDebtMonthAmount(r.remainingBy.insurer),
      payable: strong(p.total),
      parts: (
        <div className="flex items-center justify-end">
          {unclassified > 0 && (
            <V2InfoHint
              ariaLabel={m("unclassifiedLabel")}
              icon={Info}
              content={t("v2.debts.monthTable.unclassified", {
                amount: formatDebtMonthAmount(unclassified),
              })}
            />
          )}
          {formatDebtMonthAmount(p.remainingBy.parts)}
        </div>
      ),
      outsource: formatDebtMonthAmount(p.remainingBy.outsource),
      commission: formatDebtMonthAmount(p.remainingBy.commission),
    };
  };

  if (loading) return <V2Skeleton className="h-64 w-full" />;
  return (
    <V2Panel elevated className={className}>
      <div data-testid="debt-month-table" className="hidden md:block">
        <V2DrawerLinesTable
          ariaLabel={t("v2.debts.overview.months")}
          columns={columns}
          rows={rows}
          getRowKey={(row) => row.month}
          renderCell={(column, row) =>
            column.id === "month" ? (
              <V2Button
                type="button"
                variant="link"
                size="sm"
                className="h-8 px-1 tabular-nums"
                disabled={!row.receivable.caseCount}
                onClick={() => onSelect(row.month)}
              >
                {debtMonthText(row.month)}
              </V2Button>
            ) : (
              <div className="tabular-nums">{cells(row)[column.id]}</div>
            )
          }
          footerCells={cells(total)}
          footerLabel={m("total")}
          emptyLabel={t("v2.debts.empty")}
          maxHeight="440px"
        />
      </div>
      <div
        data-testid="debt-month-cards"
        className="flex flex-col gap-2 md:hidden"
      >
        {rows.map((row) => (
          <V2Button
            key={row.month}
            type="button"
            variant="outline"
            disabled={!row.receivable.caseCount}
            onClick={() => onSelect(row.month)}
            className="h-auto min-h-[44px] w-full whitespace-normal rounded-lg p-3 text-left font-normal disabled:opacity-100"
          >
            <DebtMonthCard
              {...row}
              title={`${m("month")} ${debtMonthText(row.month)}`}
            />
          </V2Button>
        ))}
        <div className="rounded-lg bg-muted p-3">
          <DebtMonthCard {...total} title={m("total")} />
        </div>
      </div>
      <V2Text as="p" variant="caption" color="muted" className="mt-2">
        {m("note")}
      </V2Text>
    </V2Panel>
  );
};
