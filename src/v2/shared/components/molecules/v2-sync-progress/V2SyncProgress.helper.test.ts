import { describe, expect, it } from "vitest";
import {
  buildSyncTerminalRows,
  countSyncIssues,
  filterSyncLogs,
  formatSyncLogsAsText,
  getSyncLogClassName,
  getSyncProgressPercent,
  getSyncProgressStatusLabel,
  getSyncProgressTone,
} from "./V2SyncProgress.helper";

const labels = { empty: "", running: "R", done: "D", error: "E" };

describe("getSyncProgressTone", () => {
  it("maps each status to its tone", () => {
    expect(getSyncProgressTone("idle")).toBe("primary");
    expect(getSyncProgressTone("running")).toBe("primary");
    expect(getSyncProgressTone("done")).toBe("emerald");
    expect(getSyncProgressTone("error")).toBe("rose");
  });
});

describe("getSyncProgressStatusLabel", () => {
  it("returns the label for running, done and error, and nothing when idle", () => {
    expect(getSyncProgressStatusLabel("running", labels)).toBe("R");
    expect(getSyncProgressStatusLabel("done", labels)).toBe("D");
    expect(getSyncProgressStatusLabel("error", labels)).toBe("E");
    expect(getSyncProgressStatusLabel("idle", labels)).toBeUndefined();
  });
});

describe("getSyncProgressPercent", () => {
  it("forces 100 when done and 0 for idle without data", () => {
    expect(getSyncProgressPercent("done", 20)).toBe(100);
    expect(getSyncProgressPercent("idle", undefined)).toBe(0);
  });

  it("keeps the given value while running or on error", () => {
    expect(getSyncProgressPercent("running", 45)).toBe(45);
    expect(getSyncProgressPercent("running", undefined)).toBeUndefined();
    expect(getSyncProgressPercent("error", 30)).toBe(30);
  });
});

describe("getSyncLogClassName", () => {
  it("colors by level and defaults to info", () => {
    expect(getSyncLogClassName("success")).toBe("text-emerald-300");
    expect(getSyncLogClassName("error")).toBe("text-rose-300");
    expect(getSyncLogClassName("warn")).toBe("text-amber-300");
    expect(getSyncLogClassName()).toBe("text-slate-100");
  });
});

const at = new Date(2026, 11, 18, 9, 5, 7).getTime();
const logs = [
  { at, message: "Bắt đầu", tag: "Phiên" },
  {
    at,
    message: "Thêm mới",
    level: "success" as const,
    group: "a",
    groupLabel: "HĐ 1",
  },
  {
    at,
    message: "Thiếu XML",
    level: "warn" as const,
    group: "a",
    groupLabel: "HĐ 1",
  },
  {
    at,
    message: "Lỗi lưu",
    level: "error" as const,
    group: "b",
    groupLabel: "HĐ 2",
  },
  { at, message: "Xong" },
];

describe("terminal helpers", () => {
  it("counts and filters warn/error lines", () => {
    expect(countSyncIssues(logs)).toBe(2);
    expect(filterSyncLogs(logs, "issues").map((l) => l.message)).toEqual([
      "Thiếu XML",
      "Lỗi lưu",
    ]);
    expect(filterSyncLogs(logs, "all")).toBe(logs);
  });

  it("inserts a group header whenever the group changes", () => {
    const rows = buildSyncTerminalRows(logs);
    expect(
      rows.map((r) => (r.kind === "group" ? `#${r.label}` : r.entry.message)),
    ).toEqual([
      "Bắt đầu",
      "#HĐ 1",
      "Thêm mới",
      "Thiếu XML",
      "#HĐ 2",
      "Lỗi lưu",
      "Xong",
    ]);
    const nested = rows.filter((r) => r.kind === "entry" && r.nested);
    expect(nested).toHaveLength(3);
  });

  it("formats plain text for copying", () => {
    const text = formatSyncLogsAsText(logs.slice(0, 3));
    expect(text.split("\n")).toEqual([
      "[09:05:07] [INFO] [Phiên] Bắt đầu",
      "[09:05:07] [SUCCESS] (HĐ 1) Thêm mới",
      "[09:05:07] [WARN] (HĐ 1) Thiếu XML",
    ]);
  });
});
