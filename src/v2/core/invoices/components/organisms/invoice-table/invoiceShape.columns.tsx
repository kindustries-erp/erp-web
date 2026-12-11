import type { V2Column } from "@/v2/shared/components";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import type {
  InvoiceBranchRef,
  InvoiceDirection,
  InvoiceRow,
  InvoiceView,
} from "../../../domain/invoice.types";
import { getBaseInvoiceColumns } from "./invoiceColumns.base";
import { getAuditInvoiceColumns } from "./invoiceColumns.audit";

export type InvoiceTranslateFn = (key: string, fallback?: string) => string;

export interface BuildInvoiceColumnsOptions {
  t?: InvoiceTranslateFn;
  branchOptions?: V2FilterOption[];
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
}

export const buildInvoiceColumns = (
  view: InvoiceView,
  onOpen: (id: string) => void,
  direction: InvoiceDirection = "IN",
  options: BuildInvoiceColumnsOptions = {},
): V2Column<InvoiceRow>[] => {
  const baseColumns = getBaseInvoiceColumns(onOpen, direction, options);
  if (view === "overview") return baseColumns;
  return [...baseColumns, ...getAuditInvoiceColumns(direction, options)];
};
