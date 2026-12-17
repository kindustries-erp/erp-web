import { describe, expect, it } from "vitest";
import type { CaseSyncState } from "../domain/caseQuery.type";
import {
  recentMonthsRange,
  syncCurrentItem,
  syncProgressLogs,
  syncProgressPercent,
  syncProgressStatus,
  type SyncTranslate,
} from "./GarageCaseSyncDrawer.helper";

const t: SyncTranslate = (_key, options) =>
  options.defaultValue.replace(/\{\{(\w+)\}\}/g, (_m, name) =>
    String(options[name]),
  );

export const syncState = (
  patch: Partial<CaseSyncState> = {},
): CaseSyncState => ({
  status: "running",
  scope: "cases",
  startedAt: "2026-11-30T01:00:00.000Z",
  finishedAt: null,
  totalBranches: 2,
  completedBranches: 0,
  currentBranch: null,
  totalChunks: 12,
  completedChunks: 3,
  currentChunk: null,
  failedChunks: [],
  accounts: [],
  results: [],
  message: null,
  branches: [
    {
      branchExternalId: "DV1",
      accountKey: "OJ",
      name: "Chi nhánh 1",
      code: "CN1",
    },
  ],
  ...patch,
});

describe("GarageCaseSyncDrawer.helper", () => {
  it("mặc định 6 tháng gần nhất, cuối tháng thì kẹp ngày", () => {
    expect(recentMonthsRange(new Date(2026, 7, 31))).toEqual({
      from: "2026-02-28",
      to: "2026-08-31",
    });
  });

  it("tiến độ theo tháng; không chia tháng thì theo chi nhánh", () => {
    expect(syncProgressPercent(syncState())).toBe(25);
    expect(
      syncProgressPercent(syncState({ totalChunks: 0, completedBranches: 1 })),
    ).toBe(50);
    expect(
      syncProgressPercent(syncState({ totalChunks: 0, totalBranches: 0 })),
    ).toBeUndefined();
  });

  it("đang xử lý hiện tên chi nhánh kèm tài khoản; thiếu tên thì hiện mã", () => {
    const current = { branchExternalId: "DV1", accountKey: "OJ" };
    expect(
      syncCurrentItem(
        syncState({
          currentBranch: current,
          currentChunk: { from: "2026-11-01", to: "2026-11-30" },
        }),
      ),
    ).toBe("Chi nhánh 1 (CN1) · OJ · 2026-11-01 → 2026-11-30");
    // Cùng mã chi nhánh nhưng tài khoản khác không dùng chung tên.
    expect(
      syncCurrentItem(
        syncState({ currentBranch: { ...current, accountKey: "MAIN" } }),
      ),
    ).toBe("DV1 · MAIN");
  });

  it("chạy xong mà có lỗi thì là lỗi; lỗi đã tính theo tháng không lặp lại", () => {
    const failed = { branchExternalId: "DV1", accountKey: "OJ" };
    const state = syncState({
      status: "completed",
      message: "Xong, có lỗi",
      failedChunks: [
        { ...failed, from: "2026-10-01", to: "2026-10-31", error: "timeout" },
      ],
      results: [
        { ...failed, ok: false, error: "timeout" },
        {
          branchExternalId: "DV2",
          accountKey: "MAIN",
          ok: false,
          error: "401",
        },
        { branchExternalId: "DV3", accountKey: "MAIN", ok: true },
      ],
    });
    expect(syncProgressStatus(state)).toBe("error");
    expect(syncProgressLogs(state, t).map((log) => log.message)).toEqual([
      "0/2 chi nhánh · 3/12 tháng",
      "Xong, có lỗi",
      "Tháng lỗi Chi nhánh 1 (CN1) · OJ · 2026-10-01 → 2026-10-31: timeout",
      "DV2 · MAIN: 401",
    ]);
  });

  it("chưa chạy lượt nào thì không có nhật ký", () => {
    const idle = syncState({ status: "idle" });
    expect(syncProgressStatus(idle)).toBe("idle");
    expect(syncProgressLogs(idle, t)).toEqual([]);
  });
});
