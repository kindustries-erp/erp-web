import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import {
  useAssetLoadError,
  useAssetReportQuery,
} from "../../../api/fixedAssetsQueries";
import { defaultMonth } from "../../../domain/fixedAssets.rules";
import { useAssetText } from "../../../hooks/useAssetText";
import { AssetMonthSelect } from "../../molecules/asset-selects";
import {
  buildExpenseColumns,
  buildLedgerColumns,
  buildReportColumns,
  pivotExpenses,
} from "./assetReport.columns";

function ReportTable<T>({
  id,
  title,
  hint,
  columns,
  rows,
  rowKey,
  loading,
  empty,
}: {
  id: string;
  title: string;
  hint?: string;
  columns: V2Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading: boolean;
  empty: string;
}) {
  return (
    <section className="space-y-2" data-testid={`asset-report-${id}`}>
      <V2Text as="h3" variant="section-title">
        {title}
      </V2Text>
      {hint && (
        <V2Text as="p" variant="body-sm" color="muted">
          {hint}
        </V2Text>
      )}
      <V2StandardTable<T>
        tableId={`fixed-assets-report-${id}`}
        mode="client"
        columns={columns}
        items={rows}
        loading={loading}
        getRowKey={rowKey}
        hideToolbar
        hidePagination
        enableColumnVisibility={false}
        emptyLabel={empty}
      />
    </section>
  );
}

/** Báo cáo: tăng giảm trong kỳ, chi phí theo tháng và đối chiếu với sổ cái. */
export function AssetReportPanel() {
  const a = useAssetText();
  const [from, setFrom] = React.useState(() => defaultMonth());
  const [to, setTo] = React.useState(from);
  const report = useAssetReportQuery(from, to);
  useAssetLoadError(report.error);
  const loading = report.isFetching;
  const months = React.useMemo(
    () =>
      [...new Set((report.data?.expenses ?? []).map((e) => e.period))].sort(),
    [report.data],
  );
  const mismatch = (report.data?.ledger ?? []).some((r) => r.difference !== 0);
  const empty = a("report.empty");

  return (
    <div className="space-y-5" data-testid="asset-report-panel">
      <div className="flex flex-wrap items-center gap-3">
        <V2Text as="span">{a("report.from")}</V2Text>
        <AssetMonthSelect
          label={a("report.from")}
          value={from}
          onChange={(v) => {
            setFrom(v);
            if (v > to) setTo(v);
          }}
        />
        <V2Text as="span">{a("report.to")}</V2Text>
        <AssetMonthSelect
          label={a("report.to")}
          value={to}
          onChange={(v) => {
            setTo(v);
            if (v < from) setFrom(v);
          }}
        />
      </div>
      <ReportTable
        id="moves"
        title={a("report.moves")}
        columns={buildReportColumns(a)}
        rows={report.data?.rows ?? []}
        rowKey={(r) => `${r.branchId}-${r.assetClass}-${r.invoiceFlag}`}
        loading={loading}
        empty={empty}
      />
      <ReportTable
        id="expenses"
        title={a("report.expenses")}
        hint={a("report.expensesHint")}
        columns={buildExpenseColumns(a, months)}
        rows={pivotExpenses(report.data?.expenses ?? [])}
        rowKey={(r) => r.key}
        loading={loading}
        empty={empty}
      />
      {mismatch && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {a("report.mismatch")}
        </V2AlertBanner>
      )}
      <ReportTable
        id="ledger"
        title={a("report.ledger")}
        hint={a("report.ledgerHint")}
        columns={buildLedgerColumns(a)}
        rows={report.data?.ledger ?? []}
        rowKey={(r) => `${r.account}-${r.branchId}-${r.invoiceFlag}`}
        loading={loading}
        empty={empty}
      />
    </div>
  );
}
