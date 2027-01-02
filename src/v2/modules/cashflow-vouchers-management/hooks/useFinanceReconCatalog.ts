import * as React from "react";
import {
  invoicePurposeGroupKey,
  useInvoicePurposesQuery,
} from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { usePurposeAccountsQuery } from "../api/queries/usePurposeAccountsQuery";
import type { FinanceReconCatalog } from "../domain/financeReconPurpose.rule";

/** Tài khoản của mục đích và danh mục mục đích hóa đơn cho trang đối soát. */
export function useFinanceReconCatalog(): FinanceReconCatalog {
  const { t, locale } = useV2Translation();
  const { data: accounts } = usePurposeAccountsQuery();
  const { data: invoicePurposes } = useInvoicePurposesQuery();
  return React.useMemo(
    () => ({
      accounts,
      invoicePurposes,
      locale,
      undeclared: t("v2.cashflowManagement.purposeUndeclared"),
      groupLabel: (group) => t(invoicePurposeGroupKey(group)),
    }),
    [accounts, invoicePurposes, locale, t],
  );
}
