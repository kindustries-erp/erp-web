import * as React from "react";
import {
  CashflowPartnerFlow,
  type CashflowPartnerFlowQuery,
  type CashflowPartnerFlowRow,
} from "@/v2/core/cashflow-vouchers";
import { useV2PeriodBar } from "@/v2/shared/components";
import { useCashflowPartnersQuery } from "../../api/queries/useCashflowOverviewQueries";
import { CashflowPartnerDrawer } from "../../drawers/cashflow-partner-drawer";

const INITIAL_QUERY: CashflowPartnerFlowQuery = {
  search: "",
  flow: "ALL",
  sort: "size",
  page: 1,
  pageSize: 20,
};

export interface CashflowPartnersTabProps {
  onOpenVoucher: (id: string) => void;
}

/** Tab Theo đối tượng: giữ điều kiện lọc, tải bảng và mở drawer của một đối tượng. */
export const CashflowPartnersTab: React.FC<CashflowPartnersTabProps> = ({
  onOpenVoucher,
}) => {
  const { period, setPeriod, range } = useV2PeriodBar();
  const [query, setQuery] = React.useState(INITIAL_QUERY);
  const [partnerKey, setPartnerKey] = React.useState<string | null>(null);
  const openPartner = React.useCallback(
    (row: CashflowPartnerFlowRow) => setPartnerKey(row.partnerKey),
    [],
  );
  const { data, isFetching, isError, refetch } = useCashflowPartnersQuery(
    range,
    query,
  );

  return (
    <>
      <CashflowPartnerFlow
        data={data}
        isLoading={isFetching}
        isError={isError}
        onRetry={() => void refetch()}
        period={period}
        range={range}
        onPeriodChange={(next) => {
          setQuery((q) => ({ ...q, page: 1 }));
          setPeriod(next);
        }}
        query={query}
        onQueryChange={(patch) =>
          setQuery((q) => ({ ...q, page: 1, ...patch }))
        }
        onOpenPartner={openPartner}
      />
      <CashflowPartnerDrawer
        partnerKey={partnerKey}
        range={range}
        onClose={() => setPartnerKey(null)}
        onOpenVoucher={onOpenVoucher}
      />
    </>
  );
};
