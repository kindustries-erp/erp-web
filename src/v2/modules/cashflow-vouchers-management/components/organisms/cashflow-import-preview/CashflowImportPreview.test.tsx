import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render as rtlRender,
  screen,
  within,
} from "@testing-library/react";
import "../../../cashflowManagement.locale";
import { CashflowImportPreview } from "./CashflowImportPreview";
import { formatImportDate } from "../../../utils/cashflowImportDate";
import { previewFixture } from "./CashflowImportPreview.fixtures";
import {
  balanceVerdict,
  formatChangeValue,
  importableCount,
  skipKeysOf,
} from "./cashflowImportPreview.helper";

const none = new Set<string>();
const render = (ui: React.ReactElement) =>
  rtlRender(
    <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>,
  );

describe("cashflowImportPreview.helper", () => {
  const preview = previewFixture();

  it("dòng nghi trùng chưa chọn thì gửi bỏ qua, đã chọn thì tính vào số dòng ghi", () => {
    expect(skipKeysOf(preview.rows, none)).toEqual(["REF_3"]);
    expect(importableCount(preview, none)).toBe(2);
    const chosen = new Set(["REF_3"]);
    expect(skipKeysOf(preview.rows, chosen)).toEqual([]);
    expect(importableCount(preview, chosen)).toBe(3);
  });

  it("chọn dòng nghi trùng làm số tự tính đổi theo", () => {
    expect(balanceVerdict(preview, none)?.diff).toBe(0);
    expect(balanceVerdict(preview, new Set(["REF_3"]))?.diff).toBe(-700_000);
  });

  it("không có số dư đầu kỳ hoặc file thiếu số dư thì không so", () => {
    const noOpening = previewFixture({
      balanceCheck: { ...preview.balanceCheck, computedClosing: null },
    });
    expect(balanceVerdict(noOpening, none)).toBeNull();
  });

  it("ngày theo giờ VN, giá trị cũ/mới theo kiểu trường", () => {
    expect(formatImportDate("2026-12-01T18:00:00.000Z")).toBe("02/12/2026");
    expect(formatImportDate(null)).toBe("—");
    expect(formatChangeValue("creditAmount", "1000.0000")).toMatch(/1.000/);
    expect(formatChangeValue("description", "Cu")).toBe("Cu");
  });
});

describe("CashflowImportPreview", () => {
  it("chỉ dòng nghi trùng có ô chọn, kèm mã phiếu nghi trùng", () => {
    const onToggle = vi.fn();
    render(
      <CashflowImportPreview
        preview={previewFixture()}
        included={none}
        onToggle={onToggle}
      />,
    );
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(1);
    fireEvent.click(boxes[0]);
    expect(onToggle).toHaveBeenCalledWith("REF_3");
    expect(screen.getByText(/BNK-9/)).toBeInTheDocument();
  });

  it("bấm ô số lượng để lọc theo trạng thái, bấm lại để bỏ lọc", () => {
    render(
      <CashflowImportPreview
        preview={previewFixture()}
        included={none}
        onToggle={vi.fn()}
      />,
    );
    const stat = screen.getByTestId("import-stat-DUPLICATE");
    expect(within(stat).getByText("1")).toBeInTheDocument();
    fireEvent.click(stat);
    expect(screen.queryByText("CTY A thanh toan")).toBeNull();
    expect(screen.getByText("Da co")).toBeInTheDocument();
    fireEvent.click(stat);
    expect(screen.getByText("CTY A thanh toan")).toBeInTheDocument();
  });

  it("import xong vẫn thiếu: báo khoảng ngày, không lặp cảnh báo lệch số dư cuối", () => {
    const base = previewFixture();
    const off = {
      balanceCheck: { ...base.balanceCheck, computedClosing: 14_000_000 },
    };
    const props = { included: none, onToggle: vi.fn() };
    const { unmount } = render(
      <CashflowImportPreview preview={previewFixture(off)} {...props} />,
    );
    expect(screen.getByText(/hệ thống tính được/)).toBeInTheDocument();
    expect(screen.queryByTestId("statement-gaps")).toBeNull();
    unmount();
    render(
      <CashflowImportPreview
        preview={previewFixture({
          ...off,
          gapsAfter: {
            status: "GAPS",
            gaps: [
              {
                kind: "BETWEEN",
                fromDate: "2026-10-01",
                toDate: "2026-11-01",
                amount: 1_000_000,
              },
            ],
          },
        })}
        {...props}
      />,
    );
    expect(screen.getByTestId("statement-gaps").textContent).toContain(
      "01/10/2026",
    );
    expect(screen.queryByText(/hệ thống tính được/)).toBeNull();
  });

  it("chọn ghi dòng nghi trùng lấp đúng phần thiếu: hiện số dư cuối đã khớp", () => {
    const base = previewFixture();
    render(
      <CashflowImportPreview
        preview={previewFixture({
          balanceCheck: { ...base.balanceCheck, computedClosing: 14_300_000 },
          gapsAfter: {
            status: "GAPS",
            gaps: [
              {
                kind: "WITHIN_DAY",
                fromDate: "2026-12-01",
                toDate: "2026-12-01",
                amount: 700_000,
              },
            ],
          },
        })}
        included={new Set(["REF_3"])}
        onToggle={vi.fn()}
      />,
    );
    expect(screen.getByText(/chưa tính dòng nghi trùng/)).toBeInTheDocument();
    expect(screen.getByText(/Số dư cuối.*khớp/)).toBeInTheDocument();
  });

  it("hiện lỗi từng dòng, số dư đứt quãng và chênh lệch", () => {
    const base = previewFixture();
    render(
      <CashflowImportPreview
        preview={previewFixture({
          issues: [
            {
              fileIndex: 0,
              row: 7,
              column: "Tiền vào",
              message: "Sai số tiền",
              severity: "error",
            },
          ],
          summary: { ...base.summary, errorCount: 1 },
          balanceCheck: {
            ...base.balanceCheck,
            breaks: [{ fileIndex: 0, row: 9, expected: 1000, actual: 900 }],
            computedClosing: 14_000_000,
          },
        })}
        included={none}
        onToggle={vi.fn()}
      />,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByTestId("import-issues").textContent).toMatch(
      /7.*Tiền vào.*Sai số tiền/,
    );
    // Đứt quãng + lệch số dư cuối
    expect(screen.getAllByRole("status").length).toBeGreaterThanOrEqual(2);
  });
});
