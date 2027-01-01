import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { CashflowVoucherRecord } from "../../../domain/types/cashflowVoucher.types";
import {
  buildCashflowColumns,
  getCashflowRowClassName,
} from "./cashflowTable.columns";

const t = (key: string, fallback?: string) => fallback ?? key;

const row: CashflowVoucherRecord = {
  id: "v1",
  voucherCode: "PT-001",
  voucherType: "RECEIPT",
  status: "PAID",
  transDate: "2026-11-30",
  amount: 1500000,
  caseId: null,
  licensePlate: "51A-12345",
  paymentMethod: "Tiền mặt",
  paymentContent: "Thu tiền sửa xe",
  partnerName: "Khách A",
  payerType: "CUSTOMER",
  note: null,
  source: "MANUAL",
  createdBy: null,
  createdAt: "2026-11-30T00:00:00Z",
};

const cellOf = (key: string, r = row) => {
  const col = buildCashflowColumns(t, { openDetail: vi.fn() }).find(
    (c) => c.key === key,
  );
  return col?.cell?.(r, 0);
};

describe("buildCashflowColumns", () => {
  it("khóa cột trùng khóa API: Loại 4 giá trị, một cột Số tiền có summary, Quá hạn ẩn mặc định", () => {
    const cols = buildCashflowColumns(t, { openDetail: vi.fn() });
    const keys = cols.map((c) => c.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        "transDate",
        "voucherCode",
        "cashflowKind",
        "status",
        "signedAmount",
        "overdueBucket",
        "source",
      ]),
    );
    expect(keys).not.toContain("receiptAmount");
    expect(keys).not.toContain("paymentAmount");
    expect(keys).not.toContain("voucherType");
    expect(
      cols.find((c) => c.key === "signedAmount")?.summary?.metricTitle,
    ).toBe("Thu − Chi (không tính phiếu hủy)");
    expect(cols.find((c) => c.key === "overdueBucket")?.defaultHidden).toBe(
      true,
    );
    const kindCol = cols.find((c) => c.key === "cashflowKind");
    expect(kindCol?.filter).toBeTruthy();
    const amountCol = cols.find((c) => c.key === "signedAmount");
    expect(amountCol?.filter?.valueType).toBe("number");
  });

  it("Trạng thái, Loại, Mã phiếu, Ngày đứng đầu; ngày và giờ trên một dòng", () => {
    const cols = buildCashflowColumns(t, { openDetail: vi.fn() });
    expect(cols.slice(0, 4).map((c) => [c.key, c.size])).toEqual([
      ["status", 120],
      ["cashflowKind", 90],
      ["voucherCode", 220],
      ["transDate", 160],
    ]);
    expect(cols[3].align).toBe("right");
    const created = { ...row, createdAt: "2026-11-30T08:45:00Z" };
    const { container } = render(<>{cellOf("transDate", created)}</>);
    expect(container.textContent).toMatch(/^30\/11\/2026 \d{2}:\d{2}$/);
  });

  it("chỉ làm mờ phiếu đã hủy", () => {
    expect(getCashflowRowClassName({ status: "CANCELLED" })).toBe("opacity-50");
    expect(getCashflowRowClassName({ status: "PAID" })).toBeUndefined();
  });

  it("phiếu thu hiện số dương màu xanh, phiếu chi số âm màu đỏ", () => {
    const { rerender } = render(<>{cellOf("signedAmount")}</>);
    const inEl = screen.getByText(/\+1\.500\.000/);
    expect(inEl.className).toContain("text-success");
    rerender(<>{cellOf("signedAmount", { ...row, voucherType: "PAYMENT" })}</>);
    const outEl = screen.getByText(/−1\.500\.000/);
    expect(outEl.className).toContain("text-destructive");
  });

  it("cột Loại phân biệt Thu / Dự chi", () => {
    const { rerender } = render(<>{cellOf("cashflowKind")}</>);
    expect(screen.getByText("RECEIPT")).toBeInTheDocument();
    rerender(
      <>
        {cellOf("cashflowKind", {
          ...row,
          voucherType: "PAYMENT",
          status: "EXPECTED",
        })}
      </>,
    );
    expect(screen.getByText("EXPECTED_PAYMENT")).toBeInTheDocument();
  });

  it("icon xem chi tiết mở chi tiết, bấm chữ mã phiếu thì không mở", async () => {
    const openDetail = vi.fn();
    const col = buildCashflowColumns(t, { openDetail }).find(
      (c) => c.key === "voucherCode",
    );
    render(<>{col?.cell?.(row, 0)}</>);
    await userEvent.click(screen.getByText("PT-001"));
    expect(openDetail).not.toHaveBeenCalled();
    await userEvent.click(screen.getByLabelText("Xem chi tiết"));
    expect(openDetail).toHaveBeenCalledWith("v1");
  });

  it("cột Quá hạn tính theo ngày cho phiếu dự thu, phiếu khác để trống", () => {
    const expected = { ...row, status: "EXPECTED", transDate: "2020-01-01" };
    render(<>{cellOf("overdueBucket", expected)}</>);
    expect(screen.getByText(/ngày/)).toBeInTheDocument();
    expect(cellOf("overdueBucket")).toBeNull();
  });

  it("cột nội dung: mặc định in chuỗi đã lưu, có formatContent thì in nhãn do module cấp", () => {
    const record = { ...row, paymentContent: "1. KH thanh toán" };
    const plain = cellOf("paymentContent", record);
    const { unmount } = render(<>{plain}</>);
    expect(screen.getByText("1. KH thanh toán")).toBeInTheDocument();
    unmount();
    const col = buildCashflowColumns(t, {
      openDetail: vi.fn(),
      formatContent: (v) => (v ? `Nhãn: ${v}` : ""),
    }).find((c) => c.key === "paymentContent");
    render(<>{col?.cell?.(record, 0)}</>);
    expect(screen.getByText("Nhãn: 1. KH thanh toán")).toBeInTheDocument();
  });

  it("bật showCaseCode thì thêm cột caseCode ngay bên trái licensePlate", () => {
    const baseKeys = buildCashflowColumns(t, { openDetail: vi.fn() }).map(
      (c) => c.key,
    );
    expect(baseKeys).not.toContain("caseCode");

    const keys = buildCashflowColumns(t, {
      openDetail: vi.fn(),
      showCaseCode: true,
    }).map((c) => c.key);
    const caseIdx = keys.indexOf("caseCode");
    const plateIdx = keys.indexOf("licensePlate");
    expect(caseIdx).toBeGreaterThan(-1);
    expect(caseIdx).toBe(plateIdx - 1);
  });

  it("cột Ngày hiển thị đủ ngày tháng năm và giờ:phút từ createdAt khi transDate chỉ có ngày", () => {
    render(
      <>
        {cellOf("transDate", {
          ...row,
          transDate: "2026-11-30",
          createdAt: "2026-11-30T08:45:00Z",
        })}
      </>,
    );
    expect(screen.getByText("30/11/2026")).toBeInTheDocument();
    expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();
  });
});
