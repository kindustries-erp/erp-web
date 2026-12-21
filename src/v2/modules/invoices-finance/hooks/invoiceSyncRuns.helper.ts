import type {
  EinvoiceSyncRunDto,
  EinvoiceSyncRunLineDto,
  EinvoiceSyncRunTrigger,
} from "../api/dtos/einvoiceSyncRun.dto";
import type {
  InvoiceSyncDirection,
  InvoiceSyncEventDto,
} from "../api/dtos/invoiceSync.dto";
import {
  appendLine,
  applySyncEvent,
  completeSyncRun,
  failSyncRun,
  startSyncRun,
} from "./invoiceSyncStream.helper";
import type {
  InvoiceSyncRunState,
  InvoiceSyncRunStatus,
} from "./invoiceSyncStream.type";

/** Một lượt đồng bộ đang theo dõi trên trang (của mình, cron hoặc người khác). */
export interface TrackedSyncRun extends InvoiceSyncRunState {
  runId: string;
  kind: string | null;
  direction: InvoiceSyncDirection | null;
  trigger: EinvoiceSyncRunTrigger | null;
  startedByName: string | null;
  /** ISO time bắt đầu lượt (server), null khi chưa biết. */
  startedAt: string | null;
  /** `seq` lớn nhất đã nhận. */
  lastSeq: number;
  /** Đã nạp log cũ từ server (hoặc lượt do tab này mở nên nhận đủ từ đầu). */
  historyLoaded: boolean;
}

export type SyncRunsMap = Record<string, TrackedSyncRun>;

export interface SyncRunMeta {
  kind?: string | null;
  direction?: string | null;
  trigger?: EinvoiceSyncRunTrigger | null;
}

const asDirection = (d?: string | null): InvoiceSyncDirection | null =>
  d === "IN" || d === "OUT" ? d : null;

export function newTrackedRun(
  runId: string,
  meta: SyncRunMeta = {},
): TrackedSyncRun {
  return {
    ...(startSyncRun(runId) as InvoiceSyncRunState & { runId: string }),
    kind: meta.kind ?? null,
    direction: asDirection(meta.direction),
    trigger: meta.trigger ?? null,
    startedByName: null,
    startedAt: null,
    lastSeq: 0,
    historyLoaded: false,
  };
}

const put = (runs: SyncRunsMap, run: TrackedSyncRun): SyncRunsMap => ({
  ...runs,
  [run.runId]: run,
});

/** Lượt do tab này mở: nhận SSE từ dòng đầu nên không cần đọc log cũ. */
export function registerLocalRun(
  runs: SyncRunsMap,
  runId: string,
  meta: SyncRunMeta,
): SyncRunsMap {
  if (runs[runId]) return runs;
  return put(runs, {
    ...newTrackedRun(runId, { trigger: "manual", ...meta }),
    startedAt: new Date().toISOString(),
    historyLoaded: true,
  });
}

/** Áp sự kiện SSE; lượt lạ (cron, tab khác) được thêm vào để theo dõi. */
export function applyRunEvent(
  runs: SyncRunsMap,
  event: InvoiceSyncEventDto,
  now: number = Date.now(),
): SyncRunsMap {
  if (!event.runId) return runs;
  const base = runs[event.runId] ?? newTrackedRun(event.runId, event);
  const next = applySyncEvent(base, event, now) as TrackedSyncRun;
  return put(runs, {
    ...next,
    kind: base.kind ?? event.kind ?? null,
    direction: base.direction ?? asDirection(event.direction),
    trigger: base.trigger ?? event.trigger ?? null,
    startedAt: base.startedAt ?? event.at ?? null,
    lastSeq: Math.max(base.lastSeq, event.seq ?? 0),
  });
}

const STATUS_BY_SERVER: Record<
  EinvoiceSyncRunDto["status"],
  InvoiceSyncRunStatus
> = { running: "running", done: "done", error: "error", interrupted: "error" };

/** Ghép thông tin lượt từ `GET runs` / `runs/:id`; dòng log giữ nguyên. */
export function seedRun(
  runs: SyncRunsMap,
  dto: EinvoiceSyncRunDto,
): SyncRunsMap {
  const base = runs[dto.id] ?? newTrackedRun(dto.id);
  const status = STATUS_BY_SERVER[dto.status];
  const finished = status !== "running";
  return put(runs, {
    ...base,
    kind: dto.kind,
    direction: asDirection(dto.direction),
    trigger: dto.trigger,
    startedByName: dto.startedByName,
    startedAt: dto.startedAt,
    status,
    current: dto.current,
    total: dto.total,
    progress:
      status === "done"
        ? 100
        : dto.total > 0
          ? Math.min(100, Math.round((dto.current / dto.total) * 100))
          : base.progress,
    currentItem: finished ? undefined : (dto.currentItem ?? base.currentItem),
    lastSeq: Math.max(base.lastSeq, dto.lastSeq),
  });
}

/** Chèn log cũ đọc từ server, bỏ trùng theo `seq`. */
export function mergeRunLines(
  runs: SyncRunsMap,
  runId: string,
  lines: EinvoiceSyncRunLineDto[],
): SyncRunsMap {
  const base = runs[runId];
  if (!base) return runs;
  let merged = base.lines;
  let lastSeq = base.lastSeq;
  for (const l of lines) {
    merged = appendLine(merged, {
      at: Date.parse(l.createdAt),
      message: l.message,
      level: l.level,
      stage: l.stage,
      currentItem: l.currentItem ?? undefined,
      invoiceId: l.invoiceId ?? undefined,
      seq: l.seq,
    });
    lastSeq = Math.max(lastSeq, l.seq);
  }
  return put(runs, { ...base, lines: merged, lastSeq, historyLoaded: true });
}

export function failRun(
  runs: SyncRunsMap,
  runId: string,
  message: string,
): SyncRunsMap {
  const base = runs[runId];
  return base ? put(runs, failSyncRun(base, message) as TrackedSyncRun) : runs;
}

/** Bỏ lượt tạm chưa nhận dòng nào từ server (vd bị 409, chuyển sang theo dõi lượt khác). */
export function discardEmptyRun(runs: SyncRunsMap, runId: string): SyncRunsMap {
  const run = runs[runId];
  if (!run || run.lastSeq > 0 || run.status !== "running") return runs;
  const next = { ...runs };
  delete next[runId];
  return next;
}

export function completeRun(runs: SyncRunsMap, runId: string): SyncRunsMap {
  const base = runs[runId];
  return base
    ? put(runs, completeSyncRun(base, runId) as TrackedSyncRun)
    : runs;
}

/** Lượt `running` mới nhất khớp loại và chiều. */
export function findActiveRun(
  runs: SyncRunsMap,
  kinds: readonly string[],
  direction: InvoiceSyncDirection,
): TrackedSyncRun | undefined {
  return Object.values(runs)
    .filter(
      (r) =>
        r.status === "running" &&
        r.direction === direction &&
        r.kind != null &&
        kinds.includes(r.kind),
    )
    .sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? ""))[0];
}

/** Lượt mới nhất cùng loại và chiều, kể cả đã xong (lượt chưa biết giờ bắt đầu coi là mới nhất). */
export function findLatestRun(
  runs: SyncRunsMap,
  kinds: readonly string[],
  direction: InvoiceSyncDirection,
): TrackedSyncRun | undefined {
  return Object.values(runs)
    .filter(
      (r) =>
        r.direction === direction && r.kind != null && kinds.includes(r.kind),
    )
    .sort((a, b) =>
      (b.startedAt ?? "\uffff").localeCompare(a.startedAt ?? "\uffff"),
    )[0];
}

/** runId vừa chuyển từ `running` sang kết thúc giữa hai state. */
export function finishedRunIds(prev: SyncRunsMap, next: SyncRunsMap): string[] {
  return Object.values(next)
    .filter(
      (r) => r.status !== "running" && prev[r.runId]?.status === "running",
    )
    .map((r) => r.runId);
}

/** `seq` cuối của đoạn liền mạch đầu tiên trong log (0 khi chưa có dòng server). */
export function contiguousSeqEnd(lines: { seq?: number }[]): number {
  let end = 0;
  for (const { seq } of lines) {
    if (seq == null) continue;
    if (end === 0 || seq === end + 1) end = seq;
    else if (seq > end + 1) break;
  }
  return end;
}
