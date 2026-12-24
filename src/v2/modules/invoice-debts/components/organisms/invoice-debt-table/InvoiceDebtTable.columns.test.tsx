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
      "totalAmount",
      "paidAmount",
      "balanceAmount",
    ]);
  });

  it("bấm tên đối tác có MST thì mở chi tiết", () => {
    const open = vi.fn();
    render(<>{column("partnerName", "CUSTOMER", open).cell?.(ROW, 0)}</>);
    fireEvent.click(screen.getByText("Công ty A"));
    expect(open).toHaveBeenCalledWith(ROW);
  });

  it("đối tác không có MST thì không mở được chi tiết", () => {
    const open = vi.fn();
    const row = { ...ROW, id: "NAME:Khách lẻ", taxCode: null };
    render(
      <>
        {column("partnerName", "CUSTOMER", open).cell?.(row, 0)}
        {column("taxCode").cell?.(row, 0)}
      </>,
    );
    fireEvent.click(screen.getByText("Công ty A"));
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByText("—")).toBeTruthy();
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
