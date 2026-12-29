import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InvoiceDebt } from "../../../domain/entities/invoiceDebt";
import { buildInvoiceDebtsColumns } from "./InvoiceDebtTable.columns";

const t = (_key: string, fallback?: string) => fallback ?? _key;

const ROW: InvoiceDebt = {
  id: "0101",
  taxCode: "0101",
  partnerName: "Công ty A",
  invoiceCount: 3,
  totalAmount: 2000,
  paidAmount: 500,
  balanceAmount: 1500,
  maxAgingDays: 42,
  lastInvoiceDate: "2026-09-29",
  partnerId: "p-1",
  ledgerDebit: 2500,
  ledgerCredit: 700,
  ledgerBalance: 1800,
  ledgerBalanceY1: 1500,
  ledgerBalanceY0: 300,
  pendingBalance: 1800,
  differenceAmount: 300,
};

const column = (
  key: string,
  type: "CUSTOMER" | "SUPPLIER" = "CUSTOMER",
  open = vi.fn(),
) => {
  const found = buildInvoiceDebtsColumns(t, type, open).find(
    (item) => item.key === key,
  );
  if (!found?.cell) throw new Error(`thiếu cột ${key}`);
  return found;
};

describe("buildInvoiceDebtsColumns", () => {
  it("đổi nhãn theo phải thu và phải trả", () => {
    expect(column("partnerName").label).toBe("Khách hàng");
    expect(column("paidAmount").label).toBe("Đã thu");
    expect(column("partnerName", "SUPPLIER").label).toBe("Nhà cung cấp");
    expect(column("paidAmount", "SUPPLIER").label).toBe("Đã trả");
  });

  it("các cột tiền và số hóa đơn có dòng tổng", () => {
    const keys = buildInvoiceDebtsColumns(t, "CUSTOMER", vi.fn())
      .filter((item) => item.summary && item.summary.variant !== "label")
      .map((item) => item.key);
    expect(keys).toEqual([
      "invoiceCount",
      "ledgerDebit",
      "ledgerCredit",
      "ledgerBalance",
      "ledgerBalanceY1",
      "ledgerBalanceY0",
      "pendingBalance",
      "totalAmount",
      "paidAmount",
      "balanceAmount",
      "differenceAmount",
    ]);
  });

  it("bấm tên đối tác có MST thì mở chi tiết", () => {
    const open = vi.fn();
    render(<>{column("partnerName", "CUSTOMER", open).cell?.(ROW, 0)}</>);
    fireEvent.click(screen.getByText("Công ty A"));
    expect(open).toHaveBeenCalledWith(ROW);
  });

  it("đối tác không có MST vẫn mở được sổ chi tiết", () => {
    const open = vi.fn();
    const row = { ...ROW, id: "NAME:Khách lẻ", taxCode: null };
    render(
      <>
        {column("partnerName", "CUSTOMER", open).cell?.(row, 0)}
        {column("taxCode").cell?.(row, 0)}
      </>,
    );
    fireEvent.click(screen.getByText("Công ty A"));
    expect(open).toHaveBeenCalledWith(row);
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("dòng bút toán chưa gắn đối tượng hiện nhãn riêng", () => {
    const row = { ...ROW, id: "UNASSIGNED", taxCode: null, partnerName: null };
    render(<>{column("partnerName").cell?.(row, 0)}</>);
    expect(screen.getByText("Chưa gắn đối tượng")).toBeTruthy();
  });

  it("dòng nhóm hiện số đối tác liên kết, dòng thường thì không", () => {
    const cell = column("partnerName").cell!;
    const { rerender } = render(
      <>{cell({ ...ROW, id: "GROUP:p-1", memberCount: 3 }, 0)}</>,
    );
    expect(screen.getByText("+2 liên kết")).toBeInTheDocument();
    rerender(<>{cell({ ...ROW, memberCount: 1 }, 0)}</>);
    expect(screen.queryByText(/liên kết/)).toBeNull();
  });

  it("số dư sổ cái là cột chính, tách phần không hóa đơn", () => {
    render(
      <>
        {column("ledgerBalance").cell?.(ROW, 0)}
        {column("ledgerBalanceY0").cell?.(ROW, 0)}
      </>,
    );
    expect(screen.getByText(/^1[.,]800/)).toBeTruthy();
    expect(screen.getByText(/^300/)).toBeTruthy();
    expect(column("balanceAmount").label).toBe("Còn lại theo hóa đơn");
  });

  it("hiện tiến độ, tuổi nợ và ngày theo kiểu Việt Nam", () => {
    render(
      <>
        {column("progress").cell?.(ROW, 0)}
        <div>{column("maxAgingDays").cell?.(ROW, 0)}</div>
        <div>{column("lastInvoiceDate").cell?.(ROW, 0)}</div>
        <div>
          {column("maxAgingDays").cell?.({ ...ROW, maxAgingDays: null }, 0)}
        </div>
      </>,
    );
    expect(screen.getByText("25%")).toBeTruthy();
    expect(screen.getByText("42")).toBeTruthy();
    expect(screen.getByText("29/09/2026")).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
  });
});
