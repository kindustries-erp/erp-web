import { format, subMonths } from "date-fns";
import type {
  V2SyncProgressEntry,
  V2SyncProgressStatus,
} from "@/v2/shared/components/molecules/v2-sync-progress";
import type { CaseSyncState } from "../domain/caseQuery.type";

export type SyncTranslate = (
  key: string,
  options: Record<string, unknown> & { defaultValue: string },
) => string;

const RECENT_MONTHS = 6;

/** Từ ngày này 6 tháng trước (cuối tháng thì kẹp) đến hôm nay. */
export function recentMonthsRange(today: Date = new Date()) {
  return {
    from: format(subMonths(today, RECENT_MONTHS), "yyyy-MM-dd"),
    to: format(today, "yyyy-MM-dd"),
  };
}

interface BranchRef {
  branchExternalId: string;
  accountKey: string;
}

const sameBranch = (a: BranchRef, b: BranchRef) =>
  a.branchExternalId === b.branchExternalId && a.accountKey === b.accountKey;

export function syncBranchLabel(state: CaseSyncState, ref: BranchRef) {
  const found = state.branches?.find((branch) => sameBranch(branch, ref));
  const name = found?.name || ref.branchExternalId;
  const code = found?.code ? ` (${found.code})` : "";
  return `${name}${code} · ${ref.accountKey}`;
}

export const hasSyncFailure = (state: CaseSyncState) =>
  state.status === "failed" ||
  state.failedChunks.length > 0 ||
  state.results.some((result) => !result.ok);

export function syncProgressStatus(
  state?: CaseSyncState,
): V2SyncProgressStatus {
  if (!state || state.status === "idle") return "idle";
  if (state.status === "running") return "running";
  return hasSyncFailure(state) ? "error" : "done";
}

/** Tính theo tháng khi có chia tháng, không thì theo chi nhánh; chưa biết tổng thì bỏ trống. */
export function syncProgressPercent(state?: CaseSyncState) {
  if (!state) return undefined;
  const [done, total] = state.totalChunks
    ? [state.completedChunks, state.totalChunks]
    : [state.completedBranches, state.totalBranches];
  return total ? Math.floor((done / total) * 100) : undefined;
}

export function syncCurrentItem(state?: CaseSyncState) {
  if (!state?.currentBranch) return undefined;
  const chunk = state.currentChunk
    ? ` · ${state.currentChunk.from} → ${state.currentChunk.to}`
    : "";
  return `${syncBranchLabel(state, state.currentBranch)}${chunk}`;
}

/** Nhật ký dựng từ trạng thái: số đã chạy, thông báo và các lỗi. */
export function syncProgressLogs(
  state: CaseSyncState | undefined,
  t: SyncTranslate,
): V2SyncProgressEntry[] {
  if (!state || state.status === "idle") return [];
  const at = Date.parse(state.finishedAt ?? state.startedAt ?? "") || 0;
  const key = (name: string) => `v2.garageCaseSync.progress.${name}`;
  const counts = [
    t(key("branches"), {
      defaultValue: "{{done}}/{{total}} chi nhánh",
      done: state.completedBranches,
      total: state.totalBranches,
    }),
  ];
  if (state.totalChunks) {
    counts.push(
      t(key("months"), {
        defaultValue: "{{done}}/{{total}} tháng",
        done: state.completedChunks,
        total: state.totalChunks,
      }),
    );
  }
  const logs: V2SyncProgressEntry[] = [{ at, message: counts.join(" · ") }];
  if (state.status !== "running" && state.message) {
    logs.push({
      at,
      message: state.message,
      level: hasSyncFailure(state) ? "error" : "success",
    });
  }
  for (const chunk of state.failedChunks) {
    logs.push({
      at,
      level: "error",
      message: t(key("failedMonth"), {
        defaultValue: "Tháng lỗi {{branch}} · {{from}} → {{to}}: {{error}}",
        branch: syncBranchLabel(state, chunk),
        from: chunk.from,
        to: chunk.to,
        error: chunk.error,
        interpolation: { escapeValue: false },
      }),
    });
  }
  // Lỗi theo tháng đã liệt kê ở trên; chỉ thêm lỗi chi nhánh không gắn tháng.
  for (const result of state.results) {
    if (result.ok || state.failedChunks.some((c) => sameBranch(c, result))) {
      continue;
    }
    logs.push({
      at,
      level: "error",
      message: t(key("failedBranch"), {
        defaultValue: "{{branch}}: {{error}}",
        branch: syncBranchLabel(state, result),
        error: result.error ?? "",
        interpolation: { escapeValue: false },
      }),
    });
  }
  return logs;
}
