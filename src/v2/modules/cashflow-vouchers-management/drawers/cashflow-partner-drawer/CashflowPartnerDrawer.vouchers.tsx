import * as React from "react";
import { buildCashflowAmountColumns } from "@/v2/core/cashflow-vouchers";
import {
  V2Button,
  V2StandardTable,
  V2TableDateCell,
  V2TableText,
  V2Text,
  createInitialQuery,
  type V2Column,
} from "@/v2/shared/components";
import { applyV2ColumnSummaries } from "@/v2/shared/components/templates/v2-module-page";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { CashflowPartnerVouchersFilter } from "../../api/cashflowOverviewApi";
import type { CashflowManagementRow } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowPartnerVouchersQuery } from "../../api/queries/useCashflowOverviewQueries";

const buildColumns = (
  t: (key: string, fallback?: string) => string,
  onOpen: (id: string) => void,
): V2Column<CashflowManagementRow>[] => {
  const k = (key: string) => t(`v2.cashflowManagement.columns.${key}`);
  const text = (value: string | null) => (
    <V2Text as="span" truncate>
      {value || "—"}
    </V2Text>
  );
  return [
    {
      key: "transDate",
      label: k("transDate"),
      size: 120,
      mobileSlot: "subtitle",
      cell: (row) => (
        <V2TableDateCell date={row.transDate} timeFallback={row.transactedAt} />
      ),
    },
    {
      key: "referenceNumber",
      label: k("referenceNumber"),
      size: 160,
      mobileSlot: "title",
      cell: (row) => (
        <V2TableText
          text={row.referenceNumber || row.voucherCode}
          textClassName="max-md:min-h-11"
          onTextClick={() => onOpen(row.id)}
        />
      ),
    },
    {
      key: "description",
      label: k("description"),
      size: 460,
      cell: (row) => text(row.description),
    },
    ...buildCashflowAmountColumns<CashflowManagementRow>(t),
  ];
};

const withSummary = (query: V2TableQuery): V2TableQuery => ({
  ...query,
  summaryKeys: ["signedAmount"],
});

const shortDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

export interface CashflowPartnerVouchersProps {
  filter: CashflowPartnerVouchersFilter;
  /** Có khi đang xem riêng một tháng: quay về cả kỳ */
  onReset?: () => void;
  onOpenVoucher: (id: string) => void;
}

/** Giao dịch của đối tượng trong khoảng ngày đang chọn; nơi gọi đặt `key` theo khoảng ngày. */
export const CashflowPartnerVouchers: React.FC<
  CashflowPartnerVouchersProps
> = ({ filter, onReset, onOpenVoucher }) => {
  const { t } = useV2Translation();
  const p = "v2.cashflowVouchers.partnerFlow";
  const [query, setQuery] = React.useState(() =>
    withSummary(createInitialQuery()),
  );
  const { data, isFetching } = useCashflowPartnerVouchersQuery(query, filter);
  const columns = React.useMemo(
    () =>
      applyV2ColumnSummaries(buildColumns(t, onOpenVoucher), data?.summaries),
    [t, data?.summaries, onOpenVoucher],
  );

  return (
    <section className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
        <V2Text as="h3" weight="semibold">
          {t(`${p}.vouchersTitle`, {
            from: shortDate(filter.from),
            to: shortDate(filter.to),
          })}
        </V2Text>
        {onReset && (
          <V2Button
            type="button"
            variant="outline"
            className="min-h-11 sm:min-h-9"
            onClick={onReset}
          >
            {t(`${p}.backToPeriod`)}
          </V2Button>
        )}
      </div>
      <V2StandardTable<CashflowManagementRow>
        tableId="v2-cashflow-partner-vouchers"
        mode="server"
        columns={columns}
        items={data?.items ?? []}
        total={data?.total ?? 0}
        loading={isFetching}
        getRowKey={(row) => row.id}
        onQueryChange={(next) => setQuery(withSummary(next))}
        onRowClick={(row) => onOpenVoucher(row.id)}
        emptyLabel={t(`${p}.noVouchers`)}
        hideToolbar
        className="max-md:h-auto max-md:shrink-0"
        containerClassName="min-h-[320px]"
      />
    </section>
  );
};
