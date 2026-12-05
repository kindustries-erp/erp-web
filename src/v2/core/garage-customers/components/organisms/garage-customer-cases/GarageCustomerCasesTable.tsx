import * as React from "react";
import {
  buildGarageCustomerCaseColumns,
  type GarageCaseListItem,
} from "@/v2/core/cases-garage";
import {
  V2StandardTable,
  V2Text,
  applyV2ColumnSummaries,
  createInitialQuery,
  getV2SummaryKeys,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { useGarageCustomerCasesQuery } from "../../../api/queries/useGarageCustomerDocumentsQueries";
import type { GarageCustomerKeys } from "../../../api/garageCustomerKeys";

export const GARAGE_CUSTOMER_CASES_TABLE_ID =
  "v2-garage-customer-profile-cases";

export interface GarageCustomerCasesTableProps {
  customerId: string;
  keys: GarageCustomerKeys;
  /** Mở phiếu dịch vụ (bỏ trống thì bấm mã phiếu không làm gì). */
  onOpenCase?: (caseId: string) => void;
}

const noop = () => undefined;

/** Phiếu dịch vụ của khách (mọi chi nhánh), dùng chung cột với tab Khách hàng của drawer phiếu. */
export function GarageCustomerCasesTable({
  customerId,
  keys,
  onOpenCase,
}: GarageCustomerCasesTableProps) {
  const { t, locale } = useV2Translation();
  const baseColumns = React.useMemo(
    () =>
      buildGarageCustomerCaseColumns({
        t,
        locale,
        currentCaseId: "",
        onOpenDetail: (item) => (onOpenCase ?? noop)(item.id),
      }),
    [t, locale, onOpenCase],
  );
  const [query, setQuery] = React.useState<V2TableQuery>(() =>
    createInitialQuery(),
  );
  const result = useGarageCustomerCasesQuery({
    keys,
    customerId,
    query: { ...query, summaryKeys: getV2SummaryKeys(baseColumns) },
  });
  const columns = React.useMemo(
    () => applyV2ColumnSummaries(baseColumns, result.data?.summaries ?? {}),
    [baseColumns, result.data?.summaries],
  );

  if (result.error && !result.data) {
    return (
      <V2Text variant="caption" color="muted" role="alert">
        {t("v2.garageCustomersPage.history.loadError")}
      </V2Text>
    );
  }

  return (
    <V2StandardTable<GarageCaseListItem>
      tableId={GARAGE_CUSTOMER_CASES_TABLE_ID}
      mode="server"
      columns={columns}
      items={result.data?.items ?? []}
      total={result.data?.pagination.total ?? 0}
      loading={result.isFetching}
      getRowKey={(row) => row.id}
      onQueryChange={setQuery}
      emptyLabel={t(
        "v2.garageCustomersPage.history.emptyCases",
        "Khách chưa có phiếu dịch vụ",
      )}
      toolbar={{ enableFullscreen: false }}
      containerClassName="min-h-[280px]"
    />
  );
}
