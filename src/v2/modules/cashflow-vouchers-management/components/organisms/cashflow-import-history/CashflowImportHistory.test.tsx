import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../cashflowManagement.locale";
import type { CashflowImportBatch } from "../../../api/dtos/cashflowImport.dto";
import { CashflowImportHistory } from "./CashflowImportHistory";

const batch = (o: Partial<CashflowImportBatch> = {}): CashflowImportBatch => ({
  id: "b1",
  sourceType: "BANK",
  createdCount: 3,
  updatedCount: 1,
  skippedCount: 2,
  dateFrom: "2026-11-01",
  dateTo: "2026-11-30",
  createdAt: "2026-12-01T02:15:00.000Z",
  createdByName: "An",
  rolledBackAt: null,
  rolledBackByName: null,
  files: [{ id: "f1", fileName: "bidv.xlsx" }],
  ...o,
});

const setup = (
  props: Partial<React.ComponentProps<typeof CashflowImportHistory>> = {},
) => {
  const handlers = {
    onQueryChange: vi.fn(),
    onRetry: vi.fn(),
    onOpenFile: vi.fn(),
    onRollback: vi.fn(),
  };
  const batches = props.batches ?? [batch()];
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowImportHistory
        batches={batches}
        total={batches.length}
        loading={false}
        error={false}
        canRollback
        rolling={false}
        {...handlers}
        {...props}
      />
    </QueryClientProvider>,
  );
  return handlers;
};

const openMenu = () => {
  const trigger = screen.queryByRole("button", { name: /Thao tác/ });
  if (trigger) fireEvent.click(trigger);
  return screen.queryByText("Hoàn tác lô này");
};

describe("CashflowImportHistory", () => {
  it("mỗi lô một dòng: ngày giờ VN, người nhập, khoảng ngày; mở được tệp gốc", () => {
    const { onOpenFile } = setup();
    const text = screen.getByTestId("import-history").textContent ?? "";
    expect(text).toContain("01/12/2026");
    expect(text).toContain("09:15");
    expect(text).toContain("01/11/2026 – 30/11/2026");
    expect(screen.getByText("An")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /bidv.xlsx/ }));
    expect(onOpenFile).toHaveBeenCalledWith(
      expect.objectContaining({ id: "b1" }),
      { id: "f1", fileName: "bidv.xlsx" },
    );
  });

  it("hoàn tác phải xác nhận; lô còn tệp gốc thì không cảnh báo mất tệp", () => {
    const { onRollback } = setup();
    fireEvent.click(openMenu() as HTMLElement);
    expect(onRollback).not.toHaveBeenCalled();
    expect(screen.queryByText(/không lưu tệp gốc/)).toBeNull();
    const buttons = screen.getAllByRole("button", { name: "Hoàn tác lô này" });
    fireEvent.click(buttons[buttons.length - 1]);
    expect(onRollback).toHaveBeenCalledWith(
      expect.objectContaining({ id: "b1" }),
    );
  });

  it("lô không có tệp gốc: hộp xác nhận nói rõ phải có sẵn file", () => {
    setup({ batches: [batch({ files: [] })] });
    fireEvent.click(openMenu() as HTMLElement);
    expect(screen.getByText(/không lưu tệp gốc/)).toBeInTheDocument();
  });

  it.each([
    ["không có quyền xóa", { canRollback: false }],
    [
      "lô đã hoàn tác",
      { batches: [batch({ rolledBackAt: "2026-12-02T02:00:00.000Z" })] },
    ],
    ["lô không tạo dòng nào", { batches: [batch({ createdCount: 0 })] }],
  ])("%s thì không có Hoàn tác", (_name, props) => {
    setup(props);
    expect(openMenu()).toBeNull();
  });

  it("lô đã hoàn tác ghi ai, lúc nào", () => {
    setup({
      batches: [
        batch({
          rolledBackAt: "2026-12-02T02:00:00.000Z",
          rolledBackByName: "Bình",
        }),
      ],
    });
    expect(screen.getByText("Đã hoàn tác")).toBeInTheDocument();
    expect(screen.getByText(/02\/12\/2026 09:00 · Bình/)).toBeInTheDocument();
  });

  it("chưa import lần nào", () => {
    setup({ batches: [] });
    expect(screen.getByText("Chưa import lần nào")).toBeInTheDocument();
  });

  it("lỗi tải: giữ bảng để không lệch trang, không báo nhầm là chưa import, có Thử lại", () => {
    const { onRetry } = setup({ batches: [], error: true });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("Chưa import lần nào")).toBeNull();
    expect(
      screen.getByTestId("import-history").querySelector("table"),
    ).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(onRetry).toHaveBeenCalled();
  });
});
