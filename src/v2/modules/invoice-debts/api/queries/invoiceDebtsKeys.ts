import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { InvoiceDebtPartnerType } from "../../domain/entities/invoiceDebt";
import type { PartnerDebtScope } from "../invoiceDebtsApi";

export const invoiceDebtsKeys = {
  all: ["v2-invoice-debts"] as const,
  list: (partnerType: InvoiceDebtPartnerType, query: V2TableQuery) =>
    [...invoiceDebtsKeys.all, "list", partnerType, query] as const,
  partner: (scope: PartnerDebtScope, ...rest: unknown[]) =>
    [
      ...invoiceDebtsKeys.all,
      "partner",
      scope.partnerType,
      scope.taxCode,
      ...rest,
    ] as const,
};
