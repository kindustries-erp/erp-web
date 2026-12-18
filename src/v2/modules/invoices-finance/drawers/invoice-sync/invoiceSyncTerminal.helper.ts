import type {
  V2SyncProgressEntry,
  V2SyncProgressStatus,
} from "@/v2/shared/components";
import type { InvoiceSyncStage } from "../../api/dtos/invoiceSync.dto";
import type {
  InvoiceSyncLine,
  InvoiceSyncRunState,
} from "../../hooks/invoiceSyncStream.type";

export const INVOICE_SYNC_STAGES: InvoiceSyncStage[] = [
  "session",
  "list",
  "store",
  "detail",
  "xml",
  "related",
  "hooks",
  "import",
  "pdf",
  "done",
];

/** Dịch tên bước (`stage`) sang nhãn ngắn hiển thị trong terminal */
export type InvoiceSyncStageLabeler = (stage: InvoiceSyncStage) => string;

/**
 * Dòng SSE → dòng terminal. Dòng có `invoiceId` được gom theo hóa đơn,
 * tiêu đề nhóm là `currentItem` (`HĐ 1847 · C26MSP · ...`) nếu có.
 */
export function toSyncTerminalEntry(
  line: InvoiceSyncLine,
  stageLabel: InvoiceSyncStageLabeler,
): V2SyncProgressEntry {
  return {
    at: line.at,
    message: line.message,
    level: line.level,
    tag: line.stage ? stageLabel(line.stage) : undefined,
    group: line.invoiceId,
    groupLabel: line.invoiceId
      ? (line.currentItem ?? line.invoiceId)
      : undefined,
  };
}

export interface InvoiceSyncProgressModel {
  status: V2SyncProgressStatus;
  progress: number;
  currentItem?: string;
  logs: V2SyncProgressEntry[];
  terminal: true;
}

/** State lượt chạy → props của `V2SyncProgress` ở chế độ terminal */
export function toSyncProgressModel(
  run: InvoiceSyncRunState,
  stageLabel: InvoiceSyncStageLabeler,
): InvoiceSyncProgressModel {
  return {
    status: run.status,
    progress: run.progress ?? 0,
    currentItem: run.currentItem,
    logs: run.lines.map((line) => toSyncTerminalEntry(line, stageLabel)),
    terminal: true,
  };
}
