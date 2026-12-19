import { create } from "zustand";
import type {
  EinvoiceSyncRunDto,
  EinvoiceSyncRunLineDto,
} from "../api/dtos/einvoiceSyncRun.dto";
import type { InvoiceSyncEventDto } from "../api/dtos/invoiceSync.dto";
import {
  applyRunEvent,
  completeRun,
  discardEmptyRun,
  failRun,
  mergeRunLines,
  registerLocalRun,
  seedRun,
  type SyncRunMeta,
  type SyncRunsMap,
} from "./invoiceSyncRuns.helper";

export interface InvoiceSyncRunsState {
  runs: SyncRunsMap;
  /** SSE `runs/stream` đang mở. */
  connected: boolean;
  setConnected: (connected: boolean) => void;
  register: (runId: string, meta: SyncRunMeta) => void;
  applyEvent: (event: InvoiceSyncEventDto) => void;
  seed: (dto: EinvoiceSyncRunDto) => void;
  mergeLines: (runId: string, lines: EinvoiceSyncRunLineDto[]) => void;
  fail: (runId: string, message: string) => void;
  complete: (runId: string) => void;
  discardEmpty: (runId: string) => void;
  clear: () => void;
}

/** Có ít nhất một lượt đang chạy (cho chấm báo trên nút header). */
export const selectHasRunningSync = (s: InvoiceSyncRunsState) =>
  Object.values(s.runs).some((r) => r.status === "running");

/** Các lượt đồng bộ hóa đơn trang đang theo dõi; sống qua việc đóng/mở drawer. */
export const useInvoiceSyncRunsStore = create<InvoiceSyncRunsState>()(
  (set) => ({
    runs: {},
    connected: false,
    setConnected: (connected) => set({ connected }),
    register: (runId, meta) =>
      set((s) => ({ runs: registerLocalRun(s.runs, runId, meta) })),
    applyEvent: (event) => set((s) => ({ runs: applyRunEvent(s.runs, event) })),
    seed: (dto) => set((s) => ({ runs: seedRun(s.runs, dto) })),
    mergeLines: (runId, lines) =>
      set((s) => ({ runs: mergeRunLines(s.runs, runId, lines) })),
    fail: (runId, message) =>
      set((s) => ({ runs: failRun(s.runs, runId, message) })),
    complete: (runId) => set((s) => ({ runs: completeRun(s.runs, runId) })),
    discardEmpty: (runId) =>
      set((s) => ({ runs: discardEmptyRun(s.runs, runId) })),
    clear: () => set({ runs: {}, connected: false }),
  }),
);
