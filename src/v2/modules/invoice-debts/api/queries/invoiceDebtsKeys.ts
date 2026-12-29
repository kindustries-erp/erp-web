import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type {
  InvoiceDebtFlag,
  InvoiceDebtPartnerType,
} from "../../domain/entities/invoiceDebt";
import type { LedgerDebtScope, PartnerDebtScope } from "../invoiceDebtsApi";

export const invoiceDebtsKeys = {
  all: ["v2-invoice-debts"] as const,
  list: (
    partnerType: InvoiceDebtPartnerType,
    query: V2TableQuery,
    invoiceFlag: InvoiceDebtFlag = "",
    groupLinks = false,
  ) =>
    [
      ...invoiceDebtsKeys.all,
      "list",
      partnerType,
      invoiceFlag,
      groupLinks,
      query,
    ] as const,
  pendingInvoices: (
    partnerType: InvoiceDebtPartnerType,
    query: Pick<V2TableQuery, "page" | "pageSize" | "search">,
  ) =>
    [
      ...invoiceDebtsKeys.all,
      "pending-invoices",
      partnerType,
      query.page,
      query.pageSize,
      query.search?.trim() ?? "",
    ] as const,
  ledger: (scope: LedgerDebtScope, page: number, pageSize: number) =>
    [...invoiceDebtsKeys.all, "ledger", scope, page, pageSize] as const,
  partner: (scope: PartnerDebtScope, ...rest: unknown[]) =>
    [
      ...invoiceDebtsKeys.all,
      "partner",
      scope.partnerType,
      scope.taxCode,
      ...rest,
    ] as const,
};
