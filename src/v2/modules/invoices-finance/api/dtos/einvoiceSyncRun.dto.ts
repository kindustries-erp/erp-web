/** Lượt đồng bộ và log của lượt, route V2 `api/v2/einvoice-sync-finance/runs`. */
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type {
  InvoiceSyncDirection,
  InvoiceSyncLevel,
  InvoiceSyncStage,
} from "./invoiceSync.dto";

export type EinvoiceSyncRunKind =
  | "gdt-range"
  | "gdt-detail"
  | "xml-refetch"
  | "xml-import"
  | "original-pdf";

export type EinvoiceSyncRunTrigger = "manual" | "cron" | "hook";

export type EinvoiceSyncRunStatus =
  | "running"
  | "done"
  | "error"
  | "interrupted";

export interface EinvoiceSyncRunDto {
  id: string;
  kind: EinvoiceSyncRunKind;
  direction: InvoiceSyncDirection | null;
  trigger: EinvoiceSyncRunTrigger;
  status: EinvoiceSyncRunStatus;
  current: number;
  total: number;
  lastMessage: string | null;
  currentItem: string | null;
  lastSeq: number;
  startedBy: string | null;
  startedByName: string | null;
  startedAt: string;
  finishedAt: string | null;
  heartbeatAt: string;
}

export interface EinvoiceSyncRunLineDto {
  seq: number;
  stage: InvoiceSyncStage;
  level: InvoiceSyncLevel;
  message: string;
  currentItem: string | null;
  invoiceId: string | null;
  current: number;
  total: number;
  createdAt: string;
}

export interface EinvoiceSyncRunsQuery {
  status?: EinvoiceSyncRunStatus;
  kind?: EinvoiceSyncRunKind;
  direction?: InvoiceSyncDirection;
  page?: number;
  pageSize?: number;
}

export type EinvoiceSyncRunListDto = V2PaginatedResponse<EinvoiceSyncRunDto>;
export type EinvoiceSyncRunLineListDto =
  V2PaginatedResponse<EinvoiceSyncRunLineDto>;
