import * as React from "react";
import {
  buildGarageCaseHistory,
  type GarageCaseDetail,
  type GarageCaseDrawerBadges,
} from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  useCaseCustomerCasesQuery,
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
} from "../api/queries/useCaseDetailQueries";

/** Chỉ cần tổng số phiếu của khách cho badge. */
const CUSTOMER_COUNT_PARAMS = { page: 1, pageSize: 1 };

/** Lịch sử phiếu (cấn trừ, hóa đơn liên kết) và số đếm trên các tab của drawer. */
export function useGarageCaseDrawerHistory(
  caseId: string,
  record?: GarageCaseDetail,
) {
  const { t } = useV2Translation();
  const settlements = useCaseSettlementsQuery(caseId);
  const invoices = useCaseLinkedInvoicesQuery(caseId);
  const customerCases = useCaseCustomerCasesQuery(
    caseId,
    CUSTOMER_COUNT_PARAMS,
  );

  const history = React.useMemo(
    () =>
      record && settlements.data && invoices.data
        ? buildGarageCaseHistory(
            record,
            settlements.data.items,
            invoices.data.items,
            t,
          )
        : undefined,
    [record, settlements.data, invoices.data, t],
  );
  const settlementCount = settlements.data?.pagination.total;
  const invoiceCount = invoices.data?.pagination.total;
  const badges: GarageCaseDrawerBadges = {
    documents:
      settlementCount === undefined || invoiceCount === undefined
        ? undefined
        : settlementCount + invoiceCount,
    customerCases: customerCases.data?.extraData.customer.caseCount,
    historyItems: history?.length,
  };

  return {
    history,
    historyFailed: [settlements, invoices].some(
      (query) => query.error && !query.data,
    ),
    badges,
  };
}
