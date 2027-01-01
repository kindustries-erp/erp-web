import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReconciliationBatch } from "../../../domain/types/reconciliation.types";
import { ReconciliationHistory } from "./ReconciliationHistory";
import { buildHistoryActions } from "./ReconciliationHistory.actions";
import type { ReconciliationHistoryProps } from "./ReconciliationHistory.type";

const batch = (over: Partial<ReconciliationBatch>): ReconciliationBatch => ({
  id: "b1",
  kind: "UPLOAD",
  status: "PREVIEWED",
  dateFrom: null,
  dateTo: null,
  fileName: "a.xlsx",
  changeCount: 8,
  actorName: "Kế toán A",
  createdAt: "2026-12-18T00:00:00Z",
  ...over,
});

const props = (
  over: Partial<ReconciliationHistoryProps> = {},
): ReconciliationHistoryProps => ({
  data: undefined,
  loading: false,
  canRevert: true,
  reverting: false,
  onPageChange: vi.fn(),
  onDownload: vi.fn(),
  onPreviewRevert: vi.fn(async () => null),
  onRevert: vi.fn(async () => true),
  ...over,
});

const k = (key: string) => key;
const labels = (row: ReconciliationBatch, p: ReconciliationHistoryProps) =>
  buildHistoryActions(row, p, k, {
    discard: vi.fn(),
    revert: vi.fn(),
  })[0].items.map((i) => i.label);

describe("ReconciliationHistory", () => {
  it("nhãn trạng thái theo loại lô, số đã áp/thay đổi, gợi ý trạng thái", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ReconciliationHistory
          {...props({
            data: {
              pagination: { page: 1, totalPages: 1, total: 3 },
              items: [
                batch({ id: "b1", status: "APPLIED", appliedCount: 5 }),
                batch({ id: "b2", status: "DISCARDED" }),
                batch({ id: "b3", kind: "REVERT", status: "APPLIED" }),
              ],
            },
          })}
        />
      </QueryClientProvider>,
    );
    expect(screen.getAllByText("Đã áp dụng").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Đã bỏ").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Đã hoàn tác").length).toBeGreaterThan(0);
    expect(screen.getAllByText("5/8").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Ý nghĩa trạng thái").length).toBeGreaterThan(0);
  });

  it("thao tác: Bỏ cho lô chờ, file kết quả cho lô đã áp, chỉ khi module có", () => {
    const full = props({
      onDiscard: vi.fn(async () => true),
      onDownloadResult: vi.fn(),
    });
    expect(labels(batch({}), full)).toEqual([
      "history.download",
      "history.discard",
    ]);
    expect(labels(batch({ status: "APPLIED" }), full)).toEqual([
      "history.download",
      "history.downloadResult",
      "history.revert",
    ]);
    expect(labels(batch({}), props())).toEqual(["history.download"]);
    expect(labels(batch({}), { ...full, canRevert: false })).toEqual([
      "history.download",
    ]);
  });

  it("bấm Bỏ gọi hỏi xác nhận, không bỏ ngay", () => {
    const discard = vi.fn();
    const p = props({ onDiscard: vi.fn(async () => true) });
    const row = batch({});
    const item = buildHistoryActions(row, p, k, { discard, revert: vi.fn() })[0]
      .items[1];
    item.onClick();
    expect(discard).toHaveBeenCalledWith(row);
    expect(p.onDiscard).not.toHaveBeenCalled();
  });

  it("lô làm trên web: có cột Nguồn, không có lệnh tải file", () => {
    const row = batch({ channel: "WEB", status: "APPLIED", fileName: null });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ReconciliationHistory
          {...props({
            data: {
              pagination: { page: 1, totalPages: 1, total: 1 },
              items: [row],
            } as never,
          })}
        />
      </QueryClientProvider>,
    );
    expect(screen.getAllByText("Nguồn").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Ghi từ web").length).toBeGreaterThan(0);
    expect(labels(row, props()).join()).not.toMatch(/download/i);
  });
});
