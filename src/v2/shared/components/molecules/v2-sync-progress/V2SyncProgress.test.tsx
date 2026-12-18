import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2SyncProgress } from "./V2SyncProgress";
import type { V2SyncProgressEntry } from "./V2SyncProgress.type";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (_key: string, fallback?: string | Record<string, unknown>) => {
      if (typeof fallback !== "object") return fallback ?? _key;
      return String(fallback.defaultValue).replace(
        /\{\{(\w+)\}\}/g,
        (_m, k: string) => String(fallback[k]),
      );
    },
  }),
}));

const labels = { empty: "Trống" };
const at = Date.now();
const logs: V2SyncProgressEntry[] = [
  { at, message: "Bắt đầu phiên", tag: "Phiên" },
  { at, message: "Thêm mới", level: "success", group: "a", groupLabel: "HĐ 1" },
  { at, message: "Lỗi lưu", level: "error", group: "b", groupLabel: "HĐ 2" },
];

describe("V2SyncProgress", () => {
  it("giữ giao diện cũ khi không bật terminal: không toolbar, không tiêu đề nhóm", () => {
    render(<V2SyncProgress status="running" logs={logs} labels={labels} />);
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.queryByTestId("sync-log-group")).toBeNull();
    expect(screen.getByText("Lỗi lưu")).toBeInTheDocument();
  });

  it("hiện trống khi chưa có dòng", () => {
    render(<V2SyncProgress status="idle" logs={[]} labels={labels} terminal />);
    expect(screen.getByText("Trống")).toBeInTheDocument();
  });

  it("terminal gom dòng theo hóa đơn và hiện nhãn bước", () => {
    render(
      <V2SyncProgress status="running" logs={logs} labels={labels} terminal />,
    );
    const groups = screen.getAllByTestId("sync-log-group");
    expect(groups.map((g) => g.textContent)).toEqual(["▸ HĐ 1", "▸ HĐ 2"]);
    expect(screen.getByText("[Phiên]")).toBeInTheDocument();
  });

  it("lọc chỉ cảnh báo và lỗi rồi quay lại tất cả", () => {
    render(
      <V2SyncProgress status="error" logs={logs} labels={labels} terminal />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Cảnh báo & lỗi (1)" }));
    expect(screen.queryByText("Thêm mới")).toBeNull();
    expect(screen.getByText("Lỗi lưu")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tất cả (3)" }));
    expect(screen.getByText("Thêm mới")).toBeInTheDocument();
  });

  it("bấm tạm dừng tự cuộn thì hiện trạng thái đã tạm dừng", () => {
    render(
      <V2SyncProgress status="running" logs={logs} labels={labels} terminal />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tạm dừng tự cuộn" }));
    expect(screen.getByText("Đã tạm dừng")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tự cuộn theo dòng mới" }),
    ).toBeInTheDocument();
  });
});
