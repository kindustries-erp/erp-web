import type { useInvoiceSyncMutations } from "../../api/mutations/useInvoiceSyncMutations";
import type { useInvoiceSyncStream } from "../../hooks/useInvoiceSyncStream";

export type InvoiceSyncStream = ReturnType<typeof useInvoiceSyncStream>;
export type InvoiceSyncMutations = ReturnType<typeof useInvoiceSyncMutations>;
export type InvoiceXmlStep = "select" | "importing" | "result";
