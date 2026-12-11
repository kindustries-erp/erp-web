import {
  GarageCustomerDebtSummary,
  type GarageCaseListItem,
} from "@/v2/core/cases-garage";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2StandardTable } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { casesApi } from "../../api/casesApi";
import { scopeCustomerOptionFilters } from "./customerCaseColumnOptions";
import {
  GARAGE_CUSTOMER_CASES_TABLE_ID,
  useCustomerCasesTable,
  type GarageCaseSelectHandler,
} from "./useCustomerCasesTable";

const OPTIONS_PAGE_SIZE = 20;

export interface GarageCaseCustomerPanelProps {
  caseId: string;
  caseCode: string;
  onSelectCase: GarageCaseSelectHandler;
}

/** Tab Khách hàng: thẻ công nợ và mọi phiếu của khách. Dựng lại khi đổi phiếu (`key`). */
export function GarageCaseCustomerPanel({
  caseId,
  caseCode,
  onSelectCase,
}: GarageCaseCustomerPanelProps) {
  const { t } = useV2Translation();
  const table = useCustomerCasesTable(caseId, onSelectCase);
  const { data, error, isFetching, refetch } = table.result;

  if (!data) {
    return error ? (
      <V2Text variant="caption" color="muted" role="alert">
        {t("v2.garageCasesPage.drawer.customerFailed")}
      </V2Text>
    ) : (
      <V2Skeleton className="h-64 w-full" />
    );
  }
  const { customer } = data.extraData;

  return (
    <V2Stack gap="sm" data-testid="garage-case-customer">
      <GarageCustomerDebtSummary {...data.extraData} />
      {error && (
        <V2Text variant="caption" className="text-warn-fg" role="alert">
          {t("v2.garageCasesPage.drawer.customerFailed")}
        </V2Text>
      )}
      <V2StandardTable<GarageCaseListItem>
        tableId={GARAGE_CUSTOMER_CASES_TABLE_ID}
        mode="server"
        columns={table.columns}
        items={data.items}
        total={data.pagination.total}
        loading={isFetching}
        getRowKey={(row) => row.id}
        getRowClassName={table.getRowClassName}
        rowActions={table.rowActions}
        onQueryChange={table.setQuery}
        fetchOptions={({ columnKey, search, pageParam, filtersStr }) =>
          casesApi.columnOptions({
            column: columnKey,
            search,
            page: pageParam,
            pageSize: OPTIONS_PAGE_SIZE,
            filters: scopeCustomerOptionFilters(filtersStr, customer, caseCode),
          })
        }
        toolbar={{ search: {}, onRefresh: () => void refetch() }}
        emptyLabel={t("v2.garageCasesPage.empty")}
        containerClassName="min-h-[360px]"
      />
    </V2Stack>
  );
}
