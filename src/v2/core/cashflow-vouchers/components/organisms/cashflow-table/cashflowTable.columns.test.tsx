import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { CashflowVoucherRecord } from "../../../domain/types/cashflowVoucher.types";
import { buildCashflowColumns } from "./cashflowTable.columns";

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

const cellOf = (key: string, r = row, withOverdue = false) => {
  const col = buildCashflowColumns(t, {
    openDetail: vi.fn(),
    withOverdue,
  }).find((c) => c.key === key);
  return col?.cell?.(r, 0);
};

describe("buildCashflowColumns", () => {
  it("khóa cột trùng khóa API, có Thu/Chi với summary, không có Quá hạn mặc định", () => {
    const cols = buildCashflowColumns(t, { openDetail: vi.fn() });
    const keys = cols.map((c) => c.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        "transDate",
        "voucherCode",
        "status",
        "receiptAmount",
        "paymentAmount",
        "source",
      ]),
    );
    expect(keys).not.toContain("overdueBucket");
    expect(cols.find((c) => c.key === "receiptAmount")?.summary).toBeTruthy();
    expect(
      cols.find((c) => c.key === "paymentAmount")?.summary?.metricTitle,
    ).toBe("Tổng chi (không tính phiếu hủy)");
  });

  it("phiếu thu chỉ hiện số tiền ở cột Thu", () => {
    render(
      <>
        {cellOf("receiptAmount")}
        {cellOf("paymentAmount")}
      </>,
    );
    expect(screen.getByText(/1\.500\.000/)).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("bấm mã phiếu mở chi tiết", async () => {
    const openDetail = vi.fn();
    const col = buildCashflowColumns(t, { openDetail }).find(
      (c) => c.key === "voucherCode",
    );
    render(<>{col?.cell?.(row, 0)}</>);
    await userEvent.click(screen.getByText("PT-001"));
    expect(openDetail).toHaveBeenCalledWith("v1");
  });

  it("tab dự thu chi có cột Quá hạn tính theo ngày", () => {
    const expected = { ...row, status: "EXPECTED", transDate: "2020-01-01" };
    render(<>{cellOf("overdueBucket", expected, true)}</>);
    expect(screen.getByText(/ngày/)).toBeInTheDocument();
  });
});
