import type { InvoiceSyncEventDto } from "../api/dtos/invoiceSync.dto";
import type {
  InvoiceSyncLine,
  InvoiceSyncRunState,
} from "./invoiceSyncStream.type";

/** Giữ tối đa chừng này dòng để terminal không làm nặng trình duyệt. */
export const MAX_SYNC_LINES = 2000;

export const IDLE_SYNC_STATE: InvoiceSyncRunState = {
  runId: null,
  status: "idle",
  progress: null,
  current: 0,
  total: 0,
  lines: [],
};

type CryptoLike = {
  randomUUID?: () => string;
  getRandomValues?: (array: Uint8Array) => Uint8Array;
};

/**
 * Id lượt dạng uuid v4 (API kiểm `IsUUID`). `randomUUID` chỉ có trong secure context,
 * nên khi mở web qua http IP nội bộ thì dựng từ `getRandomValues`.
 */
export function createSyncRunId(): string {
  const c = (globalThis as { crypto?: CryptoLike }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  const bytes = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function startSyncRun(runId: string): InvoiceSyncRunState {
  return { ...IDLE_SYNC_STATE, runId, status: "running" };
}

const capLines = (lines: InvoiceSyncLine[]) =>
  lines.length > MAX_SYNC_LINES
    ? lines.slice(lines.length - MAX_SYNC_LINES)
    : lines;

/**
 * Thêm dòng. Dòng có `seq` bỏ qua nếu đã có, và chèn đúng vị trí theo `seq`
 * (log cũ đọc từ server có thể về sau dòng SSE). Dòng không `seq` nối cuối.
 */
export const appendLine = (
  lines: InvoiceSyncLine[],
  line: InvoiceSyncLine,
): InvoiceSyncLine[] => {
  if (line.seq == null) return capLines([...lines, line]);
  let at = lines.length;
  for (let i = lines.length - 1; i >= 0; i--) {
    const seq = lines[i].seq;
    if (seq === line.seq) return lines;
    if (seq == null || seq > line.seq) at = i;
    else break;
  }
  return capLines([...lines.slice(0, at), line, ...lines.slice(at)]);
};

/**
 * Áp một sự kiện SSE vào lượt đang theo dõi. Sự kiện của lượt khác (cron, người khác)
 * hoặc không có `runId` thì bỏ qua và trả nguyên state.
 */
export function applySyncEvent(
  state: InvoiceSyncRunState,
  event: InvoiceSyncEventDto,
  now: number = Date.now(),
): InvoiceSyncRunState {
  if (!state.runId || event.runId !== state.runId) return state;

  const total = event.total > 0 ? event.total : state.total;
  const current = event.total > 0 ? event.current : state.current;
  const level = event.level ?? "info";
  const finished = event.completed || event.stage === "done";
  const status = finished
    ? level === "error"
      ? "error"
      : "done"
    : state.status === "idle"
      ? "running"
      : state.status;

  return {
    ...state,
    status,
    total,
    current,
    progress:
      status === "done"
        ? 100
        : total > 0
          ? Math.min(100, Math.round((current / total) * 100))
          : state.progress,
    currentItem: finished
      ? undefined
      : (event.currentItem ?? state.currentItem),
    lines: appendLine(state.lines, {
      at: now,
      message: event.message,
      level,
      stage: event.stage,
      currentItem: event.currentItem,
      invoiceId: event.invoiceId,
      seq: event.seq,
    }),
  };
}

/**
 * Đóng lượt khi request HTTP đã xong mà lỡ sự kiện `done` (SSE rớt, kết nối lại).
 * Chỉ tác dụng với đúng lượt đang `running`; lượt đã kết thúc hoặc lượt khác giữ nguyên.
 */
export function completeSyncRun(
  state: InvoiceSyncRunState,
  runId: string,
): InvoiceSyncRunState {
  if (state.runId !== runId || state.status !== "running") return state;
  return { ...state, status: "done", progress: 100, currentItem: undefined };
}

/** Lỗi phía client (request hỏng trước khi có sự kiện cuối). */
export function failSyncRun(
  state: InvoiceSyncRunState,
  message: string,
  now: number = Date.now(),
): InvoiceSyncRunState {
  return {
    ...state,
    status: "error",
    currentItem: undefined,
    lines: appendLine(state.lines, {
      at: now,
      message,
      level: "error",
      stage: "done",
    }),
  };
}
