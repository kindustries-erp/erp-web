import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (key: string, fallback?: string | Record<string, unknown>) => {
      if (typeof fallback !== "object") return fallback ?? key;
      return String(fallback.defaultValue ?? key).replace(
        /\{\{(\w+)\}\}/g,
        (_m, k: string) => String(fallback[k]),
      );
    },
  }),
}));
vi.mock("@/v2/shared/stores/useV2UiSettingsStore", () => ({
  useV2UiSettingsStore: (sel: (s: { timezone: string }) => unknown) =>
    sel({ timezone: "Asia/Ho_Chi_Minh" }),
}));

import {
  formatRunStartTime,
  runningRunIdFromError,
  useAttachRunningSync,
} from "./useAttachRunningSync";

const conflict = (runId: unknown) => ({
  response: {
    status: 409,
    data: { code: "INVOICE_SYNC_RUNNING", message: "Đang chạy", runId },
  },
});

describe("useAttachRunningSync", () => {
  it("đọc runId từ 409 INVOICE_SYNC_RUNNING", () => {
    expect(runningRunIdFromError(conflict("r1"))).toBe("r1");
    expect(runningRunIdFromError(conflict(null))).toBeNull();
    expect(runningRunIdFromError({ response: { status: 500 } })).toBeNull();
    expect(runningRunIdFromError(undefined)).toBeNull();
  });

  it("giờ bắt đầu theo múi giờ người dùng", () => {
    expect(
      formatRunStartTime("2026-12-18T07:05:00.000Z", "Asia/Ho_Chi_Minh"),
    ).toBe("14:05");
    expect(formatRunStartTime(null, "Asia/Ho_Chi_Minh")).toBe("");
  });

  it("409 có runId thì nối vào lượt, lỗi khác ghi vào terminal", () => {
    const stream = {
      current: undefined,
      running: false,
      attach: vi.fn(),
      fail: vi.fn(),
    };
    const { result } = renderHook(() => useAttachRunningSync(stream));
    result.current.handleStartError(conflict("r1"), "fb");
    expect(stream.attach).toHaveBeenCalledWith("r1");
    result.current.handleStartError(
      { response: { data: { message: "Sai ngày" } } },
      "fb",
    );
    expect(stream.fail).toHaveBeenCalledWith("Sai ngày");
    expect(result.current.notice).toBeNull();
  });

  it("dòng báo lượt đang chạy: giờ và người chạy / cron", () => {
    const run = {
      status: "running",
      startedAt: "2026-12-18T07:05:00.000Z",
      startedByName: null as string | null,
      trigger: "cron",
    };
    const { result, rerender } = renderHook(
      ({ current }) =>
        useAttachRunningSync({
          current,
          running: true,
          attach: vi.fn(),
          fail: vi.fn(),
        } as never),
      { initialProps: { current: run } },
    );
    expect(result.current.notice).toBe(
      "Lượt đang chạy từ 14:05 · Tự động (cron)",
    );
    rerender({ current: { ...run, trigger: "manual", startedByName: "Lio" } });
    expect(result.current.notice).toBe("Lượt đang chạy từ 14:05 · Lio");
  });
});
