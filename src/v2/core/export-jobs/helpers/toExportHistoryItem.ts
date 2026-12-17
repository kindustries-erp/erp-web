import { format, isValid, parseISO } from "date-fns";
import type { V2ExportHistoryItem } from "@/v2/shared/components";
import type { ExportHistoryItem } from "../types/exportJobs.types";

export interface ExportHistoryLabels {
  allRange: string;
  ready: string;
  failed: string;
  running: (percent: number) => string;
}

const show = (value: string | undefined, pattern: string) => {
  if (!value) return "";
  const date = parseISO(value);
  return isValid(date) ? format(date, pattern) : value;
};

/** Dòng lịch sử job xuất (API) → dòng hiển thị của `V2ExportHistoryList`. */
export function toExportHistoryItem(
  row: ExportHistoryItem,
  labels: ExportHistoryLabels,
): V2ExportHistoryItem {
  const tone =
    row.status === "COMPLETED"
      ? "ready"
      : row.status === "FAILED"
        ? "failed"
        : "running";
  const percent = row.total ? Math.floor((row.current / row.total) * 100) : 0;
  return {
    id: row.jobId,
    fileName: row.fileName,
    periodLabel:
      row.dateFrom || row.dateTo
        ? `${show(row.dateFrom, "dd/MM/yyyy")} - ${show(row.dateTo, "dd/MM/yyyy")}`
        : labels.allRange,
    createdAt: show(row.createdAt, "dd/MM/yyyy HH:mm"),
    statusTone: tone,
    statusLabel:
      tone === "ready"
        ? labels.ready
        : tone === "failed"
          ? row.message || labels.failed
          : labels.running(percent),
    canDownload: row.canDownload,
  };
}
