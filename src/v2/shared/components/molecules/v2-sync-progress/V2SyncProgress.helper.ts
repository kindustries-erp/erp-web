import { format } from "date-fns";
import type { V2ProgressTone } from "@/v2/shared/components/atoms/v2-progress";
import type {
  V2SyncProgressEntry,
  V2SyncProgressFilter,
  V2SyncProgressLabels,
  V2SyncProgressLevel,
  V2SyncProgressStatus,
} from "./V2SyncProgress.type";

const STATUS_TONE: Record<V2SyncProgressStatus, V2ProgressTone> = {
  idle: "primary",
  running: "primary",
  done: "emerald",
  error: "rose",
};

const LEVEL_CLASS: Record<V2SyncProgressLevel, string> = {
  info: "text-slate-100",
  success: "text-emerald-300",
  warn: "text-amber-300",
  error: "text-rose-300",
};

export function getSyncProgressTone(
  status: V2SyncProgressStatus,
): V2ProgressTone {
  return STATUS_TONE[status];
}

export function getSyncProgressStatusLabel(
  status: V2SyncProgressStatus,
  labels: V2SyncProgressLabels,
): string | undefined {
  if (status === "running") return labels.running;
  if (status === "done") return labels.done;
  if (status === "error") return labels.error;
  return undefined;
}

/** Hoàn tất thì luôn 100%; chưa chạy thì 0% khi chưa có số liệu */
export function getSyncProgressPercent(
  status: V2SyncProgressStatus,
  progress: number | undefined,
): number | undefined {
  if (status === "done") return 100;
  if (status === "idle") return progress ?? 0;
  return progress;
}

export function getSyncLogClassName(level: V2SyncProgressLevel = "info") {
  return LEVEL_CLASS[level];
}

/** Ghép nội dung dòng nhật ký với hóa đơn đang xử lý: `message — currentItem` */
export function formatSyncLogMessage(
  message: string,
  currentItem?: string,
): string {
  return currentItem ? `${message} — ${currentItem}` : message;
}

const isIssue = (entry: V2SyncProgressEntry) =>
  entry.level === "warn" || entry.level === "error";

/** Số dòng cảnh báo và lỗi, hiện trên nút lọc */
export function countSyncIssues(logs: V2SyncProgressEntry[]): number {
  return logs.reduce((sum, entry) => sum + (isIssue(entry) ? 1 : 0), 0);
}

export function filterSyncLogs(
  logs: V2SyncProgressEntry[],
  filter: V2SyncProgressFilter,
): V2SyncProgressEntry[] {
  return filter === "issues" ? logs.filter(isIssue) : logs;
}

/** Dòng hiển thị của terminal: tiêu đề nhóm hoặc dòng nhật ký (thụt lề khi thuộc nhóm) */
export type V2SyncTerminalRow =
  | { kind: "group"; key: string; label: string }
  | { kind: "entry"; key: string; entry: V2SyncProgressEntry; nested: boolean };

/**
 * Chèn tiêu đề nhóm mỗi khi `group` đổi so với dòng trước. Dòng không có `group`
 * kết thúc nhóm hiện tại. Gom theo dòng liền nhau để giữ đúng thứ tự thời gian.
 */
export function buildSyncTerminalRows(
  logs: V2SyncProgressEntry[],
): V2SyncTerminalRow[] {
  const rows: V2SyncTerminalRow[] = [];
  let current: string | undefined;
  logs.forEach((entry, idx) => {
    if (entry.group && entry.group !== current) {
      rows.push({
        kind: "group",
        key: `g-${idx}`,
        label: entry.groupLabel ?? entry.group,
      });
    }
    current = entry.group;
    rows.push({
      kind: "entry",
      key: `e-${entry.at}-${idx}`,
      entry,
      nested: Boolean(entry.group),
    });
  });
  return rows;
}

/** Văn bản thuần để sao chép: `[HH:mm:ss] [LEVEL] [tag] (nhóm) nội dung` */
export function formatSyncLogsAsText(logs: V2SyncProgressEntry[]): string {
  return logs
    .map((entry) => {
      const parts = [
        `[${format(new Date(entry.at), "HH:mm:ss")}]`,
        `[${(entry.level ?? "info").toUpperCase()}]`,
      ];
      if (entry.tag) parts.push(`[${entry.tag}]`);
      if (entry.groupLabel ?? entry.group) {
        parts.push(`(${entry.groupLabel ?? entry.group})`);
      }
      parts.push(entry.message);
      return parts.join(" ");
    })
    .join("\n");
}
