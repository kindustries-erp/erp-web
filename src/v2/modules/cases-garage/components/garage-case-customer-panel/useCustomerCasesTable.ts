import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  buildGarageCaseRowActions,
  buildGarageCustomerCaseColumns,
  type GarageCaseListItem,
} from "@/v2/core/cases-garage";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import {
  applyV2ColumnSummaries,
  getV2SummaryKeys,
} from "@/v2/shared/components/templates/v2-module-page";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { toCaseListParams } from "../../api/caseListParams";
import { useCaseCustomerCasesQuery } from "../../api/queries/useCaseDetailQueries";

export const GARAGE_CUSTOMER_CASES_TABLE_ID = "v2-garage-customer-cases-table";

/** Phiếu người dùng muốn mở từ bảng, và mở vào đâu. */
export enum GarageCaseOpenIntent {
  DETAIL = "detail",
  FINANCIALS = "financials",
  EDIT = "edit",
}

export type GarageCaseSelectHandler = (
  caseId: string,
  intent: GarageCaseOpenIntent,
) => void;

/** Cột, truy vấn và thao tác của bảng phiếu cùng khách. Trạng thái bảng không đưa lên URL. */
export function useCustomerCasesTable(
  caseId: string,
  onSelectCase: GarageCaseSelectHandler,
) {
  const { t, locale } = useV2Translation();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });

  // Gợi ý giá trị cột được cache theo mã bảng, nên đổi khách phải bỏ cache cũ.
  const queryClient = useQueryClient();
  React.useEffect(() => {
    queryClient.removeQueries({
      queryKey: [`v2-table-options:${GARAGE_CUSTOMER_CASES_TABLE_ID}`],
    });
  }, [queryClient, caseId]);

  const baseColumns = React.useMemo(
    () =>
      buildGarageCustomerCaseColumns({
        t,
        locale,
        currentCaseId: caseId,
        onOpenDetail: (item) =>
          onSelectCase(item.id, GarageCaseOpenIntent.DETAIL),
      }),
    [t, locale, caseId, onSelectCase],
  );

  const [query, setQuery] = React.useState<V2TableQuery>(() =>
    createInitialQuery(),
  );
  const params = toCaseListParams({
    ...query,
    summaryKeys: getV2SummaryKeys(baseColumns),
  });
  const result = useCaseCustomerCasesQuery(caseId, params, {
    keepPrevious: true,
  });

  const columns = React.useMemo(
    () => applyV2ColumnSummaries(baseColumns, result.data?.summaries ?? {}),
    [baseColumns, result.data?.summaries],
  );

  const rowActions = React.useMemo(() => {
    const select = (intent: GarageCaseOpenIntent) => (item: { id: string }) =>
      onSelectCase(item.id, intent);
    return buildGarageCaseRowActions({
      t,
      canUpdate,
      onOpenDetail: select(GarageCaseOpenIntent.DETAIL),
      onOpenMiniView: (item) =>
        useV2MiniViewStore.getState().openMiniView({
          docType: "garage_case",
          recordId: item.id,
          title: item.caseCode,
          subtitle: [item.licensePlate, item.customerName]
            .filter(Boolean)
            .join(" · "),
          statusLabel: item.statusName ?? item.status,
        }),
      onOpenEdit: select(GarageCaseOpenIntent.EDIT),
      onOpenFinancials: select(GarageCaseOpenIntent.FINANCIALS),
    });
  }, [t, canUpdate, onSelectCase]);

  const getRowClassName = React.useCallback(
    (row: GarageCaseListItem) =>
      row.id === caseId ? "bg-surface-hover" : undefined,
    [caseId],
  );

  return { result, columns, rowActions, setQuery, getRowClassName };
}
