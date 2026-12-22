import type { useInvoiceSyncMutations } from "../../api/mutations/useInvoiceSyncMutations";
import type { useInvoiceSyncRun } from "../../hooks/useInvoiceSyncRun";

export type InvoiceSyncStream = ReturnType<typeof useInvoiceSyncRun>;
export type InvoiceSyncMutations = ReturnType<typeof useInvoiceSyncMutations>;
export type InvoiceXmlStep = "select" | "importing" | "result";
